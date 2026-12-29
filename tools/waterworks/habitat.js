import { distanceAtTime } from '../../src/difficulty.js'
import { centerAt,trailHeight } from '../../src/trail.js'
// Bounded study sites. All distances in metres, s increases down -Z.
import * as T from 'three'
import { habitat, noise, smooth, terrain } from '../horizon/habitats.js'
import { populate } from '../horizon/life.js'
import { seededRandom } from '../../src/trail.js'

export const sites = {
  marsh: { title:'Coastal Marsh', color:0x53543b, extinction:[3.7,4.2,6.4], wind:.83, current:.16 },
  cypress: { title:'Cypress Swamp', color:0x2a2618, extinction:[3.6,6.1,8.7], wind:.24, current:.045 },
  ozark: { title:'Ozark River', color:0x1c584e, extinction:[1.35,.68,.81], wind:.63, current:1.32 },
  rockies: { title:'Alpine Lake', color:0x073554, extinction:[1.3,.56,.34], wind:.71, current:.06 }
}

export function site(name,tier) {
  const marsh=name==='marsh', mobile=tier==='mobile', high=tier==='experimental'
  const h=habitat(marsh?'prairie':name,tier)
  if(marsh){
    h.start=distanceAtTime(8)
    h.center=s=>centerAt(h.start+s)-centerAt(h.start)
  }
  const original=marsh?(x,s)=>trailHeight(h.start+s,x-h.center(s)):h.height
  Object.assign(h,sites[name],{name,marsh,mobile,high,farm:false,water:marsh?-.19:h.swamp?-.24:-.34,
    shadow:mobile?1024:high?4096:2048, density:mobile?.17:high?.65:.32,
    range:mobile?108:135, step:mobile?.64:high?.27:.44})
  if(marsh) Object.assign(h,{region:1,light:[.39,.16,-.92],mist:0xeaa876,zenith:0x537594,sun:0xffac60,air:.005})
  if(h.swamp) h.air=.011
  if(name==='ozark') h.light=[.52,.52,-.81]
  if(h.alpine) h.light=[.5,.52,-.86]
  h.height=(x,s)=>{
    const u=x-h.center(s), d=Math.abs(u)
    if(d<=3.15 || (!marsh && !h.swamp && u<0)) return original(x,s)
    const wide=noise(x*.12,s*.086), fine=noise(x*.68,s*.54)
    const bank=d+.77*wide+.34*fine+.19*noise(2*x,2*s)
    let bottom
    if(marsh){
      bottom=-.37+.42*wide+.13*fine+.23*noise(x*.27,s*.16)
      bottom-=smooth(4,8,bank)*(1-smooth(11,17,bank))*.61
      // Narrow shelf for the isolated retriever contact study.
      bottom=T.MathUtils.lerp(bottom,-.084,
        (1-smooth(.98,1.8,Math.abs(u-7)))*(1-smooth(32,37,s)))
    } else if(h.swamp){
      bottom=-.53+.4*wide+.19*fine
      if(u>0) bottom-=.46*(1-smooth(2,4,Math.abs(u-10)))
    } else {
      bottom=-.11-.18*wide-.1*fine-.09*noise(x*1.8,s*1.7)
      bottom-=smooth(5,15,bank)*(h.alpine?5.3:1.37)
      if(!h.alpine) bottom+=smooth(22,32,bank+3*wide)*(4.7+wide*2)
    }
    return T.MathUtils.lerp(original(x,s),h.water+bottom,smooth(3.15,5.3,bank))
  }
  return h
}

export async function scenery(h,add) {
  // Reuse Horizon mesh builders. A marsh has no mountain backdrop.
  terrain({...h,swamp:h.swamp||h.marsh,tier:h.high?'ultra':'mobile'},add)
  const trunks=[]
  if(!h.marsh) await populate(h,(geometry,kind,count)=>{
    if(geometry.type==='DodecahedronGeometry'){
      geometry.dispose()
      geometry=new T.IcosahedronGeometry(1,h.high?1:0)
    }
    if(geometry.type==='ConeGeometry'){
      geometry.dispose()
      geometry=new T.LatheGeometry([[1,0],[.66,.34],[.49,.74],[.21,.96],[0,1]].map(([x,y])=>new T.Vector2(x,y)),6)
    }
    const mesh=add(geometry,kind,count)
    if(kind==='WOOD' || kind==='LEAF'){
      const write=mesh.setMatrixAt.bind(mesh)
      mesh.setMatrixAt=(i,m)=>{
        const p=new T.Vector3().setFromMatrixPosition(m)
        const u=p.x-h.center(-p.z)
        // Leave a clear view down the channel for the water-level cameras.
        if(u>4.8 && u<13.8 && (!h.swamp || u>7)) m.elements[13]-=36
        else if(kind==='WOOD' && h.swamp && p.z>-80 && p.z<3 && Math.abs(u)<19)
          trunks.push(new T.Vector4(p.x,p.z,.49*Math.hypot(m.elements[0],m.elements[2]),m.elements[5]*9))
        write(i,m)
      }
    }
    return mesh
  })
  const random=seededRandom(1107)
  const rocks=[],pads=[],reeds=[],heads=[], shoals=[]
  function scatter(list,geometry,kind){
    if(!list.length){geometry.dispose();return}
    const mesh=add(geometry,kind,list.length)
    const obj=new T.Object3D()
    list.forEach(([x,y,z,w,height,d,color],i)=>{
      obj.position.set(x,y,z)
      obj.rotation.set(0,random()*6.283,0)
      obj.scale.set(w,height,d)
      obj.updateMatrix()
      mesh.setMatrixAt(i,obj.matrix)
      mesh.setColorAt(i,new T.Color(color))
    })
  }
  for(let i=0;i<4200;i++){
    const s=random()*108-6, u=(random()<.24?-1:1)*(3.42+random()**1.55*(h.marsh?32:12))
    const x=h.center(s)+u,y=h.height(x,s),depth=h.water-y
    const n=noise(.6*x,.51*s)
    if(h.marsh||h.swamp){
      if(h.marsh && u>4.96 && u<10.9 && s<38) continue
      if(h.swamp && u>8 && u<13 && s<50) continue
      if(depth>.32){
        if(h.swamp && n>.36) for(let j=0;j<7;j++){
          const r=.045+random()*.135
          pads.push([x+random()*1.2,h.water+.012+random()*.01,-s+random(),r,.012,r*.82,random()<.4?0x708635:0x485b26])
        }
        continue
      }
      if(n<-.47 || depth<-.65) continue
      const height=(.55+random()*.9+.44*n)*(h.marsh?1.2:.85)
      reeds.push([x,y,-s,1,height,1,random()<.28?0xac853e:h.marsh?0x9b9138:0x6c8837])
      if(n>.28) heads.push([x,y,-s,.018,height*1.12,.018,0x77501e])
    } else if(depth>-.19 && (u<7.6 || u>12 || s>54)){
      const r=.044+random()**5*(h.alpine?.9:.61)
      rocks.push([x,y,-s,r,r*(.4+random()*.73),r*(.65+random()*.6),random()<.5?0xada495:0xeee7d5])
      if(y+r>h.water && r>.3) shoals.push([x,-s,r])
    }
  }
  const gravel=[]
  if(h.name==='ozark') for(let i=0;i<(h.mobile?800:4200);i++){
    const s=4+random()*48,x=h.center(s)+4+random()*7,y=h.height(x,s)
    const r=.026+random()**2*.126
    gravel.push([x,y,-s,r,r*.56,r*.81,random()<.5?0x92796b:0xe8dfd4])
  }
  scatter(gravel,new T.IcosahedronGeometry(1,0),'STONE')
  // Low relief, not a sphere: nick the pad and vary the curvature of its rim.
  const pad=new T.CircleGeometry(1,14,.15,6).rotateX(-Math.PI/2)
  pad.attributes.position.setY(0,-.65)
  scatter(pads,pad,'PAD')
  const boulder=new T.IcosahedronGeometry(1,h.mobile?0:1)
  const p=boulder.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const f=.96+.22*noise(x*3+y,z*3)
    p.setXYZ(i,x*f,Math.min(.86,y*f),z*f)
  }
  scatter(rocks,boulder,'STONE')
  const stem=new T.CylinderGeometry(.33,.42,1,4,1,true).translate(0,.5,0)
  const head=new T.CylinderGeometry(1,1,.15,5).translate(0,1,0)
  const {mergeGeometries}=await import('three/addons/utils/BufferGeometryUtils.js')
  scatter(heads,mergeGeometries([stem,head]),'SOLID')
  stem.dispose()
  head.dispose()
  const pos=[],idx=[],colors=[]
  for(let j=0;j<(h.mobile?6:13);j++){
    const a=j*2.4, r=random()*.38, x=r*Math.cos(a), z=r*Math.sin(a),i=pos.length/3
    const w=.014+random()*.027,y=.56+random()*.58
    pos.push(x-w,-.1,z, x+w,-.1,z, x*1.46+w,.54*y,z*1.48, x*1.46-w,.54*y,z*1.48, x*1.94+.22,y,z*2)
    colors.push(.17,.18,.13,.2,.2,.18,.71,.75,.6,.54,.6,.5,1.35,1.24,.95)
    idx.push(i,i+1,i+2,i,i+2,i+3,i+3,i+2,i+4)
  }
  const blades=new T.BufferGeometry()
  blades.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  blades.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  blades.setIndex(idx)
  blades.computeVertexNormals()
  scatter(reeds,blades,'REED')
  return {trunks,shoals}
}
