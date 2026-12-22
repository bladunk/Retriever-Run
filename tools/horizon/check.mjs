// Run explicitly from the lab. No imports from the production test graph.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { habitat, terrain, tiers, places } from './habitats.js'
import { cameraLayout, newCameraState, updateFollow } from '../../src/camera.js'

for(const name of Object.keys(places)){
  let anchor
  for(const tier of Object.keys(tiers)){
    const h=habitat(name,tier)
    anchor??=h.start
    assert.equal(anchor,h.start)
    let triangles=0
    const counts={}
    terrain(h,(g,kind)=>{
      for(const attr of Object.values(g.attributes)) assert.ok(attr.array.every(Number.isFinite))
      assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
      triangles+=g.index.count/3
      counts[kind]=(counts[kind]??0)+1
      g.dispose()
    })
    assert.equal(counts.GROUND,1)
    if(h.alpine) assert.equal(counts.RIDGE,2)
    if(name==='ozark') assert.equal(counts.BLUFF,1)
    for(let s=0;s<=60;s+=.25){
      const x=h.center(s)
      assert.ok(h.height(x,s)>h.water)
      for(const ratio of [390/844,16/9]){
        const f=newCameraState()
        updateFollow(f,cameraLayout(ratio),h.start+s,0,1/60,true)
        assert.ok(h.height(x+f.x,s-f.z)<f.y)
      }
    }
    console.log(name,tier,triangles)
  }
}
for(const folder of ['maps','compact']){
  for(const source of Object.keys(JSON.parse(await readFile(new URL('./sources.json',import.meta.url))))){
    for(const variant of ['','-surface']){
      const file=await readFile(new URL('./'+folder+'/'+source+variant+'.webp',import.meta.url))
      assert.equal(file.toString('ascii',8,12),'WEBP')
    }
  }
}
