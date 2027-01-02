import { displayedPlayer } from '../src/contact-pose.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { hazardFrame, playerFrame, traceContact } from '../src/collision.js'
import { centerAt, headingAt, laneWidth, sampleCourseBasis } from '../src/trail.js'
import { obstacles } from '../src/obstacles.js'
import { createWildcardCourse } from '../src/wildcard-course.js'
import { buildTile } from '../src/terrain-geometry.js'
import { tileFloor } from '../src/terrain-grid.js'
import { newRun } from '../src/runner.js'

const close = (a,b) => assert.ok(Math.abs(a-b) < 1e-9, `${a} != ${b}`)

test('stationary hazards and both ends of their footprint stay on one cross section when the origin moves', () => {
  const pose = {}
  for (const type of Object.keys(obstacles)) {
    if (obstacles[type].moving) continue
    for (const d of [30, 89.99, 90.01, 2502.2, 10285.5, 48720.25]) for (const lane of [-1,0,1]) {
      const entity = {type, distance:d, lane, hazard:true}
      const heading = headingAt(d)
      const initial = hazardFrame({},entity,d-80,d-80)
      for (const gap of [79,15,11.001,11,10.999,7,6.3,3.001,3,2.999,.1,0,-.1,-3,-7.99,5]) {
        const origin = d-gap
        hazardFrame(pose,entity,origin,origin)
        close(pose.y,initial.y)
        close(pose.angle,heading)
        for (const edge of [-1,0,1]) {
          const x = laneWidth*lane+edge
          close(pose.x+centerAt(origin)+edge*Math.cos(pose.angle), centerAt(d)+x*Math.cos(heading))
          close(pose.z-origin-edge*Math.sin(pose.angle), -d-x*Math.sin(heading))
        }
      }
    }
  }
})

test('Ozark seed 17 stays seated on the generated tile through the former blend', () => {
  const next = createWildcardCourse(17)
  let row = next()
  while (row.time < 125) row = next()
  const log = row.entities.find(e => e.type === 'fallen' && e.lane === 1)
  assert.ok(log)
  const index = Math.floor(log.distance/30)
  const {ground} = buildTile(index,17)
  const floor = tileFloor(index*30,ground.buffers.position.values)
  const height = floor(log.distance,laneWidth)
  const start = hazardFrame({},log,log.distance-14,log.distance-14)
  assert.ok(Math.abs(start.y-height-.008)<.001)
  for (const hz of [30,60,120]) {
    for (let i=0;i<=hz;i++) {
      const d = log.distance-15+20*i/hz
      const p = hazardFrame({},log,d,d)
      close(p.x+centerAt(d),start.x+centerAt(log.distance-14))
      close(p.z-d,start.z-(log.distance-14))
      close(p.y,start.y)
    }
  }
})

test('the displayed lane centre and signed hit or pass coincide at each station', () => {
  for (const distance of [30,90.01,2502.2,10285.5,48720.25]) for (const lane of [-1,0,1]) {
    const item = {type:'log', hazard:true, distance, lane}
    const dog = {...newRun(), distance, x:lane*laneWidth, lane}
    const basis = sampleCourseBasis({},distance)
    for (const b of [undefined,basis]) {
      const p = playerFrame({},dog,distance,b,b)
      const h = hazardFrame({},item,distance,distance,b,b)
      for (const k of ['x','y','z','angle']) close(p[k],h[k])
    }
    assert.ok(traceContact(dog,dog,item))
    const side = lane===0 ? 1 : 0
    const clear = {...dog,lane:side,x:side*laneWidth}
    assert.equal(traceContact(clear,clear,item),false)
  }
})

test('planting a row does not move contact boundaries relative to a changing lane', () => {
  const pose = {}, signed = {}, fixed = {}, local = {}
  for (const distance of [30,89.99,2502.2,10285.5,48720.25]) for (const lane of [-1,0,1]) {
    const item = {type:'fallen', lane, distance, hazard:true}
    const station = sampleCourseBasis({},distance)
    for (const gap of [-3,-1.52,-.01,0,.01,1.26,3]) {
      const d = distance-gap
      const run = {...newRun(),distance:d,lane,x:lane*1.62,jump:.14}
      const here = sampleCourseBasis({},d)
      playerFrame(signed,run,d,here,here)
      hazardFrame(local,item,d,d,station,here)
      hazardFrame(fixed,item,d,d)
      displayedPlayer(pose,run,[item])
      const yaw = fixed.angle-local.angle
      const x = signed.x-local.x, z = signed.z-local.z
      close(pose.x-fixed.x,x*Math.cos(yaw)+z*Math.sin(yaw))
      close(pose.z-fixed.z,z*Math.cos(yaw)-x*Math.sin(yaw))
      close(pose.angle-fixed.angle,signed.angle-local.angle)
      close(pose.y-fixed.y,signed.y-local.y)
    }
  }
})

test('animated or collected objects and successive washout slices cannot pull the runner', () => {
  const dog = {...newRun(),distance:92.2,x:-1.1,lane:-1,slide:.2}
  const cases = [{type:'goose',hazard:true},{type:'washout',hazard:true},{type:'treat',hazard:false}]
  const original = playerFrame({},dog,dog.distance)
  assert.deepEqual(displayedPlayer({},dog,cases.map(e=>({...e,distance:93}))),original)
  for (const gap of [-8,-6,6,8]) {
    assert.deepEqual(displayedPlayer({},dog,[{type:'rock',hazard:true,distance:dog.distance+gap}]),original)
  }
})
