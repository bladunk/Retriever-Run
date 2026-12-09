import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { maxMasteryTicks, validGauntletTrace, verifyGauntletReplay } from '../src/ranked-replay.js'

test('Gauntlet preserves every canonical metric at the exact 60-minute ranked ceiling', async () => {
  for (const id of [4, 14, 20]) {
    const { seed, trace, expected } = JSON.parse(await readFile(
      new URL('./fixtures/hosted-verifier/60-' + id + '.json', import.meta.url), 'utf8',
    ))
    assert.equal(seed, id)
    assert.equal(trace.ticks, maxMasteryTicks)
    assert.equal(validGauntletTrace(trace), true)
    assert.deepEqual(verifyGauntletReplay(seed, trace), expected)
    assert.equal(verifyGauntletReplay(seed, { ...trace, ticks: maxMasteryTicks + 1 }), null)
  }
})
