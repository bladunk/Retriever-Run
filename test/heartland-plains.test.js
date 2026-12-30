import test from 'node:test'
import assert from 'node:assert/strict'
import { cornModel } from '../src/corn.js'
import { cropRows, planting } from '../src/heartland/fields.js'
import { buildTile } from '../src/terrain-geometry.js'
import { centerAt, segmentLength, trailHeight } from '../src/trail.js'
import { offsets } from '../src/terrain-grid.js'
import { terrainElevation } from '../src/landforms.js'
import { expeditionRegions } from '../src/expedition.js'

test('Heartland packets retain the lane floor and match across blended banks', () => {
  for (const region of expeditionRegions.slice(5,11)) {
    const index=Math.floor(region.marker/segmentLength)
    const {ground:a}=buildTile(index,17)
    const {ground:b}=buildTile(index+1,17)
    for (const name of ['color','normal']) {
      const size=offsets.length*a.buffers[name].itemSize
      assert.deepEqual(a.buffers[name].values.slice(-size),b.buffers[name].values.slice(0,size))
    }
    for (const lane of [-2.3,0,2.3]) for (let d=region.marker;d<region.marker+720;d+=8)
      assert.equal(terrainElevation(d,lane),trailHeight(d,lane)-.008)
  }
})

test('corn stays in its two existing instance buffers and uses cheaper leaves at range', () => {
  const near=cornModel(), far=cornModel(false,true)
  assert.ok(near.index.count<=36*3)
  assert.ok(far.index.count<=13*3)
  const fields=new Set()
  for (const seed of [7,17,31]) for (let i=104;i<130;i++) {
    const plan=planting(i,seed,'farm')
    fields.add(plan.side+':'+plan.harvested)
    const {crops}=cropRows('farm',i,seed,()=>.3,null)
    assert.ok(crops.length<=112*6)
    for (let j=0;j<crops.length;j+=6) {
      const x=crops[j]+centerAt(i*segmentLength)-centerAt(i*segmentLength-crops[j+2])
      assert.ok(Math.abs(x)>6)
    }
  }
  assert.equal(fields.size,4)
})

test('decorative flight and windmill coordinates remain separate from keyed discoveries', () => {
  for (const i of [142,158,187,220]) {
    const packet=buildTile(i,7)
    assert.deepEqual(packet,buildTile(i,7))
    const uv=packet.solid.buffers.uv.values
    if (i===158) {
      assert.equal(packet.landmark.role,'windmill')
      assert.equal(uv.filter((v,j)=>j%2 && v < -36).length,64)
    }
    if (i===142) assert.ok(uv.some((v,j)=>j%2 && v < -28 && v > -36))
    for (const part of [packet.detail,packet.solid]) {
      assert.ok(part.buffers.position.values.every(Number.isFinite))
      assert.ok(part.index.every(v=>v<part.buffers.position.values.length/3))
    }
  }
})
