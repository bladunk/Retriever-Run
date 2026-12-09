import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { gauntletVerificationStep, maxMasteryTicks, validGauntletTrace, verifyGauntletReplay, verifyGauntletSegment } from '../src/ranked-replay.js'

test('Gauntlet preserves every canonical metric at the exact 60-minute ranked ceiling', async () => {
  for (const id of [4, 14, 20]) {
    const { seed, trace, expected } = JSON.parse(await readFile(
      new URL('./fixtures/hosted-verifier/60-' + id + '.json', import.meta.url), 'utf8',
    ))
    assert.equal(seed, id)
    assert.equal(trace.ticks, maxMasteryTicks)
    assert.equal(validGauntletTrace(trace), true)
    assert.deepEqual(verifyGauntletReplay(seed, trace), expected)
    let result = verifyGauntletSegment(seed, trace)
    for (let index = 1; index < 6; index++) {
      assert.equal(result.checkpoint.tick, index * gauntletVerificationStep)
      const stored = JSON.stringify(result.checkpoint)
      assert.ok(Buffer.byteLength(stored) <= 65536)
      result = verifyGauntletSegment(seed, trace, JSON.parse(stored))
    }
    assert.deepEqual(result, expected)
    assert.equal(verifyGauntletReplay(seed, { ...trace, ticks: maxMasteryTicks + 1 }), null)
  }
})
