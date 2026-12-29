// Run from the candidate, with a separate Living Forest checkout as argv[2].
// This measures coefficients and source geometry. It cannot certify that a
// player can recognise a hazard or infer browser or GPU timings.
import assert from 'node:assert/strict'
import * as T from 'three'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { expeditionRegions } from '../src/expedition.js'
import { distanceAtTime } from '../src/difficulty.js'
import { centerAt, segmentLength, laneWidth } from '../src/trail.js'
import { createAtmosphere } from '../src/atmosphere.js'
import { buildTile } from '../src/terrain-geometry.js'
import { pages, stride, wrap, receiveTrees, coatCover } from '../src/sunlight.js'

const root=process.argv[2]
assert.ok(root && resolve(root)!==resolve('.'))
const before=name=>import(pathToFileURL(resolve(root,'src',name+'.js')))
const oldSky=await before('atmosphere'), oldLand=await before('terrain-geometry')
const scenes=[new T.Scene(),new T.Scene()]
const sky=[oldSky.createAtmosphere(scenes[0]),createAtmosphere(scenes[1])]
const seed=7
const round=n=>+n.toFixed(4)
const mode=['route','dawn','overcast','mist','rain','snow','sunbreak','aurora']
const stats=[]
for (const region of expeditionRegions) {
  const t=region.seconds+13, d=distanceAtTime(t)
  const clear=[]
  for (const setting of mode) {
    const pass=[]
    for (const budget of [.34,.7,1]) {
      const effect=['sunbreak','aurora'].includes(setting) ? setting : undefined
      const pair=sky.map((air,i)=>{
        const w=air.update(t,t,budget,d,effect ? 'route' : setting,effect,effect?1:0)
        const transmit=Math.exp(-((scenes[i].fog.density*30)**2))
        assert.ok(transmit>.84)
        return { weather:w.name, transmission30m:round(transmit), direct:w.direct===undefined?undefined:round(w.direct) }
      })
      pass.push(pair)
    }
    assert.deepEqual(pass[0],pass[1])
    assert.deepEqual(pass[1],pass[2])
    clear.push([setting,...pass[0]])
  }
  const atlas=new Uint8Array(pages*stride)
  const start=Math.floor(d/segmentLength)-2
  const slots=[]
  for (let i=start; i<start+pages; i++) {
    const a=oldLand.buildTile(i,seed), b=buildTile(i,seed)
    for (const channel of ['trees','reeds','shoreGrass','crops']) assert.deepEqual(a[channel],b[channel])
    for (const g of ['ground','water','detail','solid']) {
      assert.deepEqual(a[g]?.buffers.position.values,b[g]?.buffers.position.values)
      if (g!=='water' || !a.water) {
        assert.deepEqual(a[g]?.index,b[g]?.index)
        continue
      }
      // Confluence rejects only entirely dry triangles in the worker.
      const depth=a.water.buffers.marshDepth.values
      assert.deepEqual(depth,b.water.buffers.marshDepth.values)
      const retained=[]
      for (let n=0; n<a.water.index.length; n+=3) {
        const face=a.water.index.subarray(n,n+3)
        if (face.some(k=>depth[k]>0)) retained.push(...face)
      }
      assert.deepEqual(retained,[...b.water.index])
    }
    slots[wrap(i,pages)]={index:i,wanted:i,seed,sunMask:b.sunMask}
  }
  const slot=i=>slots[wrap(i,pages)]
  for (let i=start; i<start+pages; i++) receiveTrees(atlas,i,slot,()=>seed)
  const lanes=[-1,0,1].map(lane=>{
    const cover=[]
    for(let j=0; j<360; j++) {
      const metre=(start+1)*segmentLength+j/4
      cover.push(coatCover(atlas,centerAt(metre)+lane*laneWidth,metre))
    }
    return {lane,mean:round(cover.reduce((a,b)=>a+b)/cover.length),peak:round(Math.max(...cover))}
  })
  stats.push({key:region.key,lanes,clear})
}
console.log(JSON.stringify(stats,null,2))
