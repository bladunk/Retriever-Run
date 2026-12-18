import test from 'node:test'
import assert from 'node:assert/strict'
import { headingAt, courseSlope, sampleCourseBasis, placeOnTrail, placeInView } from '../src/trail.js'
import { cameraLayout, newCameraState, updateFollow } from '../src/camera.js'

test('the centred runner stays on axis through bends in both camera modes', () => {
  for (const comfort of [true,false]) {
    const rig = newCameraState()
    const layout = cameraLayout(390/844)
    for (let d=0; d<16000; d+=.5) {
      updateFollow(rig,layout,d,0,1/60,comfort)
      assert.ok(Math.abs(rig.x*Math.cos(rig.heading) - rig.z*Math.sin(rig.heading)) < 1e-10)
      assert.ok(Math.abs(rig.heading-headingAt(d)) < .01)
    }
  }
})

test('near hazards retain signed contact poses under a single rigid rotation', () => {
  for (let d=20; d<16000; d+=39) {
    const basis = sampleCourseBasis({},d)
    const rotation = headingAt(d) + Math.atan(courseSlope(d))
    for (const lateral of [-2.3,0,2.3]) for (const delta of [-3,-1,0,1,3]) {
      const historic = {}, view = {}
      const a = placeOnTrail(historic,d+delta,lateral,d,sampleCourseBasis({},d+delta),basis)
      const b = placeInView(view,d+delta,lateral,d)
      assert.ok(Math.abs(b-a-rotation)<1e-10)
      assert.ok(Math.abs(view.x-historic.x*Math.cos(rotation)-historic.z*Math.sin(rotation))<1e-10)
      assert.ok(Math.abs(view.z-historic.z*Math.cos(rotation)+historic.x*Math.sin(rotation))<1e-10)
    }
  }
})
