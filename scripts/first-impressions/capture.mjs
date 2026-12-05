import { createServer } from 'node:http'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { chromium } from 'playwright'

const [build, destination, ...selected] = process.argv.slice(2)
const root = resolve(build)
const output = resolve(destination)
const fps = Number(process.env.FILM_CAPTURE_FPS ?? 30)
const viewport = { width: 480, height: 854 }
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
const takes = {
  marsh: [4.4, { territory:1, camera:'shore', light:'dawn', offset:11 }],
  cypress: [4.2, { territory:2, view:'dog', motion:'Run', camera:'tracking', vest:'marsh-vest', neckwear:'brass-collar' }],
  cranes: [3, { territory:7, view:'wildlife', species:'crane', motion:'Flock', camera:'grove' }],
  woodduck: [2.6, { territory:4, view:'wildlife', species:'wood-duck', motion:'Action' }],
  aurora: [2.8, { territory:14, camera:'grove', nature:'aurora', offset:11 }],
  alpine: [3.8, { territory:15, camera:'trail', light:'overcast', offset:13 }],
  portrait: [4.8, { territory:15, view:'dog', motion:'Sit', camera:'portrait', vest:'master-vest', neckwear:'master-buckle' }],
}
const browser = await chromium.launch({
  executablePath: process.env.RETRIEVER_CHROMIUM || undefined,
  args: ['--enable-unsafe-swiftshader','--use-angle=swiftshader'],
})
try {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor:1, serviceWorkers:'block' })
  const page = await ctx.newPage()
  page.on('pageerror', error => console.error(error.message))
  for (const [id,[seconds,params]] of Object.entries(takes)) {
    if (selected.length && !selected.includes(id)) continue
    const folder = resolve(output,id)
    await mkdir(folder,{recursive:true})
    const query = new URLSearchParams({ studio:'1',frames:'1',seed:'7',quality:'balanced',...params })
    await page.goto(url + '?' + query)
    await page.waitForFunction(() => typeof window.retrieverCinematicFrame === 'function', null, {timeout:60000})
    for (let index = 0; index < Math.round(seconds * fps); index++) {
      const capture = await page.evaluate(time => Promise.race([
        window.retrieverCinematicFrame(time),
        new Promise((_,reject) => setTimeout(() => reject(new Error('Terrain did not settle at ' + time)),40000))
      ]),index / fps)
      await writeFile(resolve(folder,String(index).padStart(4,'0')+'.jpg'),Buffer.from(capture.split(',')[1],'base64'))
      if (index % fps === 0) console.log(id,index,'of',Math.round(seconds * fps))
    }
    await writeFile(resolve(folder,'take.json'),JSON.stringify({ fps,seconds,params })+'\n')
  }
  await ctx.close()
} finally {
  await browser.close()
  await new Promise(done => server.close(done))
}
