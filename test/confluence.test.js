import assert from 'node:assert/strict'
import test from 'node:test'
import { PlaneGeometry } from 'three'
import { buildTile } from '../src/terrain-geometry.js'
import { offsets } from '../src/terrain-grid.js'
import { segmentLength } from '../src/trail.js'
import { contactShadow } from '../src/contact-shadow.js'
import { waveSpectrum } from '../src/wave-stamp.js'
import { bankRoots, strips } from '../src/bank-field.js'
import { bankSurface, installBank } from '../src/bank-water.js'
import { pages } from '../src/sunlight.js'

test('strip reflections retain real stem positions, wrap in both directions and clear on tile reuse', () => {
  const stand = bankRoots(0, [-5,0,-1,8,0,0,0, -11,0,-2,14,0,0,0, 7,0,-3,9,0,0,0])
  assert.deepEqual([...stand.slice(0,8)], [-5,1,Math.fround(.55),8, 7,3,Math.fround(.55),9])
  const marshWater = { uniforms:Object.fromEntries(['waterSun','waterSky','waterFrost','waterClock','waterDetail','worldOrigin'].map(k=>[k,{value:0}])) }
  const bank = bankSurface(marshWater)
  for (const key of ['waterSun','waterSky','waterFrost','waterClock','waterDetail','worldOrigin']) {
    assert.equal(bank.uniforms[key],marshWater.uniforms[key])
  }
  assert.equal(marshWater.uniforms.bankRoots,undefined)
  const data = bank.uniforms.bankRoots.value
  assert.equal(data.length,pages*strips*8)
  installBank(-1,stand)
  assert.deepEqual(data.slice(-stand.length),stand)
  installBank(pages-1,bankRoots(pages-1,[]))
  assert.ok(!data.some(Boolean))
  assert.deepEqual(waveSpectrum(),bank.uniforms.waves.value.image.data)
  assert.equal(contactShadow('rock').material.map,bank.uniforms.waves.value)
  assert.equal(contactShadow().material.map,bank.uniforms.waves.value)
  const rgba=waveSpectrum()
  assert.ok(rgba[(32*64+32)*4+3]>200)
  assert.equal(rgba[3],0)
  bank.dispose()
})

test('bank grid retains every potentially wet face and the worker packs normalized bed colours', () => {
  const template = new PlaneGeometry(156,segmentLength,offsets.length-1,segmentLength)
  let mixed=0, removed=0
  for (const index of [0,15,67,113,395]) {
    const {water,ground} = buildTile(index,17)
    assert.ok(water)
    const {marshDepth,bankSoil,uv} = water.buffers
    assert.ok(bankSoil.normalized && bankSoil.values instanceof Uint8Array)
    assert.ok(uv.values.every(Number.isFinite))
    const depth = marshDepth.values
    const expected=[]
    for (let i=0; i<template.index.count; i+=3) {
      const triangle=template.index.array.subarray(i,i+3)
      const wet=triangle.filter(n=>depth[n]>0).length
      if (wet) expected.push(...triangle)
      if (!wet) removed++
      else if (wet<3) mixed++
    }
    assert.deepEqual([...water.index],expected)
    for (let i=0; i<depth.length; i++) {
      const col=i%offsets.length
      const row=segmentLength-Math.floor(i/offsets.length)
      const j=(row*2*offsets.length+col)*3
      assert.ok(Math.abs(depth[i]-Math.min(.98,-.55-ground.buffers.position.values[j+1]))<.00001)
    }
  }
  assert.ok(removed && mixed)
  template.dispose()
})

test('adjacent streamed tiles agree on flow, waterline, stand density and sediment at the seam', () => {
  for (const i of [0,17,76,105,360]) {
    const a=buildTile(i,7).water.buffers, b=buildTile(i+1,7).water.buffers
    for (const key of ['marshDepth','marshCanopy','bankSoil','uv']) {
      const n=offsets.length*a[key].itemSize
      assert.deepEqual(a[key].values.slice(0,n),b[key].values.slice(-n),key)
    }
  }
})
