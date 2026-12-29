import * as T from 'three'
import { seededRandom, segmentLength } from './trail.js'

// Height, habit, sunlit tips, shaded base and moisture tolerance. Keep the
// water-facing side of each colony ragged rather than planting a verge.
const associations = {
  gulf: ['rush', .94, 0xc1a157, 0x706634, .24],
  cypress: ['fan', .85, 0x899345, 0x424f26, .10],
  flyway: ['wand', 1.19, 0x98a260, 0x596333, .14],
  timber: ['fern', .86, 0x87904a, 0x595825, .08],
  ozark: ['fern', .89, 0x9e9a4c, 0x536729, 0],
  farm: ['rush', .63, 0xd4b56e, 0x827044, 0],
  platte: ['wand', .86, 0xaaa658, 0x626d33, .16],
  sandhills: ['rush', .80, 0xc7aa68, 0x807642, 0],
  prairie: ['rush', .71, 0xb4a959, 0x626637, .11],
  dakota: ['rush', .95, 0xb49a58, 0x565630, .16],
  manitoba: ['wand', 1.02, 0x9d9948, 0x55652b, .13],
  parklands: ['wand', .88, 0xc29a3e, 0x846c28, 0],
  boreal: ['fern', .74, 0x769450, 0x315329, 0],
  foothills: ['fan', .55, 0x879657, 0x415831, 0],
  mountain: ['rush', .40, 0x949256, 0x545635, 0],
}
const templates = new Map()
function rosette(key,form) {
  const id = key+form
  if (templates.has(id)) return templates.get(id)
  const [habit,,light,dark] = associations[key]
  const random = seededRandom(light^Math.imul(form+3,370301))
  const pos=[], color=[], face=[]
  const tint = new T.Color(), base = new T.Color(dark), tip = new T.Color(light)
  const rush = habit==='rush', wand = habit==='wand'
  const count = rush ? 17 : wand ? 5 : 7
  for(let i=0;i<count;i++) {
    const a = i*2.4+random()*.44
    const reach = .20+random()*(wand ? .33 : .62)
    const h = .54+random()*.6
    const w = rush ? .026 : wand ? .012 : .056
    const v = (d,y,u,luma) => {
      const j = pos.length/3
      pos.push(Math.cos(a)*d-Math.sin(a)*u,y,Math.sin(a)*d+Math.cos(a)*u)
      tint.copy(base).lerp(tip,Math.min(1,Math.max(0,luma))).multiplyScalar(.84+random()*.23).toArray(color,color.length)
      return j
    }
    const leaf = (t,u=0,lift=0,d=0) => v(reach*t+d,
      h*(rush || wand ? t*(1.27-.3*t) : t*(1.98-1.49*t))-.07+lift, u, t)
    const root = leaf(0), left = leaf(.48,w), right = leaf(.48,-w), end = leaf(1)
    face.push(root,left,right,left,end,right)
    if (rush) {
      if (i%4===0) face.push(leaf(.92,-.025),leaf(1.16,0,.046),leaf(.985,.038))
    } else if (habit==='fan') {
      for (let k=-2;k<=2;k++) face.push(leaf(.46),leaf(1,k*.096,.14-.052*Math.abs(k)),leaf(.74,k*.068+.072))
    } else {
      for(let j=0;j<4;j++) for(const sign of [-1,1]) {
        const t = .32+j*.148
        const u = sign*(1-t*.63)*(.23+random()*.15)
        const l = leaf(t,0,-.006), r = leaf(t+.148,0,.006)
        const ridge = leaf(t+.055,u*.52,.076)
        const point = leaf(t+.12,u,wand ? .15 : -.014)
        face.push(l,ridge,r,ridge,point,r)
      }
    }
  }
  const mesh = new T.BufferGeometry()
  mesh.setIndex(face)
  mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  mesh.setAttribute('color',new T.Float32BufferAttribute(color,3))
  mesh.setAttribute('uv',new T.BufferAttribute(new Float32Array(pos.length/3*2),2))
  mesh.computeVertexNormals()
  templates.set(id,mesh)
  return mesh
}

// Worker-side only. Each centre samples Terra Nova's actual triangle, then
// add() applies the same lateral warp as its host tile. No separate draws.
export function dressColonies({key,index,seed,earth,waterline,sign,landmark,add}) {
  const start=index*segmentLength
  const random = seededRandom(Math.imul(index+85,0x74b39)^seed)
  const [habit,height,,,wet] = associations[key]
  for (const side of [-1,1]) {
    const centre = 4 + random()*22
    const edge = 5.4 + random()*2.25
    const count = random()<.25 ? 1 : habit==='rush' ? 6 : 4
    for (let i=0;i<count;i++) {
      const at = start+centre+(random()-.5)*6.9
      const x = side*(edge+random()*1.78)
      if (sign && Math.abs(sign.distance-at)<2.3 && Math.sign(sign.width)===side) continue
      if (landmark && Math.abs(landmark.distance-at)<6 && Math.abs(landmark.x-x)<4) continue
      const y = earth(at,x)
      if (y<waterline-wet || y>1.75) continue
      const scale = height*(.56+random()*.68)
      add(rosette(key,i%2),null,x,y,start-at,scale,scale,scale,0,random()*6.28)
    }
  }
}
