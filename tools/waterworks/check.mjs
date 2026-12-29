// Run directly with node --test. Nothing here installs a test hook in the game.
import assert from 'node:assert/strict'
import test from 'node:test'
import { site, sites } from './habitat.js'
import { defaultReflection } from './surface.js'
import { flowField, spectrum } from './fields.js'
import { buffers } from './passes.js'

for (const key of Object.keys(sites)) {
  test(key+' keeps the playable crown above water and the study camera off the bank',()=>{
    for (const tier of ['mobile','ultra','experimental']) {
      const h=site(key,tier)
      for (let i=0;i<=600;i++){
        const s=i*.1
        for (const dx of [-3.1,-2.3,0,2.3,3.1]){
          assert.ok(h.height(h.center(s)+dx,s)>h.water, key+' crown '+s)
        }
        if(s>=8 && s<=28) assert.ok(h.height(h.center(s)+9.2,s)<h.water+1, key+' shore '+s)
        if(s>=20 && s<=34) assert.ok(h.height(h.center(s)+8.52,s)<h.water+.6,key+' open '+s)
        if(key==='marsh' && s<=30){
          assert.ok(Math.abs(h.height(h.center(s)+7,s)-h.water+.084)<1e-6)
        }
      }
      const mode=defaultReflection(h)
      const targets=buffers(h,mode)
      assert.ok(!!targets.probe!==!!targets.mirror)
      if(h.mobile) assert.equal(targets.mirror,null)
      if(h.high) assert.equal(mode,'planar')
      for(const target of Object.values(targets)) target?.dispose()
    }
  })
}

test('surface fields are deterministic and locally deflect downstream flow',()=>{
  const h=site('ozark','ultra')
  const clear=flowField(h,[])
  const diverted=flowField(h,[[11,-20,.7]])
  let changed=0
  for(let i=0;i<diverted.image.data.length;i+=4){
    if(diverted.image.data[i+3]>0){
      changed++
      assert.ok(diverted.image.data[i+1]<=clear.image.data[i+1])
    }
  }
  assert.ok(changed>0 && changed<400)
  const a=spectrum(128), b=spectrum(128)
  assert.deepEqual(a.image.data,b.image.data)
  for(const resource of [clear,diverted,a,b]) resource.dispose()
})
