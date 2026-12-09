import assert from 'node:assert/strict'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { verifyGauntletReplay } from '../src/ranked-replay.js'
import { simulateMastery } from './mastery-survey.mjs'

const [action, folder] = process.argv.slice(2)
assert.ok(folder && ['capture', 'measure'].includes(action), 'Use capture or measure with a fixture directory')

if (action === 'capture') {
  await mkdir(folder, { recursive: true })
  const cases = [10, 30, 45, 58].map(targetMinutes => ({ targetMinutes, seed: 7 }))
  for (const { targetMinutes, seed } of cases) {
    const end = targetMinutes * 60
    const run = simulateMastery(seed, Math.min(3600, end + 1), { gauntlet: true, coastAt: end - 4 })
    assert.ok(run.contact && run.ticks <= 432000 && run.elapsed >= end - 5)
    await writeFile(join(folder, targetMinutes + '-' + seed + '.json'),
      JSON.stringify({ targetMinutes, seed, trace: run.trace, expected: run.metrics, peakEntities: run.peak }))
  }
  const exactFixtures = new URL('../test/fixtures/hosted-verifier/', import.meta.url)
  for (const file of await readdir(exactFixtures)) {
    const saved = await readFile(new URL(file, exactFixtures), 'utf8')
    const { seed, trace, expected } = JSON.parse(saved)
    assert.equal(trace.ticks, 432000)
    assert.deepEqual(verifyGauntletReplay(seed, trace), expected)
    await writeFile(join(folder, file), saved)
  }
} else {
  assert.ok(globalThis.gc, 'Use node --expose-gc to sample retained memory')
  const rows = []
  for (const file of (await readdir(folder)).filter(name => name.endsWith('.json')).sort()) {
    const { targetMinutes, seed, trace, expected, peakEntities } = JSON.parse(await readFile(join(folder, file), 'utf8'))
    const samples = []
    for (let pass = 0; pass < 3; pass++) {
      globalThis.gc()
      const beforeHeap = process.memoryUsage().heapUsed
      const start = performance.now()
      const cpu = process.cpuUsage()
      const actual = verifyGauntletReplay(seed, trace)
      const end = performance.now()
      const used = process.cpuUsage(cpu)
      const endHeap = process.memoryUsage().heapUsed
      globalThis.gc()
      assert.deepEqual(actual, expected)
      samples.push({ wallMs: Math.round(end - start), cpuMs: Math.round((used.user + used.system) / 1000),
        heapDeltaBytes: endHeap - beforeHeap, retainedDeltaBytes: process.memoryUsage().heapUsed - beforeHeap,
        processPeakRssKiB: process.resourceUsage().maxRSS })
    }
    rows.push({ targetMinutes, seed, seconds: expected.duration / 1000, ticks: trace.ticks,
      actions: trace.actions.length, bytes: Buffer.byteLength(JSON.stringify(trace)), peakEntities, samples })
  }
  console.log(JSON.stringify(rows, null, 2))
}
