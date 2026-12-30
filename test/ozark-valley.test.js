import test from 'node:test'
import assert from 'node:assert/strict'
import { expeditionRegions } from '../src/expedition.js'
import { terrainElevation } from '../src/landforms.js'
import { forestModel, forestProfileAt } from '../src/forest-models.js'
import { limestone, bluffHeight } from '../src/ozark-valley.js'
import { segmentLength, trailHeight } from '../src/trail.js'

const first = expeditionRegions[4].marker
const last = expeditionRegions[5].marker

test('Ozark exposures alternate across open pools and leave the signed trail floor alone', () => {
  let previous = 0, banks = []
  for (let d=first;d<last;d++) {
    for (const x of [-3.08,-2.3,0,2.3,3.08])
      assert.equal(terrainElevation(d,x),trailHeight(d,x)-.008)
    for (const side of [-1,1]) {
      if (bluffHeight(d,side)<9) continue
      if (side!==previous) banks.push(side)
      previous=side
      assert.ok(terrainElevation(d,side*9)<-.55)
      assert.ok(terrainElevation(d,-side*8)>-.3)
    }
  }
  assert.deepEqual(banks,[-1,1,-1,1])
})

test('adjoining bluff tiles share positions, grain and shading at the join before the common trail warp', () => {
  for (const seed of [7,17,31]) {
    let end = []
    for (let i=Math.floor(first/segmentLength);i<=Math.ceil(last/segmentLength);i++) {
      const mesh = limestone(i,seed,()=>{})
      if (!mesh) {
        assert.equal(end.length,0)
        continue
      }
      const {position:p,uv,color,normal} = mesh.attributes
      // At most one exposed face per metre plus eighteen folded shrubs.
      assert.ok(mesh.index.count/3<=840+18*12)
      assert.ok(mesh.attributes.fieldLayer.array.filter(layer=>layer===7).length<=31*15*2)
      assert.ok(normal.array.every(Number.isFinite))
      const seam = offset => {
        const points=[]
        for (let n=0;n<p.count;n++) {
          const x=p.getX(n)
          assert.ok(Math.abs(x)>5)
          if (p.getZ(n)!==-offset || !bluffHeight(i*segmentLength+offset,Math.sign(x))) continue
          points.push([x,p.getY(n),uv.getX(n),uv.getY(n),color.getX(n),color.getY(n),color.getZ(n)])
        }
        return points
      }
      assert.deepEqual(seam(0),end)
      end=seam(segmentLength)
      mesh.dispose()
    }
    assert.equal(end.length,0)
  }
})

test('valley hardwoods use bounded shared forms with opaque stems and textured crown cores', () => {
  const species = new Set()
  for (let tile=80;tile<90;tile++) {
    for (const name of forestProfileAt('ozark',tile)) species.add(name)
  }
  assert.deepEqual([...species].sort(),['hickory','sugarMaple','sycamore','whiteOak'])
  for (const name of species) for (const form of [0,1]) {
    for (const [compact,slope,cap] of [[true,true,400],[true,false,900],[false,false,1500]]) {
      const mesh=forestModel(name,compact,form,slope)
      assert.equal(mesh,forestModel(name,compact,form,slope))
      assert.ok(mesh.index.count/3<=cap)
      assert.ok(mesh.attributes.normal.array.every(Number.isFinite))
      assert.ok(mesh.attributes.uv.array.some(x=>x<0))
      assert.ok(mesh.attributes.position.getY(0)<0)
    }
  }
})
