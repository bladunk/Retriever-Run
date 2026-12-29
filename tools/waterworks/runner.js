import * as T from 'three'
import { headingAt, seededRandom } from '../../src/trail.js'
import { cameraLayout, newCameraState, updateFollow } from '../../src/camera.js'

export function runner(scene,rig,h,lighting){
  const lab=new T.Group()
  lab.add(rig.root)
  const key=new T.DirectionalLight(h.sun,2.06)
  key.position.copy(lighting.sun.value)
  scene.add(lab,new T.HemisphereLight(0xfff5eb,0xba9579,1.48),key)
  const contacts=Array.from({length:8},()=>new T.Vector4())
  const drop=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xd8eefa,transparent:true,opacity:.52,depthWrite:false}),8*22)
  drop.frustumCulled=false
  scene.add(drop)
  const random=seededRandom(11)
  const spray=Array.from({length:drop.count},()=>[random()*6.283,random()*1.8,1.14+random()*2.44,.004+.013*random()])
  const obj=new T.Object3D(),target=new T.Vector3()
  const cycle=Math.PI*2/13.2
  function pose(t,ground,speed){
    rig.pose({time:t,dt:1,ground,stride:t*13.2,airborne:false,jumpPhase:1,sliding:0,idle:false,turn:0,landing:0,speed})
  }
  // Pre-sample each toe's low point on this rig to make splashes seekable.
  const toes=['FFL','FFR','FFBL','FFBR'].map(name=>rig.root.getObjectByName(name))
  const events=toes.map(()=>({y:Infinity}))
  if(h.marsh) for(let i=0;i<36;i++){
    const t=i/36*cycle
    pose(t,0,6)
    toes.forEach((toe,j)=>{
      const p=toe.getWorldPosition(target)
      if(p.y<events[j].y) events[j]={x:p.x,y:p.y,z:p.z,t}
    })
  }
  function splash(t){
    drop.count=0
    for(let i=0;i<8;i++){
      const e=events[i%4], age=(t-e.t+cycle)%cycle+(i>=4?cycle:0)
      const s=(t-age)*6
      const x=h.center(s)+7+e.x, z=-s+e.z
      const strength=s>=0?(1-age)**2:0
      contacts[i].set(x,z,age,strength)
      if(!strength) continue
      for(let j=i*22;j<i*22+22;j++){
        const [a,v,up,r]=spray[j],y=age*(up-4.905*age)
        if(y<0) continue
        obj.position.set(x+Math.cos(a)*age*v,h.water+y,z+(Math.sin(a)*v+.85)*age)
        obj.scale.set(r,r*(1+Math.abs(up-9.81*age)*.4),r)
        obj.updateMatrix()
        drop.setMatrixAt(drop.count++,obj.matrix)
      }
    }
    drop.instanceMatrix.needsUpdate=true
  }

  const follow=newCameraState()
  return {lab,drop,contacts,frame(camera,shot,t){
    const wet=shot==='paws' && h.marsh
    const s=wet?t*6:shot==='follow'?t*12:shot==='shore'?8+4*t:20+2.8*t
    const x=h.center(s)+(wet?7:0), distance=h.start+s
    const layout=cameraLayout(camera.aspect)
    camera.fov=layout.fov
    lab.visible=shot==='follow'||wet
    drop.visible=wet
    if(wet) splash(t)
    else for(const tap of contacts) tap.w=0
    if(lab.visible){
      const y=wet?h.water-.084:h.height(x,s)
      lab.position.set(x,y,-s)
      lab.rotation.y=headingAt(distance)
      lab.updateMatrixWorld()
      pose(t,y,wet?6:12)
    }
    lighting.dog.value.copy(lab.position)
    if(!lab.visible) lighting.dog.value.set(999,999,999)
    if(shot==='follow'){
      follow.heading=null
      updateFollow(follow,layout,distance,0,1/60,true)
      camera.position.set(x+follow.x,follow.y,follow.z-s)
      target.set(x+follow.tx,follow.ty,follow.tz-s)
    } else if(wet){
      camera.position.set(x+1.64+.72*Math.sin(t*.91),h.water+.91,-s+2.88)
      target.set(x,h.water+.38,-s+.36)
    } else if(shot==='shore'){
      camera.position.set(x+9.2,h.water+1.27,-s)
      target.set(x+5.2,h.water-.34,-s-5.7)
    } else {
      camera.position.set(x+8.52,h.water+.83+.16*Math.cos(.6*t),-s)
      target.set(x+13.6+3*Math.sin(t*.52),h.water+.28,-s-12)
    }
    camera.updateProjectionMatrix()
    camera.lookAt(target)
  }}
}
