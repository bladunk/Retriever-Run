import { createServer } from 'node:http'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { chromium } from 'playwright'

const [build, destination, ...selected] = process.argv.slice(2)
const root = resolve(build)
const output = resolve(destination)
const fps = Number(process.env.FILM_CAPTURE_FPS ?? 24)
const width = Number(process.env.FILM_CAPTURE_WIDTH ?? 540)
const quality = process.env.FILM_CAPTURE_QUALITY ?? 'balanced'
const viewport = { width, height: Math.round(width * 16 / 9) }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webp':'image/webp', '.woff2':'font/woff2' }
const server = createServer(async (req, res) => {
  const file = resolve(root, '.' + new URL(req.url,'http://localhost').pathname)
  try {
    if (!file.startsWith(root + sep)) return res.writeHead(404).end()
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(await readFile(file))
  } catch { res.writeHead(404).end() }
})
await new Promise(done => server.listen(0,'127.0.0.1',done))
const url = 'http://127.0.0.1:' + server.address().port + '/index.html'
// Explicit local review switch. Default Director's Cut take list is unchanged.
const takes = process.env.PHOTOREAL_STUDY === '1' ? (await import('../art/photoreal-takes.mjs')).takes : {
  dawn: [4.2, { territory:1, camera:'shore', light:'dawn', offset:5 }, { Yaw:-.97, Elevation:-.25 }],
  companion: [4.7, { territory:2, 'director-camera':'companion', view:'dog', motion:'Run', vest:'marsh-vest', neckwear:'brass-collar', offset:11, light:'mist' }],
  cypress: [4.7, { territory:2, view:'dog', motion:'Run', camera:'tracking', vest:'marsh-vest', neckwear:'brass-collar', offset:17 }, { Distance:1.38, Yaw:2.05, Elevation:-.52 }],
  'crane-close': [3.65, { territory:7, view:'wildlife', species:'crane', motion:'Glide', camera:'side', light:'dawn' }],
  alpine: [4.3, { territory:15, camera:'trail', light:'dawn', offset:14 }],
  portrait: [5.4, { territory:15, view:'dog', motion:'Sit', camera:'portrait', vest:'master-vest', neckwear:'master-buckle', offset:12, light:'dawn' }, { Distance:1.27 }],
}
const browser = await chromium.launch({
  executablePath: process.env.RETRIEVER_CHROMIUM || undefined,
  args: ['--enable-unsafe-swiftshader','--use-angle=swiftshader'],
})
try {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor:1, serviceWorkers:'block' })
  if (process.env.PHOTOREAL_STUDY === '1') {
    await ctx.route('**/*', route => route.request().url().startsWith(new URL(url).origin+'/')
      ? route.continue() : route.abort())
  }
  const page = await ctx.newPage()
  page.on('pageerror', error => console.error(error.message))
  for (const [id,[seconds,params,camera]] of Object.entries(takes)) {
    if (selected.length && !selected.includes(id)) continue
    const folder = resolve(output,id)
    await mkdir(folder,{recursive:true})
    const query = new URLSearchParams({ studio:'1',frames:'1',seed:'7',quality,...params })
    await page.goto(url + '?' + query)
    await page.waitForFunction(() => typeof window.retrieverCinematicFrame === 'function', null, {timeout:60000})
    for (const [control,value] of Object.entries(camera ?? {})) {
      await page.getByLabel(control, { exact: true }).evaluate((input, amount) => {
        input.value = amount
        input.dispatchEvent(new Event('change'))
      }, value)
    }
    for (let index = 0; index < Math.round(seconds * fps); index++) {
      const capture = await page.evaluate(time => Promise.race([
        window.retrieverCinematicFrame(time),
        new Promise((_,reject) => setTimeout(() => reject(new Error('Terrain did not settle at ' + time)),120000))
      ]),index / fps)
      await writeFile(resolve(folder,String(index).padStart(4,'0')+'.jpg'),Buffer.from(capture.split(',')[1],'base64'))
      if (index % fps === 0) console.log(id,index,'of',Math.round(seconds * fps))
    }
    await writeFile(resolve(folder,'take.json'),JSON.stringify({ fps,seconds,viewport,quality,params,camera })+'\n')
  }
  await ctx.close()
} finally {
  await browser.close()
  await new Promise(done => server.close(done))
}
