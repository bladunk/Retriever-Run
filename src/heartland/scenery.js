import * as T from 'three'
import { centerAt, headingAt, seededRandom, segmentLength } from '../trail.js'
import { innerOffset } from '../terrain-grid.js'
import { plainsBatch } from './batch.js'
import { pasture } from './pasture.js'

const bale = new T.BoxGeometry()
const cobble = new T.IcosahedronGeometry(1,0)

function margins({key,start,near,far,point,between,earth,clear,waterline,add}) {
  const north=key==='dakota', marsh=north || key==='prairie', river=key==='platte'
  const ranch=key==='sandhills'
  for (const side of [-1,1]) {
    for (let patch=0;patch<(north?65:ranch?74:44);patch++) {
      const d=start+between(1.2,28.8)
      let r=between(4,marsh?21:ranch?35:10)
      // Seek the waterline from either direction. Keep gaps along points
      // of high ground and leave the river's outer sandbars exposed.
      if (marsh && patch%3) {
        const wet=earth(d,side*r)<waterline
        for (let j=0;j<10 && (earth(d,side*r)<waterline)===wet;j++) r+=wet?-.81:.81
      }
      if (r<4 || !clear(d,side*r)) continue
      const level=earth(d,side*r)-waterline
      if (level<-.31 || river && r>6 && level<.43) continue
      const rush=marsh && level<.46
      const hue=rush ? north ? 0x96924d : 0xbb954a
        : level<.54 ? 0x879840 : patch%3 ? 0xc6ae59 : 0x939042
      const h=(rush ? north?1.32:1.08 : ranch?.71:.6)*between(.52,1.24)
      const batch=r>13 ? far : near
      for (let blade=0;blade<(rush?19:11);blade++) {
        const dx=between(-.83,.83), x=side*(r+dx), at=d+between(-1.13,1.13)
        const y=earth(at,x)
        if (y<waterline-.23 || Math.abs(x)<3.55) continue
        const [u,v,w]=point(at,x,y-.066)
        const height=h*between(.69,1.26)*(1-.39*Math.abs(dx))
        const width=between(.023,.067)*(r>10?1.82:1)
        const tip=u+dx*height*(rush?.23:.57)
        const a=batch.vertex([u-width,v,w],hue,.26)
        batch.vertex([u+width,v,w],hue,.41)
        batch.vertex([tip,v+height,w-.08],hue,between(1.21,1.83),-height)
        batch.indices.push(a,a+1,a+2)
        if (rush && blade%5===0 && r<13) {
          const k=near.vertex([tip-.031,v+height*.91,w-.08],0x60442d,.72,-height)
          near.vertex([tip+.031,v+height*.91,w-.08],0x60442d,.72,-height)
          near.vertex([tip+.024,v+height+.18,w-.08],0x96613a,1,-height)
          near.vertex([tip-.024,v+height+.18,w-.08],0x96613a,1,-height)
          near.quad(k,k+1,k+2,k+3)
        }
      }
    }
    if (river || marsh) for (let i=0;i<14;i++) {
      const d=start+between(1,29),x=side*between(4.5,12)
      const y=earth(d,x)
      if (y<waterline-.035 || river && y>-.16) continue
      const size=between(.05,river?.25:.42)
      add(cobble,i%2?0x86786a:0xb9a787,x,y-.022,start-d,size,size*.52,size*.86,.14,i)
    }
  }
}

// The long neck, dark primaries and staggered ranks are decorative only.
// Keep the formation high, behind the playable birds and their warnings.
function passage({far,point,between,start,key,index,seed}) {
  const crane=key==='platte'
  if (crane ? index%7!==2 : !['prairie','dakota'].includes(key) || (index+seed)%8!==3) return
  const [x,y,z]=point(start+6,between(-10,10),between(10,14))
  for (let i=0;i<(crane?24:13);i++) {
    const arm=i%2 ? -1 : 1
    const u=x+arm*i*1.32+between(-.51,.51)
    const v=y+between(-.65,.65)+i*.078
    const w=z-i*1.15
    const phase=between(0,6.28)
    const scale=crane ? .89 : .68
    const feather=(a,b,flap=0,tint=0x434143)=>
      far.vertex([u+a*scale,v+b*scale,w],tint,1,phase,-30-flap*scale)
    const k=feather(-.59,-.02)
    feather(.31,-.12)
    feather(crane?.88:.48,.04)
    feather(.05,.085)
    far.quad(k,k+1,k+2,k+3)
    for (const side of [-1,1]) {
      const a=feather(-.21,.01)
      feather(.14,.03)
      feather(side*.66,.26,.69,0x656064)
      feather(side*1.08,.13,1)
      far.indices.push(a,a+1,a+2)
      if (side>0) far.indices.push(a+2,a+1,a+3)
      else far.indices.push(a,a+2,a+3)
    }
  }
}

// Encode pivot-relative offsets in the untextured rotor vertices. The
// tower remains opaque, stable and in the very same draw as the blades.
function rotor({far,landmark,point}) {
  if (landmark?.role!=='windmill') return
  const {distance,x,ground}=landmark
  const [u,y,z]=point(distance-.45,x,ground+5.3)
  for (let i=0;i<16;i++) {
    const a=i*Math.PI/8
    function blade(r,theta) {
      const dx=r*Math.cos(theta), dy=r*Math.sin(theta)
      return far.vertex([u+dx,y+dy,z+.13],i%4?0xb8b5a7:0x944b34,1,dx,dy-40)
    }
    far.quad(blade(.11,a),blade(1.39,a+.11),blade(1.39,a+.37),blade(.11,a+.16))
  }
}

export function dressPlains(ctx) {
  const {key,index,seed,sign,landmark,add,solids,details}=ctx
  const start=index*segmentLength, origin=centerAt(start)
  const roll=seededRandom(Math.imul(index+112,0x34855)^seed)
  const near=plainsBatch(), far=plainsBatch()
  const local={...ctx,start,near,far,between:(a,b)=>a+(b-a)*roll(),
    point(d,x,y) {
      const a=headingAt(d), inner=innerOffset(x)
      return [centerAt(d)-origin+x+(Math.cos(a)-1)*inner,y,start-d-Math.sin(a)*inner]
    },
    clear(d,x) {
      return !(landmark && Math.abs(d-landmark.distance)<5 && Math.abs(x-landmark.x)<4 ||
        sign && Math.abs(d-sign.distance)<4 && Math.sign(x)===Math.sign(sign.width))
    },
    box(color,x,y,d,w,h,l) { add(bale,color,x,y,start-d,w,h,l) }
  }
  if (key==='farm' || key==='sandhills' || key==='prairie') pasture(local)
  margins(local)
  passage(local)
  rotor(local)
  near.finish(details)
  far.finish(solids)
}
