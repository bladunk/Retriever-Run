import test from 'node:test'
import assert from 'node:assert/strict'
import { expeditionRegions, migrationDuration } from '../src/expedition.js'
import { distanceAtTime, masteryDirector } from '../src/difficulty.js'
import { lakeOpening, escarpment } from '../src/northern-relief.js'
import { thrustBeds } from '../src/northern-banks.js'
import { terrainElevation } from '../src/landforms.js'
import { trailHeight, segmentLength } from '../src/trail.js'
import { forestModel, forestProfileAt } from '../src/forest-models.js'
import { buildTile, treeCount } from '../src/terrain-geometry.js'

const endless = distanceAtTime(migrationDuration,masteryDirector)

test('the three large lakes reach across the outer shelf without changing the running surface',()=>{
  for (const [index,offset] of [[10,398],[12,427],[14,327]]) {
    const {marker,kind} = expeditionRegions[index]
    const d = marker+offset
    assert.equal(lakeOpening(kind,d,1),1)
    for (const x of [6,8,10,15,23,35]) assert.ok(terrainElevation(d,x)<-.55)
    assert.ok(terrainElevation(d,62)>-.55)
  }
  for (let d=expeditionRegions[10].fadeFrom;d<endless+5200;d+=2) {
    for (const x of [-3.08,-2.3,0,2.3,3.08]) assert.equal(terrainElevation(d,x),trailHeight(d,x)-.008)
  }
})

test('thrust beds share rock positions, texture and colors at joins and stay outside the lanes',()=>{
  let last=[]
  for (let i=Math.floor(expeditionRegions[13].marker/segmentLength); i<450; i++) {
    const g=thrustBeds(i,17,()=>{})
    if (!g) {
      assert.equal(last.length,0)
      continue
    }
    assert.ok(g.index.count/3<=780)
    const {position:p,uv,color,normal}=g.attributes
    assert.ok(normal.array.every(Number.isFinite))
    const seam=z=>{
      const points=[]
      for(let j=0;j<p.count;j++) {
        const x=p.getX(j)
        assert.ok(Math.abs(x)>6)
        if (p.getZ(j)!==-z || !escarpment(i*segmentLength+z,Math.sign(x))) continue
        points.push([x,p.getY(j),uv.getX(j),uv.getY(j),color.getX(j),color.getY(j),color.getZ(j)])
      }
      return points
    }
    assert.deepEqual(seam(0),last)
    last=seam(segmentLength)
    g.dispose()
  }
})

test('alpine water and relief break the nine climate repeat and meet at interval boundaries',()=>{
  const a=endless+228
  assert.notEqual(lakeOpening('alpine',a,1),lakeOpening('alpine',a+5130,1))
  assert.notEqual(escarpment(endless+870,1),escarpment(endless+870+5130,1))
  for (let i=0;i<12;i++) for (const d of [endless+1370*i-300,endless+1810*i]) {
    for (const x of [-35,-8,8,35]) assert.ok(Math.abs(terrainElevation(d-.001,x)-terrainElevation(d+.001,x))<.03)
  }
})

test('outer stands are bounded and the seed fixes planting and bank detail',()=>{
  for (const {marker,key} of expeditionRegions.slice(10)) {
    const i=Math.floor((marker+376)/segmentLength)
    const a=buildTile(i,7), b=buildTile(i,7)
    assert.ok(a.trees.length<=treeCount*7)
    assert.deepEqual(a.trees,b.trees)
    assert.deepEqual(a.detail.buffers.position.values,b.detail.buffers.position.values)
    if (key==='manitoba') continue
    for (let j=0;j<8;j++) {
      const kind=forestProfileAt(key,i+j)[1]
      const mesh=forestModel(kind,true,j%2,true)
      assert.ok(mesh.index.count/3<500)
      assert.ok(mesh.attributes.position.array.every(Number.isFinite))
    }
  }
})
