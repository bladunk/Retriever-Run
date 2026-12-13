import test from 'node:test'
import assert from 'node:assert/strict'
import { terrainElevation } from '../src/landforms.js'
import { trailHeight, segmentLength, centerAt } from '../src/trail.js'
import { expeditionRegions } from '../src/expedition.js'
import { buildTile, treeCount } from '../src/terrain-geometry.js'
import { forestProfileAt, forestModel } from '../src/forest-models.js'
import { riverMargin } from '../src/river-margin.js'
import { encounterPose } from '../src/wildlife-motion.js'
import { fieldSpecies } from '../src/wildlife-catalog.js'

test('alluvial banks alternate dry hardwood shelves with a wet channel off both playable shoulders', () => {
  const ozark = expeditionRegions.find(r=>r.key==='ozark')
  let shelves=0, channels=0
  for (let i=0;i<480;i++) {
    const d=ozark.marker+110+i
    for (const side of [-1,1]) {
      for (const x of [0,1.85,3.08]) assert.equal(terrainElevation(d,side*x),trailHeight(d,side*x)-.008)
      if (terrainElevation(d,side*7.6) > -.1) shelves++
      if (terrainElevation(d,side*11.5) < -.55) channels++
    }
  }
  assert.ok(shelves>230 && shelves<800)
  assert.ok(channels>420)
})

test('Ozark stands use varied 3D crowns and fit the fixed instance capacity across bends', () => {
  const first=Math.ceil(expeditionRegions.find(r=>r.key==='ozark').marker/segmentLength)
  const species=new Set()
  let near=0
  for(let index=first+2;index<first+17;index++) {
    const tile=buildTile(index,7)
    assert.equal(tile.territory,'ozark')
    assert.ok(tile.trees.length<=treeCount*7)
    for (let i=0;i<tile.trees.length;i+=7) {
      const d=index*segmentLength
      if (Math.abs(tile.trees[i]+centerAt(d)-centerAt(d-tile.trees[i+2]))<11) near++
    }
    const variants=forestProfileAt(tile.territory,index)
    assert.notEqual(variants[0],variants[1])
    const outer=forestModel(variants[1],true,index%2,true)
    assert.ok(outer.index.count/3<460)
    assert.ok(outer.attributes.uv.array.some(n=>n<0))
    for (const kind of variants) {
      species.add(kind)
      for(const compact of [true,false]) {
        const geometry=forestModel(kind,compact,index%2)
        geometry.computeBoundingBox()
        const {min,max}=geometry.boundingBox
        assert.ok(max.z-min.z>.17 && max.x-min.x>.17 && max.y-min.y>.65)
        assert.ok(geometry.index.count/3<=1500)
      }
    }
  }
  assert.ok(near>=15)
  assert.ok(species.size>=3)
})

test('leaf volume sides span real atlas area instead of stretching a narrow edge down the crown', () => {
  for (const kind of ['oak','maple','willow','blackSpruce']) {
    for (const [compact,slope] of [[false,false],[true,false],[true,true]]) {
      const tree=forestModel(kind,compact,1,slope)
      const {uv}=tree.attributes
      let faces=0
      for (let i=0;i<tree.index.count;i+=3) {
        const [a,b,c]=tree.index.array.subarray(i,i+3)
        if (uv.getX(a)>=0) continue
        const du=j=>uv.getX(j)-uv.getX(a)
        const dv=j=>uv.getY(j)-uv.getY(a)
        const area=Math.abs(du(b)*dv(c)-du(c)*dv(b))*.5
        assert.ok(area>.003,kind+' crown sampling area '+area)
        faces++
      }
      assert.ok(faces>0)
    }
  }
})

test('distant vegetation stays behind the near bank and each batch is bounded',()=>{
  for (const {marker,key} of expeditionRegions) {
    const index=Math.floor(marker/30)+3
    const geo=riverMargin(index,7,key,terrainElevation,null,null,true)
    if (!geo) continue
    const p=geo.attributes.position
    assert.ok(p.count<=6*2*2*4)
    for(let i=0;i<p.count;i+=4) {
      const d=index*segmentLength
      const at=d-(p.getZ(i)+p.getZ(i+1))*.5
      const lateral=(p.getX(i)+p.getX(i+1))*.5+centerAt(d)-centerAt(at)
      assert.ok(Math.abs(lateral)>(key==='ozark'?28:19),key)
    }
    geo.dispose()
  }
})

test('broad and short wings articulate without changing observation coordinates between samples of a pose',()=>{
  for(const id of ['mallard','canada-goose','crane']) {
    const bird=fieldSpecies[id]
    assert.ok(bird,id)
    const event={distance:330,lateral:9,height:8,seed:113,migration:true,kind:'crossing'}
    const tips=[]
    for(let frame=0;frame<120;frame++) {
      const read=()=>encounterPose(event,bird,51-frame*.17,14+frame/60,1,{})
      const pose=read()
      assert.deepEqual(read(),pose)
      assert.ok(Number.isFinite(pose.pitch)&&Math.abs(pose.tip)<.82)
      tips.push(pose.tip)
    }
    assert.ok(Math.max(...tips)-Math.min(...tips)>.1,id)
  }
})
