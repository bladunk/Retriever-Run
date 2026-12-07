import { createServer } from 'node:http'
import { readFile, mkdir, unlink } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { chromium } from 'playwright'

const [build = 'dist', output = 'qa-output/cinematic'] = process.argv.slice(2)
const root = resolve(build)
const folder = resolve(output)
const size = { width: 576, height: 1024 }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.woff2': 'font/woff2' }
const server = createServer(async (req, res) => {
  const file = resolve(root, '.' + new URL(req.url, 'http://localhost').pathname)
  try {
    if (!file.startsWith(root + sep)) throw new Error('Outside build')
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(await readFile(file))
  } catch { res.writeHead(404).end() }
})
await new Promise(done => server.listen(0, '127.0.0.1', done))
await mkdir(folder, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.RETRIEVER_CHROMIUM || undefined,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
const regions = ['gulf', 'cypress', 'flyway', 'timber', 'ozark', 'farm', 'platte', 'sandhills', 'prairie', 'dakota',
  'manitoba', 'parklands', 'boreal', 'foothills', 'mountain']
const takes = [
  ...Array.from({ length: 5 }, (_, i) => ['lodge-' + (i + 1), { view: 'lodge', tier: i + 1 }, 0]),
  ...regions.map((name, index) => [name, { territory: index + 1, camera: index % 4 === 0 ? 'shore' : 'trail',
    light: index === 0 ? 'dawn' : 'route', offset: 14 }, index === 0 ? 3 : 1.45]),
  ['dog-side', { territory: 2, view: 'dog', motion: 'Run', camera: 'side', vest: 'marsh-vest', neckwear: 'brass-collar' }, 2],
  ['dog-face', { territory: 15, view: 'dog', motion: 'Sit', camera: 'portrait', light: 'dawn', vest: 'master-vest' }, 4.9],
  ['dog-gear', { territory: 6, view: 'dog', motion: 'Run', camera: 'tracking', light: 'dawn', vest: 'canvas-vest', neckwear: 'marsh-bandana' }, 2],
  ['cranes', { territory: 7, view: 'wildlife', species: 'crane', motion: 'Flock' }, 1.75],
  ['mallard', { territory: 1, view: 'wildlife', species: 'mallard', motion: 'Glide', light: 'dawn' }, 2.25],
  ['wood-duck', { territory: 4, view: 'wildlife', species: 'wood-duck', motion: 'Action' }, 1.5],
  ['eagle', { territory: 14, view: 'wildlife', species: 'eagle', motion: 'Glide' }, 1.5],
  ['deer', { territory: 13, view: 'wildlife', species: 'deer', motion: 'Action' }, 1.5],
  ['moose', { territory: 15, view: 'wildlife', species: 'moose', motion: 'Action' }, 1.5],
  ['pheasant', { territory: 6, view: 'wildlife', species: 'pheasant', motion: 'Action' }, 1.5],
  ['geese', { territory: 11, view: 'wildlife', species: 'canada-goose', motion: 'Glide' }, 1.5],
  ['aurora', { territory: 14, camera: 'grove', nature: 'aurora' }, 1.5],
]
try {
  for (const [name, settings, seconds] of takes) {
    if (process.env.CINEMATIC_TAKES && !process.env.CINEMATIC_TAKES.split(',').includes(name)) continue
    const lodgeTake = name.startsWith('lodge-')
    const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: lodgeTake ? 2 : 1,
      ...(!lodgeTake && { recordVideo: { dir: folder, size } }), serviceWorkers: 'block' })
    const page = await ctx.newPage()
    const parameters = new URLSearchParams({ studio: '1', seed: '7', quality: 'high', ...settings })
    await page.goto('http://127.0.0.1:' + server.address().port + '/index.html?' + parameters)
    if (lodgeTake) {
      const plate = page.locator('.sporting-plate-layout')
      await plate.waitFor({ timeout: 40000 })
      await plate.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
      // Keep the real display layers. Put them on a fixed capture plane so
      // responsive dialog layout and controls cannot intersect the image.
      await plate.evaluate(layer => {
        const dialog = document.querySelector('#lodge')
        const room = layer.closest('.sporting-cabin').cloneNode(false)
        dialog.replaceChildren(room)
        room.append(layer)
        dialog.style.cssText = 'inset:0 auto auto 0!important; margin:0!important; padding:0!important; '+
          'width:576px!important;height:384px!important;max-width:none;max-height:none;'+
          'border:0!important; transform:none!important;overflow:hidden!important'
        room.style.cssText = 'width:576px;height:384px;border:0;border-radius:0;position:relative'
        layer.style.cssText = 'position:relative;inset:auto;transform:none;width:100%;height:100%'
      })
      await plate.screenshot({ path: resolve(folder, name + '.jpg'), animations:'disabled', quality: 94, type: 'jpeg' })
      await ctx.close()
      console.log(name, 'earned display')
      continue
    }
    await page.locator('#art-studio > summary').click({ timeout: 30000 })
    await page.locator('#primary').waitFor({ state: 'attached' })
    await page.waitForTimeout(1500)
    await page.getByRole('button', { name: 'Play camera' }).click()
    await page.addStyleTag({ content: '#art-studio,.practice-status,#slow-frame-status,#perf,#art-studio-stats { display:none!important }' })
    await page.waitForTimeout(260)
    const recordedAt = Date.now()
    await page.screenshot({ path: resolve(folder, name + '.jpg'), quality: 92, type: 'jpeg' })
    await page.waitForTimeout(Math.max(40, seconds * 1000 - (Date.now() - recordedAt)))
    const video = page.video()
    await ctx.close()
    const file = resolve(folder, name + '.webm')
    await video.saveAs(file)
    await unlink(await video.path()).catch(() => {})
    console.log(name, seconds)
  }
} finally {
  await browser.close()
  await new Promise(done => server.close(done))
}
