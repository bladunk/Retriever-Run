import * as T from 'three'
import { createLivingWilderness, encounterPose } from '../../src/living-wilderness.js'
import { fieldSpecies } from '../../src/wildlife-catalog.js'
import { placeOnTrail } from '../../src/trail.js'
import { speedAtTime } from '../../src/difficulty.js'

const renderer = new T.WebGLRenderer({ canvas:document.querySelector('canvas'), antialias:true })
renderer.setSize(500,300,false)
const scene = new T.Scene()
const sun = new T.DirectionalLight(0xffedd5,2)
sun.position.set(3,5,-4)
const sky = new T.HemisphereLight(0xe4f6ff,0xe2c4ac,1.9)
const floor = new T.Mesh(new T.PlaneGeometry(300,300),new T.MeshLambertMaterial())
floor.rotation.x = -Math.PI/2
scene.add(floor,sky,sun)
scene.background = new T.Color()
const camera = new T.PerspectiveCamera(31,5/3,.01,200)
const update = createLivingWilderness(scene,()=>{},()=>{})
const target = new T.Vector3()
let preview
const controls = Object.fromEntries([...document.querySelectorAll('[id]')].map(node=>[node.id,node]))
for (const animal of Object.values(fieldSpecies)) controls.species.add(new Option(animal.name,animal.id))

window.study = function({id,action='Profile',time=0,angle=68,zoom=1,dusk=false,detail=2,rig=false}) {
  const flock = action === 'Migration'
  if (flock) id='crane'
  const animal = fieldSpecies[id]
  const {family,size} = animal
  const ground = ['deer','moose','alligator','pheasant'].includes(id)
  const open = flock || !ground && (action==='Flight'||['goose','raptor','crane'].includes(family))
  const trigger = ({deer:41,moose:50,alligator:30,pheasant:40,mallard:28})[id] ?? 24
  const start = action==='Profile' ? .67 : action==='Flight'?-1:ground?1:1.96
  const ahead = flock ? 65 : open ? 40 : trigger + speedAtTime(10)*start
  const key=id+action+detail+rig
  if (preview?.id!==key) preview={id:key,species:id,distance:200,lateral:8,height:open?6:0,count:flock?39:1,
    kind:ground?'studio':open?'open':family==='wader'?'bank':'water',seed:31,previewElapsed:10,previewClock:time,migration:flock}
  const event=preview
  event.previewClock=action==='Profile'?0:time
  const pose=encounterPose(event,animal,ahead,time,0,{})
  const origin=event.distance-ahead
  placeOnTrail(target,event.distance+pose.along,pose.lateral,origin)
  if (flock) target.x+=6
  target.y=pose.height+size*({deer:.41,moose:.55,alligator:.13}[id] ?? .04)
  // The authored airborne clips lift the breast above the rig's foot origin.
  // Keep the same lens, but re-center for that offset once the rig is ready.
  const aboveFeet = open ? ({mallard:.48,eagle:.74}[id] ?? 0) : 0
  const radius=(flock?62:size*(open||action==='Approach'&&!ground||id==='pheasant'?2.79 : id==='moose'?2.54 : id==='deer'?2.14 : 1.78))/zoom
  const theta=pose.yaw+angle*Math.PI/180
  camera.position.set(Math.sin(theta),flock ? .15 : .24,Math.cos(theta)).multiplyScalar(radius).add(target)
  camera.lookAt(target)
  camera.updateMatrixWorld()
  floor.visible=!open
  floor.position.y=id==='alligator' ? .30 : family==='wader' ? .14 : 0
  floor.material.color.set(ground&&id!=='alligator'?0x778063:0x477781)
  scene.background.set(dusk?0xad7963:0xaac5c9)
  sun.intensity=dusk?1:2
  sky.intensity=dusk ? .85 : 1.9
  if(rig&&!flock) update.warmBreak(renderer,camera,'studio',detail,origin,[event])
  update(time,origin,detail,'studio',flock?[]:[event],camera,()=>{},rig,flock?event:null)
  const model=!!update.stamp()?.model
  if(model && aboveFeet) {
    camera.position.y+=aboveFeet*size
    camera.updateMatrixWorld()
  }
  renderer.render(scene,camera)
  const {calls,triangles}=renderer.info.render
  document.querySelector('output').value=(model?'Rig':'Procedural')+' · '+pose.state+' · '+calls+' draws · '+triangles+' tri'
  return {calls,triangles,state:pose.state,model}
}
let playing = true, last = performance.now(), seconds = 0
controls.pause.onclick=()=>{playing=!playing;controls.pause.textContent=playing?'Pause':'Play'}
controls.step.oninput=()=>{seconds=Number(controls.step.value)}
function animate(now) {
  if(playing) seconds=(seconds+(now-last)*.001*(controls.slow.checked ? .25 : 1))%4
  last=now
  controls.step.value=seconds
  window.study({id:controls.species.value,action:controls.action.value,time:seconds,
    angle:+controls.angle.value,zoom:+controls.zoom.value,dusk:controls.dusk.checked,rig:controls.rig.checked})
  requestAnimationFrame(animate)
}
if(!location.search.includes('manual')) animate(last)
