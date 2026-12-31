import * as T from 'three'
import { centerAt, headingAt, seededRandom, segmentLength } from './trail.js'
import { alpineView } from './alpine-landscape.js'

// Dry fringe, high water, litter, treeline, typical fringe height,
// count of near clumps on each bank and grove frequency. Atlas cells
// correspond to scripts/untamed-nursery.mjs. No gameplay RNG or spawns.
const ecotones = {
  gulf:      [4, 9,12,3,.76,26,1],
  cypress:   [8, 5,14,3,.59,19,5],
  flyway:    [9, 5,13,3,.73,19,3],
  timber:    [8, 7,13,2,.50,21,5],
  ozark:     [7, 9,12,3,.52,17,5],
  farm:      [6,10,14,2,.75,21,2],
  platte:    [4, 5,12,3,.59,19,3],
  sandhills: [6, 9,14,2,.62,24,1],
  prairie:   [9, 5,14,2,.62,20,1],
  dakota:    [10,4,12,3,.56,22,2],
  manitoba:  [5, 9,14,3,.88,26,2],
  parklands: [11,9,13,2,.71,21,5],
  boreal:    [8, 7,14,0,.47,21,6],
  foothills: [7, 9,15,0,.54,18,6],
  mountain:  [11,4,15,1,.35,16,6],
}

// Rooted cards, no orientation to camera. Build packed arrays directly in
// the terrain worker, merging into the existing near and distant draws.
export function riverMargin(index, seed, key, earth, landmark, sign, distant) {
  // The 3D outer stands replace the giant flat treelines.
  if (distant && (key==='boreal' || key==='mountain' || key==='foothills')) return
  const random = seededRandom(seed ^ Math.imul(index+913,0xa2c79) ^ Number(distant))
  const start = index*segmentLength
  const [dry,rush,floor,forest,growth,density,groves] = ecotones[key]
  const vertices=[],uv=[],normal=[],tint=[],layers=[],indices=[]
  const base = centerAt(start)
  const {from,to:pass,blend} = alpineView(start+15)
  const thaw = from.thaw + (pass.thaw-from.thaw)*blend
  function card(at, x, y, w, h, yaw, cell, light, flat=false) {
    const a = headingAt(at)
    const edge = Math.min(5.5,Math.abs(x))*Math.sign(x)
    const px = centerAt(at)-base+edge*Math.cos(a)+x-edge
    const pz = start-at-edge*Math.sin(a)
    const sin = Math.sin(yaw), cos = Math.cos(yaw)
    const i = layers.length
    const flip = random()<.5
    for (let corner=0; corner<4; corner++) {
      const u=corner%2, v=corner>>1
      const dx=w*(u-.5), dz=flat ? (.5-v)*h : 0
      vertices.push(px+cos*dx+sin*dz,y+(flat ? 0 : v*h),pz-sin*dx+cos*dz)
      uv.push((cell%4+.015+.97*(flip?1-u:u))*.25,(3-(cell>>2)+.015+.97*v)*.25)
      const k = light*(flat || v ? 1 : .57)
      tint.push(k,k,k)
      normal.push(0,flat?1:.80,flat?0:.60)
      layers.push(flat ? 9 : 8)
    }
    indices.push(i,i+1,i+2,i+2,i+1,i+3)
  }
  for (const side of [-1,1]) {
    if (distant) {
      for (let n=0;n<groves;n++) {
        const at = start+random()*30
        const x = side*((key==='ozark'? 32 : 23)+random()*35)
        const y=earth(at,x)
        if (y<-.7 || groves<3 && random()<.43) continue
        const high = key==='mountain'
        const h=(6.1+random()*8.1)*(high ? .85-pass.ridge*.6 : groves<3?.68:1)
        const snow = high && random()<.67+pass.ridge-.72*thaw
        const cell=high?Number(snow):forest
        const light=.64+random()*.30
        const width=h*(1.03+random()*.43)
        card(at,x,y-h*.16,width,h,side*(random()-.35),cell,light)
        // A recessed, oblique second stand breaks up the profile at bends.
        if (groves>=3) {
          const dx=x+side*4.5
          card(at,dx,earth(at,dx)-h*.13,width*.82,h*.76,side*1.12,cell,light*.86)
        }
      }
      continue
    }
    // Eroded shoulders grow in pockets. Short blades hug the compacted
    // trail, reeds follow actual shallows. Keep a gap around signs.
    for (let n=0;n<density;n++) {
      const at=start+(n+random())*30/density
      const pocket=.52+.28*Math.sin(at*.47+side)+.19*Math.sin(at*.89+side*3)
      const far=random()<.38
      const x=side*(far ? 4.7+random()*9 : 3.56+random()**2*1.05+.32*Math.sin(at*.18))
      const y=earth(at,x)
      if (y<-.88 || sign && Math.abs(at-sign.distance)<1.6 ||
          landmark && Math.abs(at-landmark.distance)<2.6 && Math.abs(x-landmark.x)<3.5) continue
      const wet=y<-.36
      const h=(wet?1.34:growth+thaw*.36)*(far?1.35:1)*(.48+pocket*.80)*(.69+random()*.56)
      const cell=wet?rush:thaw>.82 ? (n%3 ? 9 : 11) : thaw>.35 ? 6 : dry
      const w=Math.min(h*(1.42+random()),far?3.5:1.45)
      card(at,x,y-h*.14,w,h,(random()-.5)*1.84,cell,.66+.34*random())
      if (pocket>.38) {
        const edge=x+.23*side
        const rise=earth(at,edge)
        card(at,edge,rise-h*.14,w*.93,h*(.53+.42*pocket),side*1.19,
          wet||far ? cell : n%4 ? dry : 6,.8)
      }
    }
    for (let n=0;n<16;n++) {
      const at=start+random()*30
      const x=side*(.68+random()**.38*2.34)
      const w=.34+random()*.61
      card(at,x,earth(at,x)+.017,w,w*1.56,random()-.5,floor,.83,true)
    }
  }
  if (!layers.length) return
  const geo=new T.BufferGeometry()
  for (const [key,values,size] of [['position',vertices,3],['uv',uv,2],['normal',normal,3],
    ['color',tint,3],['fieldLayer',layers,1]]) geo.setAttribute(key,new T.Float32BufferAttribute(values,size))
  geo.setIndex(indices)
  return geo
}
