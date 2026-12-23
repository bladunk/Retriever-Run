import * as T from 'three'
import { cameraLayout, newCameraState, updateFollow } from '../../src/camera.js'
import { headingAt } from '../../src/trail.js'
import { loadLabrador } from '../../src/lab.js'
import { habitat,places,tiers,terrain } from './habitats.js'
import { populate } from './life.js'
import { materials } from './light.js'

const $=q=>document.querySelector(q)
const params=new URLSearchParams(location.search)
const key=Object.hasOwn(places,params.get('scene'))?params.get('scene'):'ozark'
const tier=Object.hasOwn(tiers,params.get('tier'))?params.get('tier'):'experimental'
const capture=params.has('capture')
const h=habitat(key,tier)
for(const [id,value] of [['scene',key],['tier',tier]]){
  const control=$('#'+id)
  control.value=value
  control.onchange=()=>{params.set(id,control.value);location.search=params}
}
const canvas=$('canvas')
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#load').textContent='Waiting for WebGL recovery…'})
canvas.addEventListener('webglcontextrestored',()=>location.reload())
start().catch(error=>{$('#load').textContent=error.message;console.error(error)})

async function start(){
  const renderer=new T.WebGLRenderer({canvas,antialias:tier==='experimental',preserveDrawingBuffer:capture})
  renderer.info.autoReset=false
  const gl=renderer.getContext(), debug=gl.getExtension('WEBGL_debug_renderer_info')
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(50,1,.12,810)
  const reflectionCamera=new T.PerspectiveCamera()
  const mirror=!h.farm&&h.reflection?new T.WebGLRenderTarget(1,1):null
  const depth=new T.WebGLRenderTarget(h.shadow,h.shadow,{depthTexture:new T.DepthTexture(h.shadow,h.shadow)})
  const [{make,uniforms:u,sun},rig]=await Promise.all([materials(h,depth,mirror),loadLabrador()])
  const cache=new Map()
  function add(g,kind,count){
    const id=kind+!!g.attributes.color
    if(!cache.has(id)) cache.set(id,make(kind,!!g.attributes.color))
    const mat=cache.get(id)
    const mesh=count?new T.InstancedMesh(g,mat,count):new T.Mesh(g,mat)
    scene.add(mesh)
    mesh.name=kind
    return mesh
  }
  terrain(h,add)
  await populate(h,add)
  // Static shadow bake, including the cutout silhouettes. Avoid drawing the
  // player into a fixed texture as it would leave a ghost at the origin.
  const lightCam=new T.OrthographicCamera(-69,69,69,-69,1,300)
  const focus=new T.Vector3(h.center(40),3,-40)
  lightCam.position.copy(focus).addScaledVector(sun,148)
  lightCam.lookAt(focus)
  lightCam.updateMatrixWorld()
  u.lightVP.value.multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse)
  const opaque=new T.MeshDepthMaterial({side:T.DoubleSide})
  const cutout=new T.MeshDepthMaterial({side:T.DoubleSide,alphaMap:null,map:u.sprays.value,alphaTest:.31})
  const originals=scene.children.map(obj=>obj.material)
  scene.children.forEach(obj=>{obj.material=obj.name==='LEAF'?cutout:opaque})
  renderer.setRenderTarget(depth)
  renderer.render(scene,lightCam)
  const bakeTriangles=renderer.info.render.triangles
  renderer.setRenderTarget(null)
  scene.children.forEach((obj,i)=>{obj.material=originals[i]})
  opaque.dispose()
  cutout.dispose()

  const sky=add(new T.SphereGeometry(580,32,24),'SKY')
  sky.renderOrder=10
  const water=h.farm?null:add(new T.PlaneGeometry(438,352).rotateX(-Math.PI/2).translate(0,h.water,-110),'WATER')
  const lab=new T.Group()
  lab.add(rig.root)
  scene.add(lab,new T.HemisphereLight(0xfff5eb,0xba9579,1.48))
  const keyLight=new T.DirectionalLight(h.sun,2.06)
  keyLight.position.copy(sun)
  scene.add(keyLight)
  let layout, yaw=0,pitch=0, time=0
  const follow=newCameraState(), target=new T.Vector3()
  function resize(){
    const ratio=Math.min(devicePixelRatio,h.dpr,Math.sqrt(h.budget/(innerWidth*innerHeight)))
    renderer.setSize(Math.round(innerWidth*ratio),Math.round(innerHeight*ratio),false)
    mirror?.setSize(Math.ceil(canvas.width*h.reflection),Math.ceil(canvas.height*h.reflection))
    camera.aspect=canvas.width/canvas.height
    layout=cameraLayout(camera.aspect)
    camera.fov=layout.fov
    camera.updateProjectionMatrix()
  }
  resize()
  function render(t){
    renderer.info.reset()
    const s=t*12, distance=h.start+s, x=h.center(s)
    follow.heading=null
    updateFollow(follow,layout,distance,0,1/60,true)
    camera.position.set(x+follow.x,follow.y,follow.z-s)
    target.set(x+follow.tx,follow.ty,follow.tz-s)
    camera.lookAt(target)
    camera.rotateY(yaw)
    camera.rotateX(pitch)
    camera.updateMatrixWorld()
    const ground=h.height(x,s)
    lab.position.set(x,ground,-s)
    lab.rotation.y=headingAt(distance)
    lab.updateMatrixWorld()
    rig.pose({time:t,dt:1/24,ground,stride:t*13.2,airborne:false,jumpPhase:1,sliding:0,idle:false,turn:0,landing:0,speed:12})
    u.dog.value.copy(lab.position)
    u.time.value=t
    if(mirror){
      const m=reflectionCamera
      m.copy(camera)
      m.position.y=2*h.water-camera.position.y
      camera.getWorldDirection(target)
      target.y*=-1
      m.lookAt(target.add(m.position))
      m.updateMatrixWorld()
      u.mirrorVP.value.multiplyMatrices(m.projectionMatrix,m.matrixWorldInverse)
      water.visible=lab.visible=false
      u.reflected.value=true
      renderer.setRenderTarget(mirror)
      renderer.render(scene,m)
      renderer.setRenderTarget(null)
      water.visible=lab.visible=true
      u.reflected.value=false
    }
    renderer.render(scene,camera)
  }
  const info=()=>({
    scene:key,tier,seed:7,distance:h.start,viewport:[canvas.width,canvas.height],
    renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
    userAgent:navigator.userAgent,webgpu:!!navigator.gpu,
    ...renderer.info.memory,programs:renderer.info.programs.length,bakeTriangles,
    draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,error:gl.getError()
  })
  function bench(){
    const samples=[],pixel=new Uint8Array(4)
    for(let i=-2;i<8;i++){
      const start=performance.now()
      render((i+2)*.28)
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      if(i>=0) samples.push(+(performance.now()-start).toFixed(2))
    }
    return {...info(),samples}
  }
  window.horizon={info,bench,frame(t){render(t);return canvas.toDataURL('image/jpeg',.955)}}
  $('#load').textContent=''
  if(capture){ window.onresize=resize; return }
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
  let dirty=true
  const toggle=()=>{$('#toggle').textContent=playing?'Pause':'Play'}
  toggle()
  $('#toggle').onclick=()=>{playing=!playing;toggle()}
  $('#seek').oninput=e=>{time=e.target.value/12;dirty=true}
  window.onresize=()=>{resize();dirty=true}
  window.onkeydown=e=>{
    if(e.key.toLowerCase()==='h') document.body.classList.toggle('clean')
    if(e.code==='Space'&&e.target===document.body) $('#toggle').click()
  }
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId)) return
    yaw=T.MathUtils.clamp(yaw-e.movementX*.004,-1.18,1.18)
    pitch=T.MathUtils.clamp(pitch-e.movementY*.004,-.38,.59)
    dirty=true
  }
  canvas.ondblclick=()=>{yaw=pitch=0;dirty=true}
  let last=performance.now()
  renderer.setAnimationLoop(now=>{
    if(playing) time=(time+Math.min(.085,(now-last)/1000))%5
    last=now
    if(!playing&&!dirty) return
    dirty=false
    render(time)
    $('#seek').value=time*12
    $('output').textContent=Math.round(time*12)+' m'
  })
  window.addEventListener('pagehide',e=>{
    if(e.persisted) return
    renderer.setAnimationLoop(null)
    rig.dispose()
    scene.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose();if(obj.isInstancedMesh)obj.dispose()})
    for(const uniform of Object.values(u)) if(uniform.value?.isTexture) uniform.value.dispose()
    depth.dispose()
    mirror?.dispose()
    renderer.dispose()
  })
}
