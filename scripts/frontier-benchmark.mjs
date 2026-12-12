// Rebuild per-run tables from the paired restart-cycle logs.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve('docs/production/evidence/wild-frontier/bench')
const table = [
  '# Restart and startup samples', '',
  'Each pair ran the same seed, preset, input trace and 320 × 568 viewport in Linux WebKit with software GL at 0.32 device scale. The player starts offline after setup. Each file starts in a new browser with cold application resources. Subsequent runs use Play Again in the same document. This does not flush OS caches. The simulation advances 15 ticks per callback for the short route and 29 for the medium route. There is no recording readback in these measurements. The shared host ran other work during testing. These numbers cannot resolve native frame pacing or a causal speed difference.', '',
  'Ready is elapsed time since navigation. Submit and next are measured from the restart trace. Next means the first presentation interval, not a physical display timestamp. All time values are milliseconds. FPS, mean CPU, peaks and drops come from the game’s per-hunt probe. The distribution and threshold columns use consecutive browser animation timestamps from the harness, up to the first 180 callbacks per run. This source includes the first and last transitions differently than the internal probe. The JSON includes both. Each group starts with a linked log.', '',
  '| Preset and build | Hunt | Ready | Submit | Next | FPS | n | p50 | p95 | p99 | Max | >20 | >33.3 | >50 | >100 | CPU | Geom | Tex | Dropped |',
  '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
]
for (const quality of ['low','balanced','high','auto','medium']) {
  for (const build of ['base','final']) {
    const name = quality+'-wf-'+build+'.json'
    if (!existsSync(resolve(root,name))) throw new Error('Missing run '+name)
    const log = JSON.parse(readFileSync(resolve(root,name)))
    for (const [i,s] of log.samples.entries()) {
      const intervals = s.samples.slice(1).map(({timestamp},j)=> timestamp-s.samples[j].timestamp).sort((a,b)=>a-b)
      const q = p => Math.round(intervals[Math.ceil(p*intervals.length)-1])
      const counts = [20,33.3,50,100].map(ms=>intervals.filter(dt=>dt>ms).length)
      const label = quality==='medium' ? 'low medium hunt' : quality
      table.push('| '+[i ? '' : '['+label+' '+build+']('+name+')', i+1, i ? '' : s.startup.readyMs,
        s.restartTrace.firstFrameSubmittedMs, s.restartTrace.firstPresentationIntervalMs, s.hunt.averageFPS,
        intervals.length, q(.5), q(.95), q(.99), q(1), ...counts, s.hunt.cpu.averageMs,
        s.hunt.peakGeometries, s.hunt.peakTextures,s.hunt.discarded].join(' | ')+' |')
    }
  }
}
writeFileSync(resolve(root,'README.md'),table.join('\n')+'\n')
