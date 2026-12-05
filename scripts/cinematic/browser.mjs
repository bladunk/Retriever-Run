import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { chromium, webkit } from 'playwright'

const [engineName = 'chromium', viewportLabel = '390x844', dir = 'dist', output = 'qa-output/intro', prior] = process.argv.slice(2)
const [width, height] = viewportLabel.split('x').map(Number)
const evidence = resolve(output)
const root = resolve(dir)
const oldRoot = prior && resolve(prior)
const contentTypes = { '.mp4': 'video/mp4','.html': 'text/html','.js': 'text/javascript','.css': 'text/css',
  '.json': 'application/json','.webp': 'image/webp','.woff2': 'font/woff2' }
const prefix = '/Retriever-Run/'
const release = JSON.parse(await readFile(resolve(root,'content-manifest.json'),'utf8'))
const firstImpressions = release.app.version === '1.0.0-rc.12.2a'
const key = 'retriever-run.great-migration-intro.' + (firstImpressions ? 'v2' : 'v1')
const save = 'retriever-run.record'
const media = release.assets.find(asset => asset.path.startsWith('cinematic/') && asset.path.endsWith('.mp4')).path
let serving = oldRoot || root
let rejectFilm = false
let interruptedFilm = false
let filmRequests = 0
let rejectContent = false
const errors = []
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const localPath = url.pathname.slice(prefix.length) || 'index.html'
  const file = resolve(serving, localPath)
  if (!url.pathname.startsWith(prefix) || !file.startsWith(serving + sep)) return res.writeHead(404).end()
  if (localPath === media) {
    filmRequests++
    if (rejectFilm) {
      if (interruptedFilm) return res.writeHead(503).end('interrupted film retry')
      interruptedFilm = true
      const bytes = await readFile(file)
      res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': bytes.length })
      res.write(bytes.subarray(0, 96 * 1024))
      return setTimeout(() => res.destroy(), 70)
    }
  }
  if (rejectContent && url.searchParams.has('revision') && /\.(?:webp|glb)$/.test(localPath))
    return res.writeHead(503).end('interrupted download')
  try {
    const buffer = await readFile(file)
    res.writeHead(200, { 'Content-Type': contentTypes[extname(file)] ?? 'application/octet-stream', 'Content-Length': buffer.length })
    res.end(buffer)
  } catch { res.writeHead(404).end() }
})
await new Promise(done => server.listen(0, '127.0.0.1', done))
const base = 'http://127.0.0.1:' + server.address().port + prefix
const engine = engineName === 'webkit' ? webkit : chromium
const browser = await engine.launch(engine === chromium ? {
  executablePath: process.env.RETRIEVER_CHROMIUM || undefined,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--no-sandbox'],
} : {})
const ctx = await browser.newContext({ viewport: { width, height } })
await ctx.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort())
const page = await ctx.newPage()
page.on('pageerror', error => errors.push(error.message))
await mkdir(evidence, { recursive: true })
const wait = (condition, value) => page.waitForFunction(condition, value, { timeout: 90000 })
const visible = id => page.locator('#' + id).waitFor({ state:'visible', timeout:90000 })
const hidden = id => page.locator('#' + id).waitFor({ state:'hidden' })
const snapshot = file => page.screenshot({ path: resolve(evidence,file+'.jpg'), type:'jpeg', quality:91 })
const film = () => page.locator('#intro-video').evaluate(video => ({
  ct: video.currentTime, paused: video.paused, ready: video.readyState, muted: video.muted,
  source: video.getAttribute('src'), duration: video.duration,
  totalFrames: video.getVideoPlaybackQuality?.().totalVideoFrames,
  droppedFrames: video.getVideoPlaybackQuality?.().droppedVideoFrames,
  heapBytes: performance.memory?.usedJSHeapSize,
}))
let stalls = 0
page.on('console', message => { if (message.text() === 'opening-film-waiting') stalls++ })
await page.addInitScript(() => {
  document.addEventListener('waiting', event => {
    if (event.target.id === 'intro-video' && event.target.currentTime > .25) console.log('opening-film-waiting')
  },true)
})
const initial = performance.now()
try {
  await page.goto(base + '?perf=1')
  if (prior) {
    await page.locator('#content-download').click()
    await wait(() => document.querySelector('#game').hidden === false && !document.getElementById('primary').disabled)
    await page.evaluate(key => {
      const earned = '2026-11-29T00:00:00.000Z'
      const profile = { version:7, active:1, players:[
        { id:1, nickname:'Review Hunter', enrollment:'guest', career:{xp:78900},
          profile:{quality:'low', musicVolume:.52}, kennel:{equipment:{vest:'marsh-vest'},inherited:['marsh-vest']},
          progression:{honors:{'watch-mallard-5':earned}}, lodgeDisplay:{pins:['honor:watch-mallard-5']} },
        { id:2, nickname:'Second Hunter', enrollment:'guest', career:{xp:228000},
          profile:{quality:'high', musicVolume:.25}, kennel:{equipment:{vest:'master-vest'},inherited:['master-vest']},
          progression:{honors:{'skill-duration-5':earned}}, lodgeDisplay:{pins:['honor:skill-duration-5']} },
      ] }
      localStorage.setItem(key,JSON.stringify(profile))
    }, save)
    await page.reload()
    await wait(() => !document.querySelector('#game').hidden)
    await wait(() => navigator.serviceWorker.controller)
    await wait(() => document.getElementById('current-runner').textContent.includes('Review Hunter'))
    const baseline = await page.evaluate(key => localStorage.getItem(key), save)
    serving = root
    await page.evaluate(async () => { const sw = await navigator.serviceWorker.getRegistration(); await sw.update() })
    await page.waitForFunction(async () => Boolean((await navigator.serviceWorker.getRegistration()).waiting))
    await page.locator('#settings').click()
    await page.getByText('Game and installation', { exact: true }).click()
    await page.locator('#content-open').click()
    rejectContent = true
    await page.locator('#content-download').click()
    await wait(() => document.getElementById('content-download').textContent === 'Retry download')
    assert.ok(!(await page.locator('#running-version').textContent()).includes(release.app.version))
    rejectContent = false
    await page.locator('#content-download').click()
    await wait(version => document.getElementById('running-version').textContent.includes(version), release.app.version)
    await visible('title-intro')
    await wait(() => document.getElementById('current-runner').textContent.includes('Review Hunter'))
    assert.equal(await page.evaluate(key => localStorage.getItem(key), save), baseline)
    await hidden('migration-intro')
    await snapshot('returning-player')
    console.log('Published upgrade, exact two-profile fixture preservation, no forced replay')
  } else {
    await visible('content-screen')
    rejectContent = true
    await page.locator('#content-download').click()
    await wait(() => document.getElementById('content-download').textContent === 'Retry download')
    await ctx.setOffline(true)
    assert.ok(await page.locator('#content-online').isDisabled())
    await ctx.setOffline(false)
    rejectContent = false
    const firstWatch = process.env.FIRST_WATCH === '1'
    rejectFilm = !firstWatch
    await page.locator('#content-download').click()
    await visible('migration-intro')
    assert.ok(await page.locator('#intro-skip').isVisible())
    if (firstImpressions) {
      assert.equal(await page.locator('#game').isVisible(),false)
      assert.equal(await page.evaluate(() => typeof window.retrieverPerformance),'undefined')
    }
    if (firstWatch) {
      await wait(() => document.getElementById('intro-video').currentTime > 2)
      assert.equal(await page.locator('#game').isVisible(),false)
      assert.equal((await film()).muted,true)
      await snapshot('first-playback')
    }
    if (firstWatch && process.env.DECODE_FAILURE === '1') {
      await page.locator('#intro-video').evaluate(video => {
        video.src = 'data:video/mp4;base64,AAAA'
        void video.play().catch(() => {})
      })
      await hidden('migration-intro')
      await wait(() => document.getElementById('game').hidden === false)
      await snapshot('decoder-fallback-title')
    } else await page.locator('#intro-skip').click()
    assert.equal((await film()).source, null)
    await page.reload()
    await hidden('migration-intro')
    assert.ok(!await page.locator('#title-intro').isVisible())
    if (!firstWatch) {
      interruptedFilm = false
      await replay()
      await wait(() => document.getElementById('intro-play').textContent === 'Try again')
      assert.ok(interruptedFilm)
      await snapshot('film-download-error')
      await page.locator('#intro-skip').click()
      assert.equal((await film()).source, null)
      await wait(() => !document.getElementById('primary').disabled)
      const afterDismissal = await page.evaluate(key => localStorage.getItem(key), key)
      assert.equal(afterDismissal, 'presented')
      rejectFilm = false
      await page.reload()
      await hidden('migration-intro')
      assert.ok(!await page.locator('#title-intro').isVisible())
    }
  }
  async function replay() {
    if (!await page.locator('#preferences').isVisible()) await page.locator('#settings').click()
    if (!await page.locator('#settings-intro').isVisible())
      await page.getByText('Game and installation', { exact: true }).click()
    await page.locator('#settings-intro').click()
  }

  const beforeMedia = await film()
  const launchAt = performance.now()
  await replay()
  await visible('migration-intro')
  await wait(() => document.getElementById('intro-video').currentTime > .2)
  const firstFrame = Math.round(performance.now() - launchAt)
  assert.equal((await film()).muted, true)
  await page.locator('#intro-audio').click()
  assert.equal((await film()).muted, false)
  await page.locator('#intro-audio').click()
  assert.equal((await film()).muted, true)
  await snapshot('watching')
  await wait(() => document.getElementById('intro-video').currentTime > 3.4)
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')))
  assert.equal((await film()).paused, true)
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow')))
  assert.equal((await film()).paused, true)
  await page.locator('#intro-play').click()
  await wait(() => document.getElementById('intro-video').currentTime > 4.2)
  if (process.env.FULL_FILM === '1') await wait(() => document.getElementById('intro-video').currentTime > 29.5)
  const duringMedia = await film()
  if (process.env.FULL_FILM !== '1')
    await page.locator('#intro-video').evaluate(video => { video.currentTime = video.duration - .7 })
  await hidden('migration-intro')
  assert.equal((await film()).source, null)
  const afterMedia = await film()
  const afterView = filmRequests
  const course = () => page.evaluate(() => window.retrieverPerformance()?.activeHunt?.ruleset)
  if (process.env.APP_AUDIT === '1') {
    if (await page.locator('#preferences').isVisible()) await page.locator('#close-settings').click()
    await wait(() => !document.getElementById('primary').disabled)
    await page.locator('#primary').click()
    await wait(() => document.getElementById('game').dataset.mode === 'running')
    assert.equal(await course(),'migration-30-gauntlet-1')
    await page.locator('#pause').click()
    await wait(() => document.getElementById('game').dataset.mode === 'paused')
    await page.locator('#pause-menu').click()
    await wait(() => document.getElementById('game').dataset.mode === 'title')
  }
  await ctx.setOffline(true)
  await page.emulateMedia({ reducedMotion:'reduce' })
  await replay()
  assert.equal((await film()).source, null)
  await page.locator('#intro-play').click()
  await wait(() => document.getElementById('intro-video').currentTime > .25)
  await snapshot('offline-film')
  assert.equal(filmRequests, afterView)
  await page.locator('#intro-guide').click()
  await visible('tutorial')
  if (process.env.APP_AUDIT === '1') await snapshot('visual-guide')
  await page.locator('#tutorial-close').click()
  await wait(() => !document.getElementById('primary').disabled)
  if (process.env.APP_AUDIT === '1') {
    await snapshot('title')
    for (const [menu,destination] of [['open-lodge','lodge'],['open-lodge','collection'],
      ['open-lodge','trophies'],['open-lodge','career'],['open-worldwide','worldwide']]) {
      await page.locator('#'+menu).click()
      await visible('lodge')
      if (menu === 'open-lodge') {
        await page.locator('.sporting-interior-plate').waitFor()
        await page.locator('.sporting-interior-plate').evaluate(image => image.decode())
        if (destination !== 'lodge')
          await page.locator('.sporting-lodge-doors [data-lodge-room="'+destination+'"]').click()
      }
      await snapshot(destination)
      await page.locator('#close-lodge').click()
    }
    for (const tab of ['kennel','journal']) {
      await page.locator('#title-rooms [data-entry="'+tab+'"]').click()
      await visible('lodge')
      await snapshot(tab)
      await page.locator('#close-lodge').click()
    }
    await page.locator('#settings').click()
    await snapshot('settings')
    await page.locator('#open-feedback').click()
    const support = page.locator('dialog.support-panel')
    await support.waitFor()
    await snapshot('feedback')
    await support.getByRole('button',{name:'Close',exact:true}).click()
    if (await page.locator('#preferences').isVisible()) await page.locator('#close-settings').click()
  }
  await page.locator('#primary').click()
  await wait(() => document.getElementById('game').dataset.mode === 'running')
  assert.equal((await film()).source, null)
  await hidden('migration-intro')
  if (process.env.APP_AUDIT === '1') {
    assert.equal(await course(),'migration-30-gauntlet-1')
    await page.locator('#pause').click()
    await wait(() => document.getElementById('game').dataset.mode === 'paused')
    assert.equal(await course(),'migration-30-gauntlet-1')
    await page.locator('#primary').click()
    await visible('field-report')
    await snapshot('hunt-over')
    await page.locator('#report-share').click()
    const share = page.locator('.connected-share')
    await share.waitFor()
    await wait(() => {
      const img = document.querySelector('.connected-share img')
      return img?.src.startsWith('blob:') && img.complete && img.naturalWidth>0
    })
    await snapshot('share-preview')
    await share.getByRole('button',{name:'Close',exact:true}).click()
    await page.locator('#run-again').click()
    await wait(() => document.getElementById('game').dataset.mode === 'running')
    assert.equal(await course(),'migration-30-gauntlet-1')
  }
  assert.deepEqual(errors, [])
  const result = { stalls, rendererDeferred:firstImpressions && !prior,
    decoderFallback:process.env.DECODE_FAILURE === '1', auditedMenus:process.env.APP_AUDIT === '1', engineName, viewportLabel, firstFrameMs: firstFrame, suiteMs: Math.round(performance.now()-initial),
    offlineNoNetwork: true, verifiedGameInstalledWithoutFilm: true, filmRequests: afterView,
    releasePreservedFixtures: Boolean(prior), mediaReleased: true, fullPlayback: process.env.FULL_FILM === '1',
    videoSample: { duration: duringMedia.duration, frames: duringMedia.totalFrames, dropped: duringMedia.droppedFrames },
    availableJsHeap: [beforeMedia.heapBytes, duringMedia.heapBytes, afterMedia.heapBytes] }
  console.log(JSON.stringify(result))
  await writeFile(resolve(evidence,'result.json'),JSON.stringify(result,null,2)+'\n')
} finally {
  await browser.close()
  await new Promise(done => server.close(done))
}
