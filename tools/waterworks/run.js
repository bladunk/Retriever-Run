import * as T from 'three'
import { loadLabrador } from '../../src/lab.js'
import { sites, site, scenery } from './habitat.js'
import { materials } from './scenery.js'
import { buffers, bake, reflectionPass } from './passes.js'
import { defaultReflection, surface } from './surface.js'
import { runner } from './runner.js'

const $=q=>document.querySelector(q)
const params=new URLSearchParams(location.search)
const capture=params.has('capture')
for(const [key,h] of Object.entries(sites)) $('#scene').add(new Option(h.title,key))
for(const control of document.querySelectorAll('select')){
  control.value=params.get(control.id)
  if(!control.value) control.value=control.id==='tier'?'ultra':control.options[0].value
  control.onchange=()=>{params.set(control.id,control.value);location.search=params}
}
const h=site($('#scene').value,$('#tier').value)
const mode=$('#mode').value==='auto'?defaultReflection(h):$('#mode').value
if(!h.marsh){
  if($('#shot').value==='paws') $('#shot').value='follow'
  $('#shot').lastElementChild.remove()
}
const canvas=$('canvas')
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#load').textContent='Waiting for WebGL recovery…'})
canvas.addEventListener('webglcontextrestored',()=>location.reload())
start().catch(error=>{$('#load').textContent=error.message;console.error(error);window.failure=String(error)})

async function start(){
  const startTime=performance.now()
  const renderer=new T.WebGLRenderer({canvas,antialias:h.high,preserveDrawingBuffer:capture})
  renderer.info.autoReset=false
  const gl=renderer.getContext(), debug=gl.getExtension('WEBGL_debug_renderer_info')
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(50,1,.08,810)
  scene.fog=new T.FogExp2(h.mist,h.air*.58)
  const targets=buffers(h,mode)
  const {mirror}=targets
  const [{make,uniforms:u},rig]=await Promise.all([materials(h,targets.shadow),loadLabrador()])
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
  const features=await scenery(h,add)
  add(new T.SphereGeometry(580,32,24),'SKY').renderOrder=10
  u.dog.value.set(999,999,999)
  const setup=bake(renderer,scene,h,u,targets)
  const actor=runner(scene,rig,h,u)
  const g=new T.PlaneGeometry(438,352,mode==='main'?480:1,mode==='main'?384:1)
    .rotateX(-Math.PI/2).translate(0,h.water,-110)
  const material=mode==='main'?await (await import('./baseline.js')).baseline(h,g,u):
    surface(h,u,{...targets,...features,contacts:actor.contacts})
  const water=new T.Mesh(g,material)
  scene.add(water)
  const reflect=mirror&&reflectionPass(renderer,scene,h,u,water,actor,mirror,mode)
  let yaw=0,pitch=0,time=0,reflectionCalls=0,reflectionTriangles=0
  function resize(){
    const ratio=Math.min(devicePixelRatio,h.dpr,Math.sqrt(h.budget/(innerWidth*innerHeight)))
    renderer.setSize(Math.round(innerWidth*ratio),Math.round(innerHeight*ratio),false)
    const scale=h.high?.75:.43
    mirror?.setSize(Math.ceil(canvas.width*scale),Math.ceil(canvas.height*scale))
    camera.aspect=canvas.width/canvas.height
  }
  resize()
  function render(t,shot=$('#shot').value){
    renderer.info.reset()
    actor.frame(camera,shot,t)
    camera.rotateY(yaw)
    camera.rotateX(pitch)
    camera.updateMatrixWorld()
    u.time.value=t
    if(mode==='main') material.uniforms.waterClock.value=t
    if(reflect){
      reflect(camera)
      reflectionCalls=renderer.info.render.calls
      reflectionTriangles=renderer.info.render.triangles
    }
    renderer.render(scene,camera)
  }
  const pixel=new Uint8Array(4)
  const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
  render(0)
  sync()
  const initMs=performance.now()-startTime
  function resources(){
    const shader=renderer.properties.get(material).currentProgram
    const shaders=[shader.vertexShader,shader.fragmentShader].map(sh=>({
      compiled:gl.getShaderParameter(sh,gl.COMPILE_STATUS),log:gl.getShaderInfoLog(sh)
    }))
    const maps=new Set()
    scene.traverse(obj=>{
      for(const texture of Object.values(obj.material||{})) if(texture?.isTexture) maps.add(texture)
    })
    for(const {value} of Object.values({...u,...material.uniforms}))
      if(value?.isTexture&&!value.isRenderTargetTexture&&!value.isDepthTexture) maps.add(value)
    let mapBytes=0,targetBytes=0
    for(const map of maps){
      const {width,height}=map.image
      mapBytes+=Math.ceil(width*height*(map.format===T.RedFormat?1:4)*(map.generateMipmaps?4/3:1))
    }
    for(const rt of Object.values(targets)) if(rt)
      targetBytes+=rt.width*rt.height*8*(rt.isWebGLCubeRenderTarget?6:1)
    return {mapBytes,targetBytes,shaders,
      activeUniforms:gl.getProgramParameter(shader.program,gl.ACTIVE_UNIFORMS),
      imagesAndModels:performance.getEntriesByType('resource')
        .filter(r=>/\.(webp|glb)(\?|$)/.test(r.name)&&!r.name.includes('?import'))
        .map(r=>[r.name.split('/').pop(),r.decodedBodySize])}
  }
  const info=()=>({
    ...resources(),
    scene:h.name,tier:h.tier,mode,seed:7,distance:h.start,viewport:[canvas.width,canvas.height],
    renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
    userAgent:navigator.userAgent,initMs,setup,...renderer.info.memory,programs:renderer.info.programs.length,
    draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,
    reflectionCalls,reflectionTriangles,extraPasses:mirror?1:0,error:gl.getError()
  })
  function bench(){
    const samples=[], before={...renderer.info.memory,programs:renderer.info.programs.length}
    for(let i=0;i<14;i++){
      const start=performance.now()
      render(i*.31)
      sync()
      if(i>=2) samples.push(+(performance.now()-start).toFixed(2))
    }
    return {...info(),before,samples}
  }
  window.waterworks={info,bench,frame(t,shot){render(t,shot);return canvas.toDataURL('image/jpeg',.96)}}
  $('#load').textContent=''
  window.addEventListener('pagehide',e=>{
    if(e.persisted) return
    renderer.setAnimationLoop(null)
    rig.dispose()
    actor.lab.clear()
    scene.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose();if(obj.isInstancedMesh)obj.dispose()})
    for(const uniform of Object.values({...u,...material.uniforms})) if(uniform.value?.isTexture) uniform.value.dispose()
    for(const buffer of Object.values(targets)) buffer?.dispose()
    renderer.dispose()
  })
  if(capture){ window.onresize=resize; return }
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
  let dirty=true
  const toggle=()=>{$('#toggle').textContent=playing?'Pause':'Play'}
  toggle()
  $('#toggle').onclick=()=>{playing=!playing;toggle()}
  $('#seek').oninput=e=>{time=e.target.value*1;dirty=true}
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
    $('#seek').value=time
    $('output').textContent=time.toFixed(2)+" s"
  })
}
