import * as T from 'three'
import { patch } from './fields.js'

export function buffers(h,mode){
  function depthTarget(w,y=w){
    const depthTexture=new T.DepthTexture(w,y)
    depthTexture.magFilter=depthTexture.minFilter=T.LinearFilter
    return new T.WebGLRenderTarget(w,y,{depthTexture})
  }
  const size=h.high?3072:h.mobile?768:1536
  const shadow=depthTarget(h.shadow)
  shadow.depthTexture.magFilter=shadow.depthTexture.minFilter=T.NearestFilter
  const bed=mode==='main'?null:new T.WebGLRenderTarget(size*.75,size)
  const probe=mode==='probe'?new T.WebGLCubeRenderTarget(h.mobile?96:192):null
  const mirror=mode==='banks'||mode==='planar'?new T.WebGLRenderTarget(1,1):null
  return {shadow,bed,probe,mirror}
}

export function bake(renderer,scene,h,u,{shadow,bed,probe}){
  const stats={}
  const lightCam=new T.OrthographicCamera(-69,69,69,-69,1,300)
  const focus=new T.Vector3(h.center(40),3,-40)
  lightCam.position.copy(focus).addScaledVector(u.sun.value,148)
  lightCam.lookAt(focus)
  lightCam.updateMatrixWorld()
  u.lightVP.value.multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse)
  const opaque=new T.MeshDepthMaterial({side:T.DoubleSide})
  const cutout=new T.MeshDepthMaterial({side:T.DoubleSide,map:u.sprays.value,alphaTest:.31})
  const originals=scene.children.map(obj=>obj.material)
  function record(name,passes=1){
    const {calls,triangles}=renderer.info.render
    stats[name]={passes,calls,triangles}
    renderer.info.reset()
    renderer.setRenderTarget(null)
    scene.children.forEach((obj,i)=>{obj.material=originals[i];obj.visible=true})
  }
  scene.children.forEach(obj=>{
    obj.visible=obj.name!=='SKY'
    obj.material=obj.name==='LEAF'?cutout:opaque
  })
  renderer.setRenderTarget(shadow)
  renderer.render(scene,lightCam)
  record('sun')
  opaque.dispose()
  cutout.dispose()
  if(bed){
    const {width,length,left,north}=patch
    const camera=new T.OrthographicCamera(-width/2,width/2,length/2,-length/2,1,33)
    camera.position.set(left+width/2,h.water+16,length/2-north)
    camera.up.set(0,0,-1)
    camera.lookAt(camera.position.x,h.water,camera.position.z)
    scene.children.forEach(obj=>{obj.visible=['GROUND','STONE','WOOD'].includes(obj.name)})
    u.bedPass.value=true
    renderer.setRenderTarget(bed)
    renderer.render(scene,camera)
    u.bedPass.value=false
    record('bed')
  }
  if(probe){
    const camera=new T.CubeCamera(.08,800,probe)
    camera.position.set(h.center(32)+10,h.water+.24,-32)
    u.reflected.value=true
    camera.update(renderer,scene)
    u.reflected.value=false
    record('probe',6)
  }
  return stats
}

export function reflectionPass(renderer,scene,h,u,water,actor,mirror,mode){
  const m=new T.PerspectiveCamera(),target=new T.Vector3()
  // Exclude dense groundcover, small rocks and flowers from the reduced pass.
  const omitted=scene.children.filter(obj=>obj===water||obj===actor.lab||obj===actor.drop||
    (mode==='banks' && (obj.name==='SOLID'||obj.name==='REED'||obj.name==='STONE'||
      (obj.name==='LEAF' && obj.geometry.attributes.position.count<=12))))
  const hidden=[]
  return camera=>{
    m.copy(camera)
    m.position.y=2*h.water-camera.position.y
    camera.getWorldDirection(target)
    target.y*=-1
    m.lookAt(target.add(m.position))
    m.updateMatrixWorld()
    water.material.uniforms.mirrorVP.value.multiplyMatrices(m.projectionMatrix,m.matrixWorldInverse)
    for(const obj of omitted) if(obj.visible){hidden.push(obj);obj.visible=false}
    u.reflected.value=true
    renderer.setRenderTarget(mirror)
    renderer.render(scene,m)
    renderer.setRenderTarget(null)
    while(hidden.length) hidden.pop().visible=true
    u.reflected.value=false
  }
}
