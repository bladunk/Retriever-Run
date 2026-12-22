import * as T from 'three'
import { distanceAtTime } from '../../src/difficulty.js'
import { centerAt, seededRandom, trailHeight } from '../../src/trail.js'

export const places = {
  ozark: { region: 5, water: -.56, light: [-.17,.295,-.85], mist: 0xb0c0bd, air: .0062,
    zenith: 0x3874a3, sun: 0xffdb92, leaves: [0x797526,0xbb6217,0xde8a17,0x9e3417,0x77802d] },
  cypress: { region: 2, water: -.22, light: [.31,.23,-.91], mist: 0xb2c3b1, air: .022,
    zenith: 0x467f88, sun: 0xffc574, leaves: [0x828d3f,0x657334,0x939146,0x446644] },
  rockies: { region: 15, water: -.8, light: [-.72,.55,-.34], mist: 0xb4d6ea, air: .00255,
    zenith: 0x175699, sun: 0xffecd4, leaves: [0x34543b,0x405c42,0x3c573d,0x264837] },
  prairie: { region: 6, water: -10, light: [-.48,.194,-.92], mist: 0xffd3b2, air: .0036,
    zenith: 0x4883ac, sun: 0xffbc69, leaves: [0x696322,0x7f7924,0x597132] },
}
export const tiers = {
  experimental: { shadow:4096, reflection:.59, density:1, step:.245, range:175, dpr:2, budget:4100000 },
  ultra: { shadow:2048, reflection:.35, density:.64, step:.42, range:145, dpr:1.5, budget:2100000 },
  mobile: { shadow:1024, reflection:0, density:.28, step:.69, range:115, dpr:1, budget:510000 },
}

const { sin, cos, abs, max, floor } = Math
export const smooth = (a,b,x) => T.MathUtils.smoothstep(x,a,b)
const random = seededRandom(7)
const field = Float32Array.from({length:65536},()=>random()*2-1)
function sample(x,z) { return field[(x&255)+((z&255)<<8)] }
export function noise(x,z) {
  const i = floor(x), j = floor(z)
  const u = smooth(0,1,x-i), v = smooth(0,1,z-j)
  return (sample(i,j)*(1-u)+sample(i+1,j)*u)*(1-v)+(sample(i,j+1)*(1-u)+sample(i+1,j+1)*u)*v
}

export function habitat(name,tier) {
  const place = places[name]
  const start = distanceAtTime((place.region-1)*30+8)
  const center = s => centerAt(start+s)-centerAt(start)
  const farm = name==='prairie', alpine = name==='rockies', swamp = name==='cypress'
  function height(x,s) {
    const u = x-center(s), d = abs(u)
    const bank = noise(x*.11,s*.092)
    const drift = noise(x*.046,s*.048)
    const fine = noise(x*.71,s*.73)*.094 + noise(x*2.1,s*2.2)*.043
    const trail = trailHeight(start+s,u)-.009 + fine*.19 - .056*smooth(1.65,3.65,d)
    const margin = d + bank*1.25 + drift*.85
    const blend = smooth(2.7,6.5,margin)
    let y
    if(farm) {
      y = .45+bank*.29 + drift*.68 + 2.7*sin(s*.066+x*.067)*smooth(9,47,d)
        + smooth(25,110,d)*8*(1+noise(x*.013,s*.013))
    } else if(swamp) {
      y = -.68 + bank*.52 + drift*.46 + noise(x*.31,s*.36)*.23
    } else if(u>0) {
      y = .38 + drift*1.02+bank*.64 - smooth(5,alpine?11:12,margin+drift*4)*2.65
      if(!alpine) y += smooth(26,44,margin+drift*8)*(7+drift*5)
    } else {
      y = .46 + drift*.7 + bank*.41 + (d-4)*(.36+drift*.22)
    }
    return trail + blend*(y+fine-trail)
  }
  return { name, ...place, tier, ...tiers[tier], start,center,height,farm,alpine,swamp }
}

// Long, striated crags split by smaller ridges. Coarse frequencies determine the
// watershed. High frequencies cut snow shelves and break up the silhouette.
function ridge(x,s) {
  let f=.014, amp=21, y=0
  const warp = noise(x*.02,s*.02)*6
  for(let k=0;k<7;k++,f*=2.15,amp*=.53)
    y += amp*(.56-abs(noise((x+warp+s*.38)*f,s*f*.7)))
  return y
}
export function terrain(h, add) {
  function grid(nx,nz,point,kind) {
    const pos=[], uv=[], idx=[]
    for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++) {
      const [x,y,s] = point(i/nx,j/nz)
      pos.push(x,y,-s)
      uv.push(x-h.center(s),s)
      if(i&&j) {
        const a=j*(nx+1)+i, b=a-nx-1
        idx.push(b-1,b,a,b-1,a,a-1)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx)
    g.computeVertexNormals()
    add(g,kind)
  }
  grid(Math.ceil(46/h.step),Math.ceil((h.range+22)/h.step),(a,b)=>{
    const u=(a-.5)*42
    const s=-22+b*(h.range+22)
    const x=h.center(s)+u+Math.sign(u)*Math.pow(abs(u)/21,5)*(h.farm?170:68)
    return [x,h.height(x,s),s]
  },'GROUND')
  // Bedding planes, vertical joints and ledges follow the outside bend.
  if(h.name==='ozark') grid(h.tier==='mobile'?54:138,h.tier==='mobile'?126:370,(a,b)=>{
    const s = -18+188*b
    const top=15+noise(s*.047,3)*6+noise(s*.27,4)*1.28
    const y=-3+a*(top+3)
    const stratum=y+.65*sin(s*.113)+.13*noise(y,s*.4)
    const recess=abs(sin(stratum*2.1))**10*.46 + sin(stratum*4)*.15
    const fracture=abs(noise(s*.26,y*.044))**.35
    const x=h.center(s)+31+5*noise(s*.044,2)+noise(s*.138,y*.21)*1.53+
      noise(s*.91,y*1.87)*.45+recess-fracture*2+smooth(.82,1,a)*5
    return [x,y,s]
  },'BLUFF')
  if(h.swamp) return
  for(let layer=0;layer<2;layer++){
    const resolution = h.tier==='mobile'?104:h.tier==='ultra'?210:340
    grid(resolution,resolution/2,(a,b)=>{
      const x=(a-.5)*620
      const base=layer*106+108
      const s=base+182*b - abs(x)*.47
      const spine=base+92+sin(x*.052)*18-abs(x)*.48
      const jag= ridge(x+137*layer,s)
      let y = (1+noise(x*.02,s*.02))*(h.farm?6:18)+jag*(h.farm?.11:.52)
      if(h.alpine) {
        const edge=abs(spine-s)
        const mass = 29+layer*29+noise(x*.023,layer)*11+10*cos(x*.062+1.5)
        y=max(0,mass-edge*.48)+jag*.81 + noise(x*.09,s*.095)*3
      }
      return [x,-5+smooth(0,.38,b)*y,s]
    },'RIDGE')
  }
}
