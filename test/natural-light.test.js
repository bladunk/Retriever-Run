import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { contactShadow, projectDog } from '../src/contact-shadow.js'
import { centerAt, segmentLength } from '../src/trail.js'
import { createAtmosphere } from '../src/atmosphere.js'
import { expeditionRegions } from '../src/expedition.js'
import { pages, stride, period, projectTrees, receiveTrees, coatCover, wrap } from '../src/sunlight.js'

test('a stand casts into its previous tile, including at atlas wrap, independently of integration order', () => {
  const seedAt = () => 17
  const n = pages
  const x = centerAt(period)
  const stand = [0,0,-.03,12,0,0,0]
  const mask = projectTrees(n,stand,false)
  assert.deepEqual(mask,projectTrees(n,stand,false))
  assert.ok(mask.subarray(0,stride).some(Boolean))
  function assemble(order) {
    const atlas = new Uint8Array(stride*pages)
    const slots = Array.from({length:pages},(_,i)=>({wanted:i+n-1}))
    const slot = i => slots[wrap(i-n+1,pages)]
    for (const index of order) {
      Object.assign(slot(index), { index, seed:17, sunMask:index === n ? mask : projectTrees(index,[],false) })
      receiveTrees(atlas,index,slot,seedAt)
    }
    return {atlas,slot}
  }
  const {atlas,slot} = assemble([n-1,n,n+1])
  assert.deepEqual(atlas,assemble([n+1,n,n-1]).atlas)
  const edge = coatCover(atlas,x,period)
  assert.ok(edge > .3 && edge <= 1)
  assert.ok(Math.abs(edge-coatCover(atlas,x,-.001)) < .003)
  assert.equal(coatCover(atlas,x,period+segmentLength),0)
  slot(n).seed = 16
  receiveTrees(atlas,n,slot,seedAt)
  assert.equal(atlas.some(Boolean),false)
  // An incoming page must not overwrite a still-visible page with the
  // same remainder. Simulate the oldest slot waiting for replacement.
  atlas[stride] = 109
  slot(n+1).wanted -= pages
  receiveTrees(atlas,n,slot,seedAt)
  assert.equal(atlas[stride],109)
})

test('the cast follows the sun in world space when turning, separates in air and relinquishes the portrait', () => {
  const shadow = contactShadow()
  shadow.rotation.order='YXZ'
  const {dogCast,gait} = shadow.material.userData.shadow
  const pose = { x:0,z:0,height:0,ground:.22,heading:0,stride:0,sliding:0,landing:0,
    direct:1,cover:0,sun:new T.Vector3(-.6,.1,-.8) }
  projectDog(shadow,pose)
  const onGround = dogCast.clone()
  projectDog(shadow,{...pose,heading:.6})
  const local = new T.Vector3(dogCast.x,0,dogCast.y).applyAxisAngle(new T.Vector3(0,1,0),.6)
  assert.ok(local.distanceTo(new T.Vector3(onGround.x,0,onGround.y)) < 1e-9)
  projectDog(shadow,{...pose,height:1,airborne:true,cover:.8})
  assert.equal(shadow.position.y,pose.ground+.045)
  assert.ok(dogCast.x > onGround.x && dogCast.y > onGround.y && dogCast.w < onGround.w)
  assert.equal(shadow.geometry,contactShadow('rock').geometry)
  projectDog(shadow,{...pose,kennel:true})
  assert.equal(gait.z,0)
})

test('regional light stays bounded across weather and quality levels and continuous at chapter boundaries', () => {
  const scene = new T.Scene()
  const air = createAtmosphere(scene)
  for (const {seconds,marker} of expeditionRegions) {
    for (const weather of ['route','dawn','overcast','rain','mist','snow']) {
      const values = []
      for (const budget of [.34,.7,1]) {
        const sky=air.update(seconds+13,0,budget,marker,weather)
        assert.ok(sky.direct>=0 && sky.direct<=1 && sky.mist>=0 && sky.mist<=.23)
        assert.ok(scene.fog.density>=.005 && scene.fog.density<=.0134)
        assert.ok(Math.abs(sky.sun.length()-1)<1e-8)
        values.push([sky.warmth,sky.mist,sky.direct,scene.fog.density])
      }
      assert.deepEqual(values[0],values[1])
      assert.deepEqual(values[1],values[2])
    }
    if (!seconds) continue
    for (const time of [seconds-3.5,seconds,seconds+3.5]) {
      const a=air.update(time-.0001,0,1,marker,'dawn')
      const prior=[a.direct,a.mist,a.warmth,...a.sun]
      const b=air.update(time+.0001,0,1,marker,'dawn')
      const next=[b.direct,b.mist,b.warmth,...b.sun]
      assert.ok(prior.every((v,i)=>Math.abs(v-next[i])<.001))
    }
  }
})
