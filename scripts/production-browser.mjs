import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { chromium, devices, webkit } from 'playwright'
import { buildLabel } from '../src/build-info.js'

const args = process.argv.slice(2)
const safari = args.includes('webkit')
const baseline = args.includes('baseline')
const legacy = args.includes('legacy')
const phaseTwo = args.includes('from-phase-two')
const phaseThree = args.includes('from-phase-three')
const upgrade = phaseThree || phaseTwo || args.includes('from-phase-one')
const shortUpgrade = phaseThree && args.includes('update-only')
const closeLegacyClients = phaseThree && args.includes('phase-six-close')
const lodgeVeto = args.includes('lodge-veto')
const engine = safari ? webkit : chromium
const root = resolve(process.env.FIELD_BUILD ?? 'dist')
const original = upgrade ? resolve(phaseThree ? process.env.FIELD_PHASE_THREE_BUILD ?? 'qa-output/phase-three' :
  phaseTwo ? process.env.FIELD_PHASE_TWO_BUILD ?? 'qa-output/phase-two' :
  process.env.FIELD_PHASE_ONE_BUILD ?? 'qa-output/phase-one') :
  legacy ? resolve(process.env.FIELD_LEGACY_BUILD ?? 'qa-output/baseline') : root
const output = resolve(process.env.FIELD_QA_OUTPUT ?? 'qa-output')
const prefix = '/Retriever-Run/'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json',
  '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary',
  '.png': 'image/png', '.mp4': 'video/mp4' }
const hits = new Map()
const manifest = baseline ? null : JSON.parse(await readFile(resolve(root, 'content-manifest.json'), 'utf8'))
const openingManifest = upgrade ? JSON.parse(await readFile(resolve(original, 'content-manifest.json'), 'utf8')) : manifest
if (closeLegacyClients) assert.equal(openingManifest.app.version, '1.0.0-phase.6')
const next = manifest && !upgrade && structuredClone(manifest)
const replacements = new Map()
if (next) {
  if (next.app) next.app.id = next.app.id === '0123456' ? '7654321' : '0123456'
  const index = (await readFile(resolve(root, 'index.html'), 'utf8')).replace('</head>', '<meta name="qa-release" content="second"></head>')
  const entry = next.assets.find(item => item.path === 'index.html')
  entry.bytes = Buffer.byteLength(index)
  entry.sha256 = createHash('sha256').update(index).digest('hex')
  next.version = createHash('sha256').update(JSON.stringify(next)).digest('hex').slice(0, 20)
  const worker = await readFile(resolve(root, 'offline-sw.js'), 'utf8')
  replacements.set('index.html', index)
  replacements.set('offline-sw.js', 'const release = ' + JSON.stringify(next) + '\n' + worker.slice(worker.indexOf('\n') + 1))
  replacements.set('content-manifest.json', JSON.stringify(next))
}
let newRelease = false
let legacyActive = legacy
const interruptedAsset = process.env.FIELD_FAULT_ASSET || 'labrador.glb'
let blocked = baseline || legacy ? null : openingManifest.assets.find(item => item.id === interruptedAsset)?.path
if (!baseline && !legacy) assert.ok(blocked, 'Missing interruption fixture ' + interruptedAsset)
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname
  if ((legacy || closeLegacyClients) && path === '/qa-worker-boundary')
    return response.writeHead(200, { 'Content-Type': 'text/html' }).end('Worker boundary')
  if (!path.startsWith(prefix)) return response.writeHead(404).end()
  const name = path.slice(prefix.length) || 'index.html'
  const serving = legacyActive || (upgrade && !newRelease) ? original : root
  const file = resolve(serving, name)
  if (!file.startsWith(serving + sep)) return response.writeHead(404).end()
  hits.set(name, (hits.get(name) ?? 0) + 1)
  if (name === blocked && !args.includes('partial')) return response.writeHead(503).end()
  try {
    const body = newRelease && replacements.has(name) ? replacements.get(name) : await readFile(file)
    if (name === blocked) {
      response.writeHead(200, { 'Content-Type': types[extname(file)], 'Content-Length': body.length })
      response.write(body.subarray(0, Math.floor(body.length / 4)))
      setTimeout(() => response.destroy(), 40)
      return
    }
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store' }).end(body)
  } catch { response.writeHead(404).end() }
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
await mkdir(output, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port + prefix
const browser = await engine.launch(safari ? {} : { executablePath: process.env.FIELD_CHROMIUM || undefined,
  headless:!args.includes('mesa'),
  args: args.includes('mesa') ? ['--no-sandbox','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist']
    : ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })

try {
  const context = await browser.newContext({ ...devices['iPhone 13'], viewport: args.includes('small') ? { width: 320, height: 568 } : { width: 390, height: 844 },
    deviceScaleFactor: .58 })
  await context.addInitScript(() => {
    let forceHidden = false
    Object.defineProperty(document, 'hidden', { get: () => forceHidden })
    Object.defineProperty(navigator, 'standalone', { get: () => sessionStorage.getItem('qa.standalone') === '1' })
    window.qaBackground = value => {
      forceHidden = value
      document.dispatchEvent(new Event('visibilitychange'))
    }
    const native = requestAnimationFrame.bind(window)
    let stamp, prior
    window.qaPace = false
    window.qaFrame = null
    window.qaIntervals = []
    window.requestAnimationFrame = callback => native(time => {
      const running = document.querySelector('#game')?.dataset.mode === 'running'
      const elapsed = prior === undefined ? 0 : time - prior
      stamp = stamp === undefined ? time : stamp + (running && window.qaPace ? 130 : Math.min(95, elapsed))
      prior = time
      callback(stamp)
      if (running && !window.qaFrame) window.qaFrame = performance.now()
      if (running && !window.qaPace && elapsed && window.qaIntervals.length < 120) window.qaIntervals.push(elapsed)
    })
  })
  if (args.includes('mesa')) context.setDefaultTimeout(120_000)
  const page = await context.newPage()
  const errors = []
  let legacyDialogErrors = 0
  function trackError(error) {
    if (closeLegacyClients && /null.*open|open.*null/i.test(error.message)) legacyDialogErrors++
    else { errors.push(error.message); console.error(error.message) }
  }
  let interruptedPageErrors = 0
  page.on('pageerror', error => {
    // WebKit also reports an interrupted Service Worker response as a page
    // error. Count the intentional error only while the fixture is active.
    if (safari && blocked && args.includes('partial') && error.message === 'Load failed') interruptedPageErrors++
    else trackError(error)
  })
  page.on('console', message => { if (message.type() === 'error') console.error(message.text()) })
  const phase = message => { if (process.env.FIELD_QA_TRACE) console.error(message) }
  const assertRunningBuild = async (tab, app) => {
    if (!app) return
    const footer = tab.locator('#running-version')
    // A new controller can answer manifest requests before the old page
    // receives controllerchange and reloads its application bundle.
    await tab.waitForFunction(label => document.querySelector('#running-version')?.textContent === label,
      buildLabel(app), { timeout: 30_000 })
    assert.equal(await footer.textContent(), buildLabel(app))
    if (!new URL(tab.url()).searchParams.has('perf')) return
    await tab.waitForFunction(() => typeof window.retrieverPerformance === 'function')
    assert.deepEqual(await tab.evaluate(() => window.retrieverPerformance().build), app)
  }
  const log = { engine: safari ? 'webkit' : 'chromium', baseline, upgrade: phaseThree ? 'phase-three' : phaseTwo ? 'phase-two' : upgrade ? 'phase-one' : false }
  const ready = async (tab = page) => {
    await tab.waitForFunction(() => document.querySelector('#migration-intro')?.open ||
      !document.querySelector('#game').hidden, null, { timeout: 65000 })
    const skip = tab.locator('#intro-skip')
    if (await skip.isVisible()) await skip.tap()
    await tab.waitForFunction(() => !document.querySelector('#game').hidden && !document.querySelector('#primary').disabled,
      null, { timeout: 65_000 }).catch(async error => {
      console.error(await tab.evaluate(() => ({ content: document.querySelector('#content-status')?.textContent,
        step: document.querySelector('#content-step')?.textContent, visible: !document.querySelector('#game').hidden,
        button: document.querySelector('#primary')?.textContent, controlled: Boolean(navigator.serviceWorker?.controller) })))
      throw error
    })
    return tab.evaluate(() => performance.now())
  }
  const play = async tab => {
    // A reproducible opening keeps installation and update tests independent
    // of the randomly generated course and the browser's render speed.
    await tab.evaluate(() => { Math.random = () => 7 / 0x100000000 })
    if (await tab.locator('#onboarding').isVisible()) {
      await tab.locator('#camp-name').fill('Marsh Scout')
      await tab.locator('#camp-guest').tap()
      if (await tab.locator('#camp-run').isVisible()) await tab.locator('#camp-run').tap()
    }
    const mode = await tab.locator('#game').getAttribute('data-mode')
    if (mode === 'title' || mode === 'paused') await tab.locator('#primary').tap()
    if (mode === 'over') await tab.locator('#run-again').tap()
    await tab.waitForFunction(() => document.querySelector('#game').dataset.mode === 'running')
  }
  const finish = async tab => {
    if (await tab.locator('#game').getAttribute('data-mode') === 'paused') await tab.locator('#primary').tap()
    await tab.evaluate(() => { window.qaPace = true })
    await tab.locator('#field-report').waitFor({ timeout: args.includes('mesa') ? 300_000 : 95_000 }).catch(async error => {
      console.error(await tab.evaluate(() => ({ mode: document.querySelector('#game').dataset.mode,
        stage: document.querySelector('#difficulty-stage')?.textContent,
        hunt: window.retrieverPerformance?.()?.hunt?.id })))
      throw error
    })
    await tab.evaluate(() => { window.qaPace = false })
    if (await tab.locator('#promotion').isVisible()) await tab.locator('#promotion-continue').tap()
  }
  const restart = async tab => {
    await tab.evaluate(() => { window.qaFrame = null; window.qaIntervals.length = 0; window.qaRestart = performance.now() })
    await tab.locator('#run-again').tap()
    await tab.waitForFunction(() => window.qaFrame !== null)
    return tab.evaluate(() => Math.round(window.qaFrame - window.qaRestart))
  }
  const realFrameIntervals = tab => tab.evaluate(() => {
    const distribution = [...window.qaIntervals].sort((a, b) => a - b)
    return { observations: distribution.length, median: distribution[Math.floor(distribution.length / 2)],
      p95: distribution[Math.floor(distribution.length * .95)], slow: distribution.filter(time => time > 33.4).length }
  })
  await page.goto(url + '?perf=1')
  if (legacy) {
    await ready()
    await page.waitForFunction(() => navigator.serviceWorker.controller)
    await play(page)
    await finish(page)
    const before = await page.evaluate(() => JSON.parse(localStorage.getItem('retriever-run.record')).players[0].stats.runs)
    const audio = manifest.assets.find(item => item.id === 'instruments.mp3').path
    const transfers = hits.get(audio)
    legacyActive = false
    await page.evaluate(async () => (await navigator.serviceWorker.ready).update())
    await page.waitForFunction(async () => Boolean((await navigator.serviceWorker.getRegistration())?.waiting))
    await page.goto(new URL('/qa-worker-boundary', url).href)
    await page.waitForFunction(async scope => {
      const registration = await navigator.serviceWorker.getRegistration(scope)
      return registration?.active?.state === 'activated' && !registration.waiting && !registration.installing
    }, url)
    await page.goto(url + '?perf=1')
    await page.locator('#content-download').waitFor()
    await page.locator('#content-download').tap()
    await ready()
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('retriever-run.record')).players[0].stats.runs), before)
    assert.equal(hits.get(audio), transfers)
    log.legacyUpgrade = { preservedRuns: before, unchangedAudioRequests: transfers }
  } else if (baseline) {
    log.coldReadyMs = Math.round(await ready())
    await play(page)
    await finish(page)
    log.restartMs = await restart(page)
    await page.waitForTimeout(650)
    log.wallFrameIntervals = await realFrameIntervals(page)
  } else {
    await page.locator('#content-download').filter({ hasText: 'Download & play' }).waitFor()
    await page.waitForFunction(() => !document.querySelector('#content-download').disabled)
    assert.equal(await page.locator('#game').isHidden(), true)
    assert.equal([...hits].some(([path]) => path.startsWith('assets/main-') && path.endsWith('.js')), false)
    log.disclosure = await page.locator('#content-size').textContent()
    await page.screenshot({ path: resolve(output, 'first-download.png'), scale: 'css' })
    await page.locator('#content-download').tap()
    await page.getByRole('button', { name: 'Retry download' }).waitFor({ timeout: 35_000 })
    const previouslyVerified = openingManifest.assets.filter(item => item.group === 'audio').find(item => hits.has(item.path))
    assert.ok(previouslyVerified)
    const audioHits = hits.get(previouslyVerified.path)
    log.interruptedAsset = interruptedAsset
    log.injectedNetworkErrors = interruptedPageErrors
    log.interruption = await page.locator('#content-status').textContent()
    await page.screenshot({ path: resolve(output, 'interrupted.png'), scale: 'css' })
    blocked = null
    await page.getByRole('button', { name: 'Retry download' }).tap()
    log.coldReadyMsIncludingRetry = Math.round(await ready())
    await assertRunningBuild(page, openingManifest.app)
    phase('Verified download and title')
    assert.equal(hits.get(previouslyVerified.path), audioHits)
    if (args.includes('journal-sighting')) await page.evaluate(() => { Math.random = () => 7 / 0x100000000 })
    await play(page)
    await finish(page)
    if (args.includes('journal-sighting')) {
      const mallard = await page.evaluate(() => JSON.parse(localStorage.getItem('retriever-run.record'))
        .players[0].wildlife?.species.mallard)
      assert.ok(mallard?.seen > 0 && mallard.territory === 'gulf', 'the first hunt should record the observed mallard')
      log.matchedSighting = mallard
    }
    if (!shortUpgrade) {
      log.restartMs = await restart(page)
      await page.waitForTimeout(650)
      log.wallFrameIntervals = await realFrameIntervals(page)
      log.renderer = await page.evaluate(() => window.retrieverPerformance?.())
      await page.screenshot({ path: resolve(output, 'running.png'), scale: 'css' })
      await finish(page)
    }
    const before = await page.evaluate(() => JSON.parse(localStorage.getItem('retriever-run.record')).players[0].stats.runs)
    await page.waitForFunction(() => navigator.serviceWorker.controller)
    if (args.includes('repair')) {
      const corrupt = openingManifest.assets.find(asset => asset.id === (interruptedAsset === 'labrador.glb' ? 'mallard.mp3' : interruptedAsset))
      await page.evaluate(async hash => {
        const path = new URL('./', location.href)
        const cache = await caches.open('retriever-run-content:' + path.href)
        const key = new URL('__rr_content__/' + hash, path)
        await cache.put(key, new Response('invalid media'))
        if (await (await cache.match(key)).text() !== 'invalid media') throw new Error('Could not set the corrupt cache fixture')
      }, corrupt.sha256)
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForFunction(() => !document.querySelector('#content-download').disabled)
      assert.equal(await page.locator('#game').isHidden(), true)
      const oldRequests = hits.get(corrupt.path)
      await page.locator('#content-download').tap()
      await ready()
      assert.equal(hits.get(corrupt.path), oldRequests + 1)
      assert.equal(hits.get(previouslyVerified.path), audioHits)
      log.corruptFileRepaired = true
    }
    if (!shortUpgrade) {
      await page.evaluate(() => sessionStorage.setItem('qa.standalone', '1'))
      await context.setOffline(true)
      await page.reload({ waitUntil: 'domcontentloaded' })
      log.offlineReadyMs = Math.round(await ready())
      await assertRunningBuild(page, openingManifest.app)
      if (openingManifest.app) {
        assert.ok(await page.locator('#running-version').evaluate(footer => {
          const bounds = footer.getBoundingClientRect()
          return bounds.top > 0 && bounds.bottom <= innerHeight && bounds.height > 0
        }))
        log.offlineBuild = openingManifest.app
      }
      phase('Verified offline launch')
      await page.screenshot({ path: resolve(output, 'offline-camp.png'), scale: 'css' })
      await page.locator('#settings').tap()
      assert.equal(await page.locator('#install-app').isHidden(), true)
      await page.locator('#close-settings').tap()
      await play(page)
      await page.evaluate(() => window.qaBackground(true))
      await page.waitForFunction(() => document.querySelector('#game').dataset.mode === 'paused')
      const paused = await page.locator('#menu-copy').textContent()
      await page.waitForTimeout(260)
      assert.equal(await page.locator('#menu-copy').textContent(), paused)
      await page.evaluate(() => window.qaBackground(false))
      await page.locator('#primary').tap()
      await finish(page)
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('retriever-run.record')).players[0].stats.runs), before + 1)
      await page.locator('#report-lodge').tap()
      if (args.includes('journal')) {
        await page.locator('#tab-journal').tap()
        const cards = page.locator('.wildlife-card')
        await cards.first().waitFor()
        assert.equal(await cards.count(), 29)
        await page.screenshot({ path: resolve(output, 'offline-wildlife-journal.png'), scale: 'css' })
      }
      await page.locator('#tab-kennel').tap()
      const families = page.locator('.kennel-items .gear-family')
      if (await families.count()) {
        await families.last().locator('summary').tap()
        await families.last().locator('.gear-option').first().waitFor()
      }
      const bottom = page.locator('.kennel-items .gear-option').last()
      await bottom.scrollIntoViewIfNeeded()
      await bottom.tap()
      assert.ok(await page.locator('.kennel-selection').isVisible())
      await page.locator('#close-lodge').tap()
      await context.setOffline(false)
      phase('Completed offline hunt and last Kennel card')
    }
    if (!args.includes('offline-only')) {
      const idle = await context.newPage()
      idle.on('pageerror', trackError)
      await idle.goto(url + '?perf=1')
      await ready(idle)
      phase('Started second tab')
      await page.bringToFront()
      await play(page)
      await page.evaluate(() => window.qaBackground(true))
      await page.waitForFunction(() => document.querySelector('#game').dataset.mode === 'paused')
      newRelease = true
      phase('First tab paused during hunt')
      await idle.bringToFront()
      await idle.evaluate(async () => {
        const registration = await navigator.serviceWorker.ready
        await registration.update()
      })
      await idle.locator('#content-open').filter({ hasText: 'Game update available' }).waitFor({ state: 'attached', timeout: 35_000 })
      await idle.locator('#settings').tap()
      const updateGroup = idle.locator('details:not([open])').filter({ has: idle.locator('#content-open') })
      if (await updateGroup.count()) await updateGroup.locator(':scope > summary').tap()
      await idle.getByRole('button', { name: 'Game update available' }).tap()
      const pendingBuild = upgrade ? manifest.app : next?.app
      if (pendingBuild && openingManifest.app) {
        assert.equal(await idle.locator('#pending-version').textContent(), 'Pending · ' + buildLabel(pendingBuild))
        await assertRunningBuild(idle, openingManifest.app)
      }
      const preparation = idle.getByRole('button', { name: /^(Download|Apply) update$/ })
      if (closeLegacyClients) blocked = manifest.assets.find(asset => asset.path === 'lodge/tier-1.webp')?.path
      await preparation.tap()
      if (closeLegacyClients) {
        await idle.getByText('The download stopped. Retry to resume from your verified files.').waitFor()
        blocked = null
        await idle.getByRole('button', { name: 'Retry download' }).tap()
        log.interruptedLodgeUpdateResumed = true
      }
      await idle.getByText('Finish or leave any open hunt').waitFor({ timeout: 65_000 }).catch(async error => {
        console.error('Update screen:', await idle.locator('#content-status').textContent())
        throw error
      })
      phase('Verified paused tab veto')
      const releaseMarker = phaseTwo ? 'meta[name="course-ruleset"]' : upgrade ? '#swipe' : 'meta[name="qa-release"]'
      const migrated = tab => phaseThree
        ? tab.waitForFunction(async version => {
          const response = await fetch(new URL('content-manifest.json', location.href), { cache: 'no-cache' })
          return response.ok && (await response.json()).version === version
        }, manifest.version, { polling: 500, timeout: 65_000 })
        : tab.locator(releaseMarker).waitFor({ state: 'attached', timeout: 35_000 })
      if (phaseThree) assert.equal(await page.evaluate(async () => {
        const response = await fetch(new URL('content-manifest.json', location.href), { cache: 'no-cache' })
        return (await response.json()).version
      }), openingManifest.version)
      else assert.equal(await page.locator(releaseMarker).count(), 0)
      assert.equal(await page.locator('#game').getAttribute('data-mode'), 'paused')
      await page.bringToFront()
      await page.evaluate(() => window.qaBackground(false))
      await finish(page)
      let updated = idle
      if (closeLegacyClients) {
        // Already installed Phase 06 has a removed promotion dialog reference.
        // Let the browser activate normally after all old tabs have finished and closed.
        updated = await context.newPage()
        await updated.goto(new URL('/qa-worker-boundary', url).href)
        assert.ok(await updated.evaluate(async scope => {
          window.qaWaitingWorker = (await navigator.serviceWorker.getRegistration(scope)).waiting
          return Boolean(window.qaWaitingWorker)
        }, url))
        await page.close()
        await idle.close()
        await updated.waitForFunction(() => window.qaWaitingWorker.state === 'activated', null, { timeout: 30_000 })
        updated.on('pageerror', error => { errors.push(error.message); console.error(error.message) })
        await updated.goto(url + '?perf=1')
        await assertRunningBuild(updated, manifest.app)
        await ready(updated)
        log.legacyDialogErrors = legacyDialogErrors
        phase('Activated after closing the old Phase 06 clients')
      } else {
        if (lodgeVeto) {
          await page.locator('#report-lodge').tap()
          await idle.bringToFront()
          await idle.getByRole('button', { name: 'Apply update' }).tap()
          await idle.getByText('Finish or leave any open hunt').waitFor()
          assert.equal(await page.locator('#lodge').evaluate(dialog => dialog.open), true)
          await page.bringToFront()
          await page.locator('#close-lodge').tap()
          log.lodgeUpdateVeto = true
        }
        await idle.bringToFront()
        await idle.getByRole('button', { name: 'Apply update' }).tap()
        await migrated(idle)
        phase('Activated candidate content')
        await idle.bringToFront()
        await ready(idle)
        if (upgrade) await assertRunningBuild(idle, manifest.app)
        await page.bringToFront()
        await migrated(page)
      }
      await updated.bringToFront()
      const after = await updated.evaluate(() => JSON.parse(localStorage.getItem('retriever-run.record')).players[0].stats.runs)
      assert.equal(after, before + (shortUpgrade ? 1 : 2))
      assert.equal(hits.get(previouslyVerified.path), audioHits)
      if (upgrade) {
        await updated.locator('#settings').tap()
        const controlGroup = updated.locator('details:not([open])').filter({has:updated.locator('#swipe')})
        if (await controlGroup.count()) await controlGroup.locator(':scope > summary').tap()
        assert.equal(await updated.locator('#swipe').inputValue(), 'standard')
        await updated.locator('#swipe').selectOption('deliberate')
        await updated.bringToFront()
        await updated.reload({ waitUntil: 'domcontentloaded' })
        await ready(updated)
        await updated.locator('#settings').tap()
        assert.equal(await updated.locator('#swipe').inputValue(), 'deliberate')
        log.updateVersions = [openingManifest.version, manifest.version]
      }
      log.update = { busyHuntProtected: true, preservedRuns: after, unchangedAudioRequests: audioHits }
    }
  }
  assert.deepEqual(errors, [])
  console.log(JSON.stringify(log))
  await writeFile(resolve(output, 'production-test.json'), JSON.stringify(log, null, 2))
} finally {
  await browser.close()
  server.close()
}
