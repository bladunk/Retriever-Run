// Run from the repository root. Use raw output directories, not a video frame rate.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const [baseRun, newRun, oldViews, newViews, out] = process.argv.slice(2)
assert.ok(out, 'Pass old and new take dirs, two comma-separated lists of High view dirs and the evidence root')
const read = (root, name) => JSON.parse(readFileSync(join(root, name), 'utf8'))
const write = (name, value) => writeFileSync(join(out,'bench',name), value.trimEnd()+'\n')
const json = (name, value) => write(name,JSON.stringify(value,null,2))
const peaks = (rows, keys) => Object.fromEntries(keys.map(k=>[k,Math.max(...rows.map(row=>row[k]))]))
const columns = ['draws','triangles','geometries','textures','programs','residentTiles','residentPacks']
const counters = x => Object.fromEntries(columns.map(k=>[k,x[k]]))
function views(folders) {
  const values = {}
  for (const directory of folders.split(',')) {
    const record = read(directory,'report.json')
    assert.equal(record.quality,'high')
    for (const scene of record.results) {
      assert.equal(scene.seed,7)
      assert.ok(!values[scene.label])
      values[scene.label] = counters(scene.perf)
    }
  }
  assert.equal(Object.keys(values).length,24)
  return values
}
const old = views(oldViews), latest = views(newViews)
const pairs = Object.keys(latest).map(location=>({location,before:old[location],after:latest[location]}))
const header = [
  '# Renderer counters',
  '',
  'Matched High WebKit camera locations, seed 7, 390 × 844, DPR 0.70. The numbers are renderer submissions and tracked objects in the sampled frames. They include transient props or wildlife present when the renderer settled. The [paired images](../README.md) and [full counters](high.json) belong together.',
  '',
  '| Location | Draws before → after | Triangles before → after | Geometries before → after | Textures before → after |',
  '|---|---:|---:|---:|---:|',
]
const arrow = keys => ({location,before,after}) => '| '+location+' | '+keys.map(k=>before[k]+' → '+after[k]).join(' | ')+' |'
header.push(...pairs.map(arrow(columns.slice(0,4))))
header.push(arrow(columns.slice(0,4))({location:'Peak of each column',before:peaks(Object.values(old),columns),after:peaks(Object.values(latest),columns)}))
json('high.json', pairs)

function take(root) {
  const run = read(root,'soak.json')
  const { finish, title, next } = read(root,'return.json')
  const details = run.renderedEnd
  assert.equal(run.seed,7)
  assert.equal(run.engine,'webkit')
  assert.equal(run.quality,'low')
  assert.equal(run.offline,true)
  assert.ok(run.elapsed>=635)
  assert.equal(details.activeHunt.ruleset,'migration-30-untamed-solo-1')
  assert.equal(finish.hunt.discarded,0)
  assert.ok(finish.hunt.peakGeometries<=130)
  assert.equal(title.mode,'title')
  assert.equal(next.mode,'running')
  assert.ok(next.hunt.peakGeometries<=130)
  assert.ok(run.samples.every(x=>x.tiles<=7 && x.packs<=3))
  const actors = details.wildlifeModels
  return {
    huntNumber:finish.hunt.id,
    seconds:run.elapsed,
    wallSeconds:Math.round(run.wallSeconds),
    inputs:run.executed,
    samples:run.samples.length,
    draws:peaks(run.samples,['draws']).draws,
    triangles:peaks(run.samples,['triangles']).triangles,
    ...peaks(run.samples,['tiles','packs']),
    ...finish.hunt,
    id:details.build.id,
    tailCPU:details.cpuMs,
    tailPresentation:details.presentationMs,
    finish:finish.geometries, title:title.geometries, next:next.geometries,
    nextPeak:next.hunt.peakGeometries,
    rigged:actors.rigEncounters, fallback:actors.fallbackEncounters, procedural:actors.proceduralEncounters,
    peakWildlifeLimit:actors.limit,
  }
}
const a=take(baseRun),b=take(newRun)
assert.equal(a.inputs,b.inputs)
assert.equal(a.seconds,b.seconds)
assert.equal(read(out,'candidate-manifest.json').app.id,b.id)
json('takes.json',{before:a,after:b})
const rows=[
  ['Simulated duration, seconds',s=>s.seconds.toFixed(3)],
  ['Wall time including capture, rounded seconds',s=>s.wallSeconds],
  ['Recorded actions executed',s=>s.inputs],
  ['Resource sample count',s=>s.samples],
  ['Max sampled draws / triangles',s=>s.draws+' / '+s.triangles],
  ['Max sampled tiles / packs',s=>s.tiles+' / '+s.packs],
  ['Per-hunt peak geometries / textures',s=>s.peakGeometries+' / '+s.peakTextures],
  ['Geometries at finish / title / next run',s=>[s.finish,s.title,s.next].join(' / ')],
  ['Peak geometry count on next short run',s=>s.nextPeak],
  ['Rigged / fallback / procedural encounters',s=>[s.rigged,s.fallback,s.procedural].join(' / ')],
  ['Discarded simulation samples',s=>s.discarded],
  ['Software fps / presentation samples',s=>s.averageFPS+' / '+s.presentation.samples],
  ['Mean / max presentation interval, ms',s=>s.presentation.averageMs+' / '+s.presentation.maxMs],
  ['Intervals over 20 / 33.3 / 50 / 100 ms',s=>['over20','over33_3','over50','over100'].map(k=>s.presentation[k]).join(' / ')],
  ['Mean / max CPU frame, ms',s=>s.cpu.averageMs+' / '+s.cpu.maxMs],
  ['Last 720 presentation median / p95 / p99, ms',s=>[s.tailPresentation.median,s.tailPresentation.p95,s.tailPresentation.p99].join(' / ')],
  ['Last 720 CPU median / p95 / p99, ms',s=>[s.tailCPU.median,s.tailCPU.p95,s.tailCPU.p99].join(' / ')],
]
header.push('','## Continuous guided Low takes','',
  'WebKit software WebGL, 320 × 568, seed 7, offline with guided keyboard events, accelerated ticks and JPEG readback. Test machines and concurrent CPU loads differ. Timing includes software graphics and instrumentation. Do not infer a regression percentage, iPhone throughput, native input latency or GPU duration. Counts of tracked objects are not VRAM bytes.',
  '',
  '| Measurement | Untamed '+a.id+' | Photoreal '+b.id+' |','|---|---:|---:|',...rows.map(([label,f])=>'| '+label+' | '+f(a)+' | '+f(b)+' |'),
  '','Resource peaks for draws, triangles, tiles and packs use roughly half-second samples. Geometry and texture peaks use hunt counters. Tail percentiles cover only the rolling window. The full-hunt maximum and all large intervals remain included.',
  '','[Summary data](takes.json) · [Previous take](../../untamed/bench/soak.json) · [New take](soak.json) · [Return and restart](return.json) · [Auto replay cycles](restart-cycles.json) · [High opening](high-opening.json)')
write('summary.md',header.join('\n'))
console.log(header.slice(-20).join('\n'))
