import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { seededRandom } from '../../src/trail.js'
import { noise } from './habitats.js'

const { sin,cos,abs,PI } = Math
const v = (x,y,z) => new T.Vector3(x,y,z)
const up = v(0,1,0)
const radial = (a,len,y) => v(cos(a)*len,y,sin(a)*len)

// Leaf fans are anchored to actual limb tips. Use a soft normal per cluster
// instead of lighting each flat alpha cutout as a sheet of paper.
class Batch {
  positions=[]
  normals=[]
  colors=[]
  uv=[]
  indices=[]
  vertex(p,n,c,u,t) {
    this.positions.push(p.x,p.y,p.z)
    this.normals.push(n.x,n.y,n.z)
    this.colors.push(...c)
    this.uv.push(u,t)
  }
  quad(a,b,c,d) {
    this.indices.push(a,b,d,b,c,d)
  }
  spray(base,dir,width,angle,cell,shade) {
    const i=this.positions.length/3
    const right=radial(angle,width*.5,0)
    const n=dir.clone().normalize()
    n.y+=.35
    n.normalize()
    for(const [x,t] of [[-1,0],[1,0],[1,1],[-1,1]]) {
      const p=base.clone().addScaledVector(right,x).addScaledVector(dir,t)
      const tint = new T.Color(shade).multiplyScalar(t?1:.41)
      this.vertex(p,n,tint,.5*(cell%2)+.25+x*.247,.5*Math.floor(cell/2)+.497-t*.494)
    }
    this.quad(i,i+1,i+2,i+3)
  }
  limb(a,b,r,R,color,count=6,flute=false) {
    const q = new T.Quaternion().setFromUnitVectors(up,b.clone().sub(a).normalize())
    for(let i=0;i<=count;i++) {
      const j=this.positions.length/3
      const angle=i*PI*2/count
      const n=radial(angle,1,0).applyQuaternion(q)
      const k=flute && i%2 ? .62:1
      const tint=new T.Color(color).multiplyScalar(k)
      this.vertex(a.clone().addScaledVector(n,r*k),n,tint,i/count*PI*r,a.y*.46)
      this.vertex(b.clone().addScaledVector(n,R),n,tint,i/count*PI*r,b.y*.46)
      if(i) this.quad(j-2,j-1,j+1,j)
    }
  }
  finish(){
    const g=new T.BufferGeometry()
    for(const [name,data] of Object.entries({position:this.positions,normal:this.normals,color:this.colors,uv:this.uv}))
      g.setAttribute(name,new T.Float32BufferAttribute(data,name==='uv'?2:3))
    return g.setIndex(this.indices)
  }
}

function tree(h,rand,near) {
  const wood=new Batch(), foliage=new Batch()
  const pine=h.alpine, swamp=h.swamp
  const r=pine?.24:swamp?.47:.38
  const lean=radial(rand()*6,pine?.24:rand()*1.3,0)
  const point=y=>v(0,y,0).addScaledVector(lean,y/12)
  const bark=swamp?0xa19883:0xc6bab1
  wood.limb(point(-.74),point(2),swamp?1.58:r*1.76,r,bark,near?16:8,true)
  wood.limb(point(2),point(7),r,r*.64,bark,near?10:5)
  wood.limb(point(7),point(12),r*.64,.045,bark,5)
  if(near) for(let i=0;i<8;i++)
    wood.limb(point(rand()*(swamp?2:.95)),radial(i*.79,1.15+rand(),-.24),.25,.075,bark,5)
  const count=pine?(near?68:34):(near?18:11)
  for(let i=0;i<count;i++) {
    const f=i/count, a=i*2.4+rand()*.72
    const base=point((pine?1.35:4.05)+(pine?10.65:7.4)*f)
    const radius=(pine?2.8:4.5)*(.68+.52*rand())*(1-f*(pine?.95:.52))
    const tip=base.clone().add(radial(a,radius,pine?-.37+rand()*.6:1+rand()*1.6))
    const joint=base.clone().lerp(tip,.52)
    joint.y+=rand()*.7-.36
    if(!pine || near){
      wood.limb(base,joint,pine?.065:.16,pine?.04:.115,bark,4)
      wood.limb(joint,tip,pine?.04:.115,.018,bark,4)
    }
    const fans=pine?(near?4:2):(near?14:6)
    for(let j=0;j<fans;j++) {
      const az=a+(rand()-.5)*(pine?1.94:5.4)
      const p=joint.clone().lerp(tip,rand())
      const scale=(pine?.9+radius*.5:2.3+rand()*1.5)*(near?1:1.25)
      const dir=radial(az,scale*(.42+rand()*.55),scale*(pine?rand()*.6-.18:rand()-.17))
      const color = new T.Color(0xffffff).multiplyScalar((.53+rand()*.67)*(.71+f*.55))
      foliage.spray(p,dir,scale,az+1.57+rand()*.64-.32,pine||swamp?1:0,color)
      if(swamp && rand()<.14)
        foliage.spray(p,v(.17,-1.0-rand()*2.5,.06),1.6,a+j,2,0xc6cab0)
    }
  }
  return {wood:wood.finish(), foliage:foliage.finish()}
}

export async function populate(h,add) {
  const {alpine,swamp,farm,height,center,density}=h
  const rand=seededRandom(7)
  const pick=arr=>arr[Math.floor(rand()*arr.length)]
  const vary=(a,b)=>a+rand()*(b-a)
  const matrix=new T.Matrix4(), q=new T.Quaternion()
  function instances(g,kind,spots) {
    if(!spots.length) return
    const mesh=add(g,kind,spots.length)
    spots.forEach(([p,w,y,d,angle,c],i)=>{
      mesh.setMatrixAt(i,matrix.compose(p,q.setFromAxisAngle(up,angle),v(w,y,d)))
      mesh.setColorAt(i,new T.Color(c))
    })
  }
  function location(s,u){const x=center(s)+u;return v(x,height(x,s),-s)}
  const near=[],far=[],stones=[],grass=[],flowers=[],knees=[]
  const fence=new Batch()
  const grove=(s,u,scale,close)=>{
    const p=location(s,u)
    if(p.y<h.water-.33 && !swamp) return
    if(farm && s>36 && s<85 && u>0) return
    const w=scale*vary(.83,1.25)
    ;(close?near:far).push([p,w,scale,w,rand()*6.28,pick(h.leaves)])
    if(swamp && close) for(let j=0;j<7;j++){
      const root=p.clone().add(radial(rand()*6,vary(.75,2.8),0))
      root.y=height(root.x,-root.z)-.15
      if(abs(root.x-center(-root.z))>3.85) knees.push([root,.23,vary(.58,1.45),.18,rand(),0x594833])
    }
  }
  for(let side of [-1,1]){
    let s=-8
    while(s<132) {
      const u=side*vary(swamp?7.1:5.7,10.1)
      if((side<0 || swamp || rand()<.35) && (!farm || rand()<.18))
        grove(s,u,vary(.76,1.55),h.tier!=='mobile' && s<86)
      s+=vary(3.7,8)
    }
    for(let i=0;i<(farm?14:alpine?230:135)*(.34+density*.66);i++){
      const u=side*vary(10,swamp?50:67)
      const s=vary(0,h.range)
      if(alpine && side>0) continue
      if(swamp || farm || side<0 || u>34)
        grove(s,u,vary(.45,1.6),false)
    }
  }
  if(alpine) for(let i=0;i<150*density;i++) grove(vary(90,h.range),vary(-19,4),vary(.34,1.12),false)
  for(const group of [near,far]) {
    if(!group.length) continue
    const {wood,foliage}=tree(h,rand,group===near)
    instances(wood,'WOOD',group.map(([p,w,y,d,a])=>[p,w,y,d,a,0xffffff]))
    instances(foliage,'LEAF',group)
  }
  instances(new T.ConeGeometry(1,1,7).translate(0,.5,0),'STONE',knees)

  if(alpine) for(let i=0;i<115*density;i++){
    const s=vary(-4,120), u=-vary(11,23)
    const w=vary(2,6)
    const p=location(s,u)
    p.y-=2
    stones.push([p,w,vary(4,7),w*1.37,rand()*.65,alpine?0x9a9ca6:0xf4e4c9])
  }
  for(let i=0;i<1800*density;i++){
    const s=vary(-7,123), side=rand()<.5?-1:1, u=side*vary(2.55,11)
    const p=location(s,u)
    if(p.y<h.water-.2 || (swamp&&rand()<.8)) continue
    const w=vary(.029,.136)+(abs(u)>4 && !farm && rand()<.26?rand()**2*1.36:0)
    stones.push([p,w,w*vary(.31,1.12),w*vary(.67,1.53),rand()*6,pick([0xc2baaa,0xbab7ae,0xe8e0d0])])
  }
  const rock=new T.DodecahedronGeometry(1,1)
  const points=rock.attributes.position
  for(let i=0;i<points.count;i++){
    const p=v().fromBufferAttribute(points,i)
    const factor=1+noise(p.x*3+p.y,p.z*3)*.23
    p.multiplyScalar(factor)
    p.y=T.MathUtils.clamp(p.y,-.81,.72)
    points.setXYZ(i,p.x,p.y,p.z)
  }
  rock.computeVertexNormals()
  instances(rock,'STONE',stones)

  const blades=new Batch()
  for(let j=0;j<3;j++) blades.spray(v(0,-.1,0),v(.08,1.18,.07),1.6,j*PI/3,3,0xffffff)
  const pretty=new Batch()
  for(let j=0;j<5;j++){
    const base=radial(j*2.4,.19,0),tip=base.clone().add(radial(j*2,.094,vary(.4,.9)))
    pretty.limb(base,tip,.011,.007,0x82953b,3)
    pretty.limb(tip,tip.clone().add(v(.016,alpine?.21:.06,0)),.056,.018,0xffffff,5)
  }
  for(let i=0;i<(farm?16600:8200)*density;i++) {
    const s=vary(-6,112), u=(rand()<.5?-1:1)*(2.42+rand()**1.68*(farm?23:10))
    const p=location(s,u), k=noise(p.x*.54,s*.4)
    if(p.y<h.water-.16 || k<-.61 || abs(u)<3.35-k*.91) continue
    const w=vary(.4,1.1)
    const y=(.55+.38*k)*w*(farm?1.94:swamp?1.65:1)
    const tint=farm?[0xd99a36,0xf4c45c,0xb89234]:swamp?[0x75842d,0xa5a33b,0x839548]:
      alpine?[0x839536,0x729032,0x829642]:[0xb48836,0x9e8826,0x8f8b32]
    grass.push([p,w,y,w,rand()*6,pick(tint)])
    if(i%9===0 && k>.06 && !swamp && abs(u)<7)
      flowers.push([p,w,y*1.62,w,rand()*6,alpine?pick([0x8887ff,0xc6b3fe,0xffedc3]):pick([0xffc136,0xfff1c5])])
  }
  instances(blades.finish(),'LEAF',grass)
  instances(pretty.finish(),'SOLID',flowers)
  if(farm){
    for(const side of [-1,1]){
      let last
      for(let s=side<0?16:-10;s<118;s+=3.6){
        const p=location(s,side*(5.7+.36*sin(s*.25)))
        const top=p.clone().add(v(.05,1.48,0))
        fence.limb(p.clone().add(v(0,-.27,0)),top,.124,.109,0xaf956e,5)
        if(last) for(const y of [.65,1.21])
          fence.limb(last.clone().add(v(0,y,0)),p.clone().add(v(0,y,0)),.069,.069,0xab9065,4)
        last=p
      }
    }
    add(fence.finish(),'WOOD')
    const {scene}=await new GLTFLoader().loadAsync(new URL('./homestead.glb',import.meta.url).href)
    const farmParts=[]
    scene.position.copy(location(63,23))
    scene.rotation.y=-.6
    scene.updateMatrixWorld(true)
    scene.traverse(obj=>{
      if(!obj.isMesh) return
      const g=obj.geometry.applyMatrix4(obj.matrixWorld)
      const colors=new Float32Array(g.attributes.position.count*3)
      for(let i=0;i<colors.length;i+=3) obj.material.color.toArray(colors,i)
      g.setAttribute('color',new T.BufferAttribute(colors,3))
      farmParts.push(g)
    })
    add(mergeGeometries(farmParts),'SOLID')
    const bales=[]
    for(let i=0;i<72;i++){
      const u=-vary(8,77),p=location(vary(-6,138),u)
      p.y+=.85
      bales.push([p,1.18,1.95,1.18,vary(-1.2,1.2),0xd99c49])
    }
    instances(new T.CylinderGeometry(1,1,1,20).rotateX(PI/2),'HAY',bales)
  }
}
