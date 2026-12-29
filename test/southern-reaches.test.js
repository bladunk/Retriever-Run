import assert from 'node:assert/strict'
import test from 'node:test'
import { Scene } from 'three'
import { createFootSpray } from '../src/spray.js'
import { buildTile } from '../src/terrain-geometry.js'
import { southernReach } from '../src/southern-reaches.js'
import { centerAt, segmentLength, trailHeight } from '../src/trail.js'
import { terrainElevation } from '../src/landforms.js'
import { expeditionRegions } from '../src/expedition.js'

test('spray has its final shader layout before the first pickup and reuses it across hunts', () => {
  const scene = new Scene()
  const spray = createFootSpray(scene)
  const mesh = scene.children[0]
  const colors = mesh.instanceColor
  assert.equal(mesh.count,0)
  assert.equal(colors.count,32)
  spray.pickup(50,0,2)
  spray.update(50,2.1,{})
  assert.equal(mesh.count,3)
  assert.equal(mesh.instanceColor,colors)
  spray.reset()
  assert.equal(mesh.count,0)
  assert.equal(mesh.instanceColor,colors)
})

test('the Gulf opens into water below the pier, with dry lanes and marsh shelves on approach', () => {
  for (const side of [-1,1]) {
    const depth = d => terrainElevation(d,side*13)
    assert.ok(depth(203)<-.95)
    assert.ok(Array.from({length:100},(_,i)=>depth(22+i)).some(y=>y>-.5))
  }
  for (let d=0;d<expeditionRegions[4].marker;d+=.5)
    for (const x of [-3.08,-2.3,0,2.3,3.08]) assert.equal(terrainElevation(d,x),trailHeight(d,x)-.008)
})

test('southern scenery stays outside the lane envelope with bounded indexed batches and repeatable seed variation', () => {
  for (const index of [0,7,8,18,24,38,46,51,58,63,70]) {
    const tile=buildTile(index,17)
    const start=index*segmentLength
    const prepare=seed=>{
      const details=[], solids=[]
      southernReach({key:tile.territory,index,seed,earth:terrainElevation,trees:tile.trees,details,solids})
      assert.ok(details.length<=1 && solids.length<=1)
      return details.concat(solids)
    }
    const batches=prepare(17)
    const positions=group=>group.map(mesh=>mesh.attributes.position.array)
    assert.deepEqual(positions(batches),positions(prepare(17)))
    assert.notDeepEqual(positions(batches),positions(prepare(42)))
    for(const mesh of batches) {
      const p=mesh.attributes.position
      assert.ok(mesh.index.count<=3*7500)
      assert.ok(mesh.index.array.every(i=>i<p.count))
      for(const a of Object.values(mesh.attributes)) assert.ok(a.count===p.count && a.array.every(Number.isFinite))
      for(let i=0;i<p.count;i++) {
        const lateral=p.getX(i)+centerAt(start)-centerAt(start-p.getZ(i))
        if (p.getY(i)>6) continue
        assert.ok(Math.abs(lateral)>2.84, index+' at '+lateral)
      }
    }
  }
  const details=[], solids=[]
  southernReach({key:'ozark',index:83,details,solids})
  assert.deepEqual([details,solids],[[],[]])
})

test('new dry pockets do not let flooded-oak recruits exceed the mature stand allowance', () => {
  const max = 2*expeditionRegions[3].treesPerSide
  for (const seed of [0,17]) for (const index of [59,67,68,72])
    assert.ok(buildTile(index,seed).trees.length/7<=max)
})
