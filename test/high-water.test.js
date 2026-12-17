import assert from 'node:assert/strict'
import test from 'node:test'
import { createPuddleSurface, preparePuddle } from '../src/puddle-art.js'
import { shallowRut } from '../src/trail-water.js'
import { traceContact } from '../src/collision.js'
import { laneWidth, newRun } from '../src/runner.js'

test('conforming channels reach the verge and reset without drift on pool reuse', () => {
  for (const type of ['puddle','stream']) {
    const surface = createPuddleSurface(undefined,type==='stream')
    const {position, marshDepth} = surface.geometry.attributes
    for (const lane of type==='stream' ? [0] : [-1,0,1,0]) {
      const e = {type,lane,distance:560}
      preparePuddle(surface,e)
      const copy = position.array.slice()
      preparePuddle(surface,{...e,distance:705})
      preparePuddle(surface,e)
      assert.deepEqual(position.array,copy)
      const xs = Array.from(copy.filter((_,i)=>i%3===0),x=>x+laneWidth*lane)
      const code = marshDepth.getX(0)
      if (type==='stream') assert.equal(code,5)
      else if (lane===0) assert.ok(code===3 || code===4)
      else assert.equal(code,lane===1?4:3)
      if (code!==4) assert.ok(Math.min(...xs)<-5)
      if (code!==3) assert.ok(Math.max(...xs)>5)
      assert.ok(copy.every(Number.isFinite))
    }
    surface.geometry.dispose()
  }
})

test('deep wash can be jumped or passed in either adjacent lane, full creek requires a jump', () => {
  for (const distance of [39,650,4860,13200]) for (const lane of [-1,0,1]) {
    const pose = {...newRun(),distance,lane,x:lane*laneWidth}
    for (const type of ['puddle','stream']) {
      const e = {type,lane:0,distance,wide:type==='stream',hazard:true}
      assert.equal(traceContact(pose,pose,e),type==='stream'||lane===0)
      const jump = {...pose,jump:.46}
      assert.equal(traceContact(jump,jump,e),false)
    }
  }
})

test('wet tracks trigger surface effects without a collision entity and skip dry dunes and alpine snow', () => {
  assert.equal(shallowRut(0,16,0),true)
  assert.equal(shallowRut(0,16,7),false)
  assert.equal(shallowRut(0,16,14),false)
  assert.equal(shallowRut(1,16,0),false)
})
