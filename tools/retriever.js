import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { createLabradorRig } from '../src/lab-rig.js'
import { gearAppearance } from '../src/kennel-material.js'
import { boydAppearance } from '../src/master-hunter.js'
import { defaultGear, kennelCatalog } from '../src/kennel-catalog.js'

const controls = document.querySelector('form')
const ui = controls.elements
const renderer = new T.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true })
renderer.setSize(600,400)
document.body.append(renderer.domElement)
const scene = new T.Scene()
scene.background = new T.Color(0x314744)
const clay = new T.MeshStandardMaterial({ color:0xbdbbb4, roughness:.94 })
const light = new T.DirectionalLight(0xffefd5,2)
light.position.set(4,5,-3)
scene.add(light,new T.HemisphereLight(0xfffaff,0xc1ab93,1.65),new T.GridHelper(40,80,0x809584,0x48615c))
const camera = new T.PerspectiveCamera(29,1.5,.05,70)
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const kit = {}
let breed
function dress() {
  const gear = gearAppearance(kit)
  if (breed === 'boyd') gear.coat = boydAppearance().coat
  rig.appearance(gear)
}
for (const [key,items] of Object.entries(kennelCatalog)) {
  const select = document.createElement('select')
  for (const item of items) select.add(new Option(item.name,item.id))
  select.name = key
  select.setAttribute('aria-label',key)
  controls.append(select)
  kit[key] = select.value
  select.onchange = () => {
    kit[key] = select.value
    if (rig) dress()
  }
}
const markers = ['FFL','FFR','FFBL','FFBR'].map(name => {
  const dot = new T.Mesh(new T.SphereGeometry(.037),new T.MeshBasicMaterial({depthTest:false}))
  dot.renderOrder = 5
  scene.add(dot)
  return {name,dot}
})
let expressionMesh, rig, skeleton, generation = 0
async function load(name) {
  const request = ++generation
  const candidate = name === 'candidate'
  const model = await loader.loadAsync(candidate ? './boyd/candidate.glb' : '../src/assets/'+name+'.glb')
  if (candidate) name = 'boyd'
  const next = createLabradorRig(model,name === 'labrador' ? 'lab' : name)
  if (request !== generation) return next.dispose()
  if (rig) {
    scene.remove(rig.root,skeleton)
    skeleton.dispose()
    rig.dispose()
  }
  rig = next
  expressionMesh = undefined
  rig.root.traverse(node => {
    if (node.morphTargetDictionary?.Blink != null) expressionMesh = node
  })
  ui.expression.disabled = !expressionMesh
  breed = name
  Object.assign(kit,defaultGear(name))
  for (const [key,items] of Object.entries(kennelCatalog)) {
    const select = ui[key]
    for (const [index,item] of items.entries()) {
      select.options[index].disabled = Boolean(item.breed && item.breed !== name)
    }
    select.value = kit[key]
  }
  ui.coat.disabled = breed === 'boyd'
  dress()
  skeleton = new T.SkeletonHelper(rig.root)
  scene.add(rig.root,skeleton)
  for (const m of markers) m.bone = rig.root.getObjectByName(m.name)
}
ui.dog.onchange = () => load(ui.dog.value)
await load(ui.dog.value)
function frame(time,dt,mode=ui.mode.value,angle=+ui.angle.value,distance=ui.face.checked?2.38:4.9,speed=+ui.speed.value) {
  const t = time % 2
  const jump = mode === 'jump' ? Math.max(0,(t-.4)/.92) : 0
  const airborne = jump > 0 && jump < 1
  const height = airborne ? 6.7*jump*(1-jump) : 0
  const sliding = mode === 'slide' ? T.MathUtils.clamp(Math.min(t-.38,1.32-t)*6,0,1) : 0
  const turn = mode === 'turn' ? Math.sin(time*6) : 0
  rig.root.position.y = 0
  rig.pose({ time,dt,ground:0,speed,stride:time*2*Math.PI*Math.min(2.86,1.84+(speed-11)*.061),
    idle:mode==='idle'||mode==='walk',gait:mode,airborne,jumpPhase:airborne?jump:0,
    landing:jump>=1?Math.exp(-14*(jump-1)):0,turn,lateralSpeed:turn*10,sliding,wet:+ui.wet.checked })
  if (expressionMesh && ui.expression.value !== 'Auto') {
    const weights = expressionMesh.morphTargetInfluences
    for (const key of ['Blink','Pant'])
      weights[expressionMesh.morphTargetDictionary[key]] = Number(ui.expression.value === key)
  }
  scene.overrideMaterial = ui.clay.checked ? clay : null
  rig.root.position.y += height
  rig.root.updateMatrixWorld()
  skeleton.visible = ui.bones.checked
  for (const {dot,bone} of markers) {
    dot.visible = skeleton.visible
    bone.getWorldPosition(dot.position)
    dot.material.color.setHex(dot.position.y < .1 ? 0x63ff92 : 0xff9255)
  }
  light.intensity = +ui.sun.value
  const a = angle*Math.PI/180
  const y = (distance<4?1.23:.82)+height*.87
  const close = distance < 4
  const targetZ = close ? -.98 : 0
  const radius = close ? distance - .94 : distance
  camera.position.set(radius*Math.sin(a),y+(close ? .18 : .46)+Number(ui.elevation.value),targetZ+radius*Math.cos(a))
  camera.lookAt(0,y,targetZ)
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
}
window.review = {load,frame,markers,renderer,get rig(){return rig}}
let time=0, last=performance.now()
ui.step.onclick = () => {
  ui.rate.value = 0
  time += 1/60
  frame(time,1/60)
}
ui.view.onchange = () => { ui.angle.value = ui.view.value }

function tick(now) {
  const dt = Math.min(.05,(now-last)/1000)*ui.rate.value
  last=now
  time+=dt
  frame(time,dt)
  requestAnimationFrame(tick)
}
if (!location.search) requestAnimationFrame(tick)
