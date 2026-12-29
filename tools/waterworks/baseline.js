// Main's bank-water shader on the lab datum, without loading a game session.
import * as T from 'three'
import { marshWater, updateMarshWater } from '../../src/marsh-water.js'
import { prepareHorizon, updateHorizon, skyline } from '../../src/frontier-sky.js'
import { updateLandscapeQuality, landscapeReady } from '../../src/landscape-atlas.js'
import { prepareGulfSurfaces, gulfReady } from '../../src/gulf-surfaces.js'
import { waterProfiles } from '../../src/landscape-surfaces.js'
import { centerAt } from '../../src/trail.js'

export async function baseline(h,g,u){
  prepareHorizon()
  updateLandscapeQuality(2)
  if(h.marsh) prepareGulfSurfaces(true)
  const start=performance.now()
  while(!skyline.horizonMap.value||!landscapeReady.value||(h.marsh&&!gulfReady.value)){
    if(performance.now()-start>20000) throw Error('Main plate or bed failed to load')
    await new Promise(resolve=>setTimeout(resolve,40))
  }
  const region={index:h.region-1}
  updateHorizon({from:region,to:region,blend:0},h.start)
  skyline.horizonView.value.w=1
  const weather={wet:0,wind:h.wind,southern:h.region<=5?1:0,frost:0,
    sky:u.haze.value,zenith:u.sky.value,light:u.lightTint.value,waterTint:new T.Color(h.color),
    waterProfile:new T.Vector4(...Object.values(waterProfiles)[region.index])}
  updateMarshWater(0,centerAt(h.start),h.start,weather,2)
  const pos=g.attributes.position
  const depth=new Float32Array(pos.count), canopy=new Float32Array(pos.count)
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),s=-pos.getZ(i)
    depth[i]=T.MathUtils.clamp(h.water-h.height(x,s),.002,.99)
    canopy[i]=h.swamp?.76:h.marsh?.08:.3
  }
  g.setAttribute('marshDepth',new T.BufferAttribute(depth,1))
  g.setAttribute('marshCanopy',new T.BufferAttribute(canopy,1))
  const material=marshWater.clone()
  material.uniforms.waterSun.value.copy(u.sun.value)
  return material
}
