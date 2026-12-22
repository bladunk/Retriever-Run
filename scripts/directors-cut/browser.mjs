import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { chromium, webkit } from 'playwright'
import { cinematicPath } from '../../src/cinematic-media.js'

const [build, output, dimensions = '390x844', prior] = process.argv.slice(2)
const root = resolve(build)
const destination = resolve(output)
const [width,height] = dimensions.split('x').map(Number)
const viewport = { width,height }
const prefix = '/Retriever-Run/'
const types = { '.mp4':'video/mp4','.html':'text/html','.js':'text/javascript','.css':'text/css',
  '.json':'application/json','.webp':'image/webp','.woff2':'font/woff2','.jpg':'image/jpeg' }
const faults = process.env.FILM_FAULTS === '1'
const autoplayDenial = process.env.AUTOPLAY_DENIAL === '1'
const throttle = process.env.THROTTLE_FILM === '1'
const audit = process.env.APP_AUDIT === '1'
const sweeps = Number(process.env.REPLAYS ?? (audit ? 10 : 2))
let serving = prior ? resolve(prior) : root
let unavailable = faults
let filmRequests = 0
let transferElapsed
let failedAssets = false
let interrupted = 0
const server = createServer(async (request,response) => {
  const url = new URL(request.url,'http://localhost')
  const path = resolve(serving,url.pathname.slice(prefix.length) || 'index.html')
  if (!url.pathname.startsWith(prefix) || !path.startsWith(serving+sep)) return response.writeHead(404).end()
  if (failedAssets && url.searchParams.has('revision') && types[extname(path)] === 'image/webp')
    return response.writeHead(503).end('interrupted game update')
  try {
    const bytes = await readFile(path)
    if (path.endsWith('/'+cinematicPath)) {
      filmRequests++
      if (unavailable) {
        interrupted++
        if (interrupted > 1) return response.writeHead(503).end('retry later')
        response.writeHead(200,{'Content-Type':'video/mp4','Content-Length':bytes.length})
        response.write(bytes.subarray(0,65536))
        return setTimeout(() => response.destroy(),30)
      }
      if (throttle && filmRequests === 1) {
        const entered = performance.now()
        let offset = 0
        response.writeHead(200,{'Content-Type':'video/mp4','Content-Length':bytes.length})
        const send = () => {
          const end = Math.min(offset + 4_000_000,bytes.length)
          response.write(bytes.subarray(offset,end))
          offset = end
          if (end === bytes.length) {
            transferElapsed = performance.now() - entered
            response.end()
          } else setTimeout(() => { if (!response.destroyed) send() },3000)
        }
        return send()
      }
    }
    response.writeHead(200,{'Content-Type':types[extname(path)] ?? 'application/octet-stream','Content-Length':bytes.length}).end(bytes)
  } catch { response.writeHead(404).end() }
})
await new Promise(done => server.listen(0,'127.0.0.1',done))
const base = 'http://127.0.0.1:'+server.address().port+prefix
const engine = process.env.FILM_ENGINE === 'webkit' ? webkit : chromium
const browser = await engine.launch(engine === chromium ? {
  executablePath:process.env.RETRIEVER_CHROMIUM,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--no-sandbox'],
} : {})
await mkdir(destination,{recursive:true})
const context = await browser.newContext({viewport})
await context.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort())
const page = await context.newPage()
const errors = []
const evidence = { browser:engine.name(), viewport, menuReturns:[], replays:[], waits:0 }
page.on('pageerror', error => errors.push(error.message))
page.on('console', message => { if (message.text() === 'film-wait') evidence.waits++ })
await context.addInitScript(deny => {
  if (deny) {
    const play = HTMLMediaElement.prototype.play
    let denied = false
    HTMLMediaElement.prototype.play = function () {
      if (this.id === 'intro-video' && !denied) {
        denied = true
        return Promise.reject(new DOMException('Gesture required', 'NotAllowedError'))
      }
      return play.apply(this)
    }
  }
  window.filmResources = { created:0, removed:0, ended:0 }
  const showModal = HTMLDialogElement.prototype.showModal
  HTMLDialogElement.prototype.showModal = function () {
    if (this.id === 'migration-intro') window.filmTiming = { opened:performance.now() }
    return showModal.call(this)
  }
  const close = HTMLDialogElement.prototype.close
  HTMLDialogElement.prototype.close = function (...arguments_) {
    const value = close.apply(this,arguments_)
    if (this.id === 'migration-intro' && window.filmTiming?.skipInput !== undefined)
      window.filmTiming.skipToCloseMs = performance.now() - window.filmTiming.skipInput
    return value
  }
  document.addEventListener('click',event => {
    if (event.target.closest?.('#intro-skip')) window.filmTiming.skipInput = performance.now()
  },true)
  document.addEventListener('loadstart',event => {
    const video = event.target
    const timing = window.filmTiming
    if (video.id !== 'intro-video' || !timing || !video.getAttribute('src')?.startsWith('blob:')) return
    const sourceAt = performance.now()
    timing.openToSourceMs = sourceAt - timing.opened
    video.requestVideoFrameCallback?.(time => {
      timing.openToFirstVideoFrameMs = time - timing.opened
      timing.sourceToFirstVideoFrameMs = time - sourceAt
    })
  },true)
  document.addEventListener('ended', event => {
    if (event.target.id === 'intro-video') window.filmResources.ended++
  }, true)
  const create = URL.createObjectURL.bind(URL)
  const remove = URL.revokeObjectURL.bind(URL)
  const filmUrls = new Set()
  URL.createObjectURL = asset => {
    const url = create(asset)
    if (asset.type === 'video/mp4') {
      filmUrls.add(url)
      window.filmResources.created++
    }
    return url
  }
  URL.revokeObjectURL = url => {
    if (filmUrls.delete(url)) window.filmResources.removed++
    remove(url)
  }
  document.addEventListener('waiting',event => {
    if (event.target.id === 'intro-video' && event.target.currentTime > .25) console.log('film-wait')
  },true)
},autoplayDenial)
const byId = id => page.locator('#'+id)
const visible = id => byId(id).waitFor({state:'visible',timeout:90000})
const hidden = id => byId(id).waitFor({state:'hidden',timeout:90000})
const check = (predicate,value) => page.waitForFunction(predicate,value,{timeout:90000})
const shot = label => page.screenshot({path:resolve(destination,label+'.jpg'),type:'jpeg',quality:91})
const waitForMode = mode => check(name => document.querySelector('#game').dataset.mode===name,mode)
const movie = () => byId('intro-video').evaluate(video => ({
  time:video.currentTime, paused:video.paused, muted:video.muted, src:video.getAttribute('src'),
  ready:video.readyState, decoded:video.getVideoPlaybackQuality?.().totalVideoFrames,
  dropped:video.getVideoPlaybackQuality?.().droppedVideoFrames, heap:performance.memory?.usedJSHeapSize,
}))
const playFrame = (time=.25) => check(mark => document.querySelector('#intro-video').currentTime>mark,time)
async function allowPlayback() {
  if (!autoplayDenial) return
  const prompt = page.getByText('Select Play film to start.',{exact:true})
  await prompt.waitFor()
  await byId('intro-play').click()
  evidence.mutedAutoplayDenialRecovered = true
}
const skip = async () => {
  await visible('intro-skip')
  const begin = performance.now()
  await byId('intro-skip').click()
  await hidden('migration-intro')
  assert.equal((await movie()).src,null)
  return Math.round(performance.now()-begin)
}
const title = async () => {
  await visible('title-intro')
  await waitForMode('title')
  assert.equal(await byId('migration-intro').isVisible(),false)
  assert.equal((await byId('title-intro').textContent()).trim(),'Watch Intro')
  await check(() => !document.getElementById('primary').disabled)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth))
}
const fixture = { version:7, active:1, players:[
  { id:1, nickname:'Marsh Guide', career:{xp:78900}, profile:{quality:'low',musicVolume:.4},
    kennel:{equipment:{vest:'marsh-vest'},inherited:['marsh-vest']}, progress:{}, lodgeDisplay:{pins:['honor:watch-mallard-5']} },
  { id:2, nickname:'Alpine Scout', career:{xp:228000}, profile:{quality:'low',musicVolume:0},
    kennel:{equipment:{vest:'master-vest'},inherited:['master-vest']} },
] }
const saveKey = 'retriever-run.record'
async function checkWildcard() {
  await skip()
  await title()
  await context.setOffline(true)
  for (let count=1;count<=2;count++) {
    await byId(count===1 ? 'primary' : 'run-again').click()
    await waitForMode('running')
    const h=await page.evaluate(()=>window.retrieverPerformance().activeHunt)
    assert.equal(h.ruleset,'migration-30-wildcard-solo-1')
    assert.equal(h.rankedEligible,false)
    assert.equal(h.replayVersion,null)
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowRight')
    await visible('field-report')
    const history=await page.evaluate(()=>window.retrieverPerformance().courseHistory)
    assert.equal(history.completed.length,count)
    assert.ok(history.completed.at(-1).rows>0)
    assert.equal(history.completed.at(-1).seed,h.seed)
    const last=history.completed.at(-1)
    assert.ok(last.death.territory)
    assert.equal(last.revision,2)
    assert.ok(last.death.collision.tick>0)
    assert.ok(last.recentInputs.some(i=>i.move==='left'))
    assert.equal(last.recentRows.at(-1).id,last.death.rowId)
    assert.equal(Object.values(history.byType).reduce((sum,n)=>sum+n,0),count)
    evidence.courseHistory=history
    console.log(count,h.seed,history.completed.at(-1).death)
  }
  await byId('main-menu').click()
  await title()
  evidence.courses=[]
  for(const [key,expected] of [['gauntlet','migration-30-gauntlet-1'],['untamed','migration-30-untamed-solo-1']]) {
    await byId('settings').click()
    if (!await byId('solo-course').isVisible()) await page.getByText('Controls and display',{exact:true}).click()
    await byId('solo-course').selectOption(key)
    await byId('close-settings').click()
    await byId('primary').click()
    await waitForMode('running')
    const current=await page.evaluate(()=>window.retrieverPerformance().activeHunt)
    assert.equal(current.ruleset,expected)
    await byId('pause').click()
    await waitForMode('paused')
    await byId('pause-menu').click()
    await title()
    evidence.courses.push(current.ruleset)
  }
  assert.deepEqual(await page.evaluate(()=>window.retrieverPerformance().courseHistory),evidence.courseHistory)
  assert.deepEqual(errors,[])
  evidence.offline=true
  await writeFile(resolve(destination,'browser.json'),JSON.stringify(evidence,null,2)+'\n')
}

async function exerciseBuild() {
  await page.goto(base+'?perf=1')
  await visible('content-download')
  await byId('content-download').click()
  await visible('intro-skip')
  if (process.env.WILDCARD_CHECK==='1') return checkWildcard()
  if (prior) {
    await skip()
    await visible('primary')
    await page.evaluate(({fixture,saveKey}) => {
      localStorage.setItem(saveKey,JSON.stringify(fixture))
      localStorage.setItem('retriever-run.great-migration-intro.v1','completed')
      localStorage.setItem('retriever-run.great-migration-intro.v2','presented')
    },{fixture,saveKey})
    await page.reload()
    // The published Director's Cut autoplays on a reload, while older builds
    // can return to title based on their saved viewing preference.
    await page.locator('#intro-skip:visible, #primary:visible').first().waitFor({timeout:90000})
    if (await byId('intro-skip').isVisible()) await skip()
    await visible('primary')
    const saved = await page.evaluate(key => localStorage.getItem(key),saveKey)
    serving = root
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update())
    await check(async () => Boolean((await navigator.serviceWorker.getRegistration()).waiting))
    await byId('settings').click()
    await page.getByText('Game and installation',{exact:true}).click()
    await byId('content-open').click()
    failedAssets = true
    await byId('content-download').click()
    await check(() => document.querySelector('#content-download').textContent==='Retry download')
    failedAssets = false
    await byId('content-download').click()
    await visible('intro-skip')
    assert.equal(await page.evaluate(key => localStorage.getItem(key),saveKey),saved)
    evidence.exactTwoProfiles=true
  }
  assert.equal(await page.evaluate(() => typeof window.retrieverPerformance),'undefined')
  await shot('auto-immediate-skip')
  evidence.openingLayout = await page.evaluate(() => {
    const skip = document.querySelector('#intro-skip').getBoundingClientRect()
    const video = document.querySelector('#intro-video')
    return { skip:{left:skip.left,top:skip.top,right:skip.right,bottom:skip.bottom,height:skip.height},
      video:{inline:video.playsInline,fit:getComputedStyle(video).objectFit},viewport:{width:innerWidth,height:innerHeight} }
  })
  const layout = evidence.openingLayout
  assert.ok(layout.skip.height >= 44 && layout.skip.top >= 0 && layout.skip.right <= layout.viewport.width &&
    layout.skip.left >= 0 && layout.skip.bottom <= layout.viewport.height)
  assert.equal(layout.video.inline,true)
  assert.equal(layout.video.fit,'contain')
  if (faults) {
    await title()
    assert.ok(interrupted >= 1)
    await context.setOffline(true)
    await byId('title-intro').click()
    await page.getByText('The film hasn’t been saved on this device.',{exact:false}).waitFor()
    await shot('offline-film-unavailable')
    await skip()
    await context.setOffline(false)
    unavailable = false
    await byId('title-intro').click()
    await playFrame()
    await byId('intro-video').evaluate(video => {
      video.src = 'data:video/mp4;base64,AAAA'
      void video.play().catch(()=>{})
    })
    await title()
    await visible('title-film-note')
    assert.equal((await movie()).src,null)
    await shot('title-after-decode-error')
    evidence.unavailableRecovery=true
    evidence.decoderRecovery=true
    await page.reload()
    await visible('intro-skip')
  }
  await allowPlayback()
  await playFrame()
  evidence.firstFrame = await movie()
  evidence.firstPlaybackTiming = await page.evaluate(() => window.filmTiming)
  if (throttle) {
    assert.ok(transferElapsed >= 15000)
    evidence.activeTransferMs = Math.round(transferElapsed)
  }
  assert.equal(evidence.firstFrame.muted,true)
  evidence.skipMs = await skip()
  evidence.skipToDialogCloseMs = await page.evaluate(() => window.filmTiming.skipToCloseMs)
  await title()
  await shot('title-after-skip')

  // The old persisted flags must have no bearing on this fresh application launch.
  await page.evaluate(() => {
    localStorage.setItem('retriever-run.great-migration-intro.v1','completed')
    localStorage.setItem('retriever-run.great-migration-intro.v2','skipped')
  })
  await page.reload()
  await visible('intro-skip')
  await allowPlayback()
  await playFrame()
  assert.equal(await page.evaluate(() => typeof window.retrieverPerformance),'undefined')
  if (process.env.FULL_FILM !== '1')
    await byId('intro-video').evaluate(video => { video.currentTime=video.duration-.35 })
  else {
    await playFrame(30)
    evidence.fullPlayback = await movie()
  }
  await hidden('migration-intro')
  if (process.env.FULL_FILM === '1') {
    evidence.naturalEnd = await page.evaluate(() => window.filmResources.ended)
    assert.equal(evidence.naturalEnd,1)
  }
  await title()
  await shot('title-after-completion')

  const tx = filmRequests
  await context.setOffline(true)
  await page.reload()
  await visible('intro-skip')
  await allowPlayback()
  await playFrame()
  assert.equal(filmRequests,tx)
  await shot('offline-automatic')
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')))
  const paused = await movie()
  assert.ok(paused.paused && paused.muted)
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow')))
  assert.equal((await movie()).time,paused.time)
  await byId('intro-play').click()
  await playFrame(paused.time+.2)
  await skip()
  await title()

  await page.emulateMedia({reducedMotion:'reduce'})
  await page.reload()
  await visible('intro-skip')
  assert.equal((await movie()).src,null)
  await byId('intro-play').click()
  await allowPlayback()
  await playFrame()
  await skip()
  await page.emulateMedia({reducedMotion:'no-preference'})
  await title()

  for (let i=0;i<sweeps;i++) {
    const start = performance.now()
    await byId('title-intro').click()
    await visible('intro-skip')
    await playFrame()
    const frame = await movie()
    assert.ok(frame.time<5 && frame.src?.startsWith('blob:'))
    if (i===0 && await byId('intro-audio').isVisible()) {
      if (!frame.muted) await byId('intro-audio').click()
      await byId('intro-audio').click()
      assert.equal((await movie()).muted,false)
      evidence.audioGesture=true
    }
    await skip()
    await title()
    const resources = await page.evaluate(() => window.filmResources)
    assert.equal(resources.created,resources.removed)
    assert.equal(await byId('intro-video').count(),1)
    evidence.replays.push({ startAndSkipMs:Math.round(performance.now()-start), heap:frame.heap, ...resources })
  }
  await shot('title-after-repeated-replays')

  if (audit && width === 390) {
    await byId('title-intro').click()
    await playFrame()
    await page.setViewportSize({width:height,height:width})
    const bounds = await byId('intro-skip').boundingBox()
    assert.ok(bounds && bounds.width>=44 && bounds.height>=44 && bounds.x+bounds.width<=height)
    await shot('landscape-skip')
    await skip()
    await page.setViewportSize(viewport)
    await title()
    evidence.landscape=true
  }

  if (audit) {
    for (const selector of ['#open-lodge','[data-entry=kennel]','[data-entry=journal]','#open-worldwide']) {
      await page.locator('#title-rooms').locator(selector).click()
      await visible('lodge')
      await shot(selector.replace(/[^a-z-]/g,''))
      await byId('close-lodge').click()
      await title()
      evidence.menuReturns.push(selector)
    }
    for (const room of ['collection','trophies','career','migration']) {
      await byId('open-lodge').click()
      await visible('lodge')
      const entry = room === 'migration' ? page.getByRole('button',{name:'Migration map',exact:true})
        : page.locator('.sporting-lodge-doors [data-lodge-room="'+room+'"]')
      await entry.click()
      await shot(room)
      await byId('close-lodge').click()
      await title()
    }
    await byId('settings').click()
    await byId('active-nickname').click()
    if (prior) {
      await byId('local-player').selectOption('2')
      await check(() => document.getElementById('current-runner').textContent.includes('Alpine Scout'))
      evidence.profileSwitch = true
    }
    await shot('settings')
    await byId('open-feedback').click()
    const feedback = page.locator('dialog.support-panel')
    await feedback.waitFor()
    await shot('feedback')
    await feedback.getByRole('button',{name:'Close',exact:true}).click()
    if (await byId('preferences').isVisible()) await byId('close-settings').click()
    await title()
    await byId('tutorial-entry').click()
    await visible('tutorial')
    await shot('tutorial')
    await byId('tutorial-close').click()
    await title()
  }

  await byId('primary').click()
  await waitForMode('running')
  await hidden('migration-intro')
  const course = () => page.evaluate(() => window.retrieverPerformance().activeHunt?.ruleset)
  assert.equal(await course(),'migration-30-wildcard-solo-1')
  await byId('pause').click()
  await waitForMode('paused')
  await byId('primary').click()
  await visible('field-report')
  const history = await page.evaluate(()=>window.retrieverPerformance().courseHistory)
  assert.equal(history.completed.at(-1).course,'migration-30-wildcard-solo-1')
  assert.ok(history.completed.at(-1).rows>0)
  evidence.courseHistory=history
  await shot('hunt-over')
  if (audit) {
    await byId('report-share').click()
    const share = page.locator('.connected-share')
    await share.waitFor()
    await check(() => {
      const picture=document.querySelector('.connected-share img')
      return picture?.complete && picture.naturalWidth>0
    })
    await shot('offline-share')
    await share.getByRole('button',{name:'Close',exact:true}).click()
    await byId('run-again').click()
    await waitForMode('running')
    assert.equal(await course(),'migration-30-wildcard-solo-1')
    assert.deepEqual(await page.evaluate(()=>window.retrieverPerformance().courseHistory),history)
    await byId('pause').click()
    await waitForMode('paused')
    await byId('pause-menu').click()
  } else await byId('main-menu').click()
  await title()
  await shot('title-after-hunt')
  if (process.env.UNTAMED_CHECK === '1') {
    await byId('settings').click()
    if (!await byId('solo-course').isVisible()) await page.getByText('Controls and display',{exact:true}).click()
    await byId('solo-course').selectOption('untamed')
    await shot('untamed-setting')
    await byId('close-settings').click()
    await byId('primary').click()
    await waitForMode('running')
    await check(()=>window.retrieverPerformance().activeHunt?.ruleset==='migration-30-untamed-solo-1')
    const current=await page.evaluate(()=>window.retrieverPerformance().activeHunt)
    assert.equal(current.rankedEligible,false)
    assert.equal(current.replayVersion,null)
    evidence.untamed={ course:current.ruleset, ranked:current.rankedEligible, replay:current.replayVersion }
    await shot('untamed-solo')
    await byId('pause').click()
    await waitForMode('paused')
    await byId('pause-menu').click()
    await title()
    await byId('settings').click()
    if (!await byId('solo-course').isVisible()) await page.getByText('Controls and display',{exact:true}).click()
    await byId('solo-course').selectOption('wildcard')
    await byId('close-settings').click()
  }
  assert.equal(filmRequests,tx)
  assert.deepEqual(errors,[])
  evidence.offlineWithoutFilmRequests = true
  await writeFile(resolve(destination,'result.json'),JSON.stringify(evidence,null,2)+'\n')
}

try {
  await exerciseBuild()
} finally {
  await browser.close()
  await new Promise(done => server.close(done))
}
