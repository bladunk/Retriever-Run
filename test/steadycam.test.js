import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera } from 'three'
import { cameraLayout, newCameraState, updateFollow } from '../src/camera.js'
import { createCameraMotion } from '../src/camera-motion.js'
import { distanceAtTime, challengeDirector } from '../src/difficulty.js'

test('bend anticipation follows distance across refresh rates and lane shifts', () => {
  for (const comfort of [true,false]) for (const aspect of [390/844,844/390]) {
    const layout = cameraLayout(aspect)
    const a = newCameraState(), b = newCameraState()
    let lastRate
    for (let i=0;i<=450*60;i++) {
      const d = distanceAtTime(i/60,challengeDirector)
      const h = a.heading
      updateFollow(a,layout,d,0,1/60,comfort)
      if (i%2===0) {
        updateFollow(b,layout,d,2.3*Math.sin(i/30),1/30,comfort)
        assert.ok(Math.abs(a.heading-b.heading)<1e-9)
      }
      if (i) {
        const rate = (a.heading-h)*60
        assert.ok(Math.abs(rate)<(comfort ? .31 : .47))
        if (i>1) assert.ok(Math.abs(rate-lastRate)*60 < .25)
        lastRate = rate
      }
    }
  }
})

test('owner trace bounds history, handles pauses and reports off-screen targets', () => {
  const trace = createCameraMotion()
  const camera = new PerspectiveCamera(64,.46,.1,190)
  const rig = newCameraState()
  const items = [{type:'log',distance:70,lane:20,hazard:true}]
  for (let i=0;i<100;i++) {
    updateFollow(rig,cameraLayout(.46),55,0,.125,true)
    camera.position.set(rig.x,rig.y,rig.z)
    camera.lookAt(rig.tx,rig.ty,rig.tz)
    camera.updateMatrixWorld()
    trace.sample(i*125,i/8,55,rig,camera,items,true)
  }
  assert.equal(trace.read().recent.length,60)
  assert.ok(trace.read().outsideFrame>0)
  trace.sample(17000,13,55,rig,camera,items,true)
  assert.equal(trace.read().gaps,1)
  assert.equal(trace.read().recent.at(-1).yawDegS,undefined)
  trace.reset()
  assert.equal(trace.read().frames,0)
})
