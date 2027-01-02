import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Scene, Matrix4 } from 'three'
import { speedAtTime } from '../src/difficulty.js'
import { expeditionRegions } from '../src/expedition.js'
import { fieldSpecies } from '../src/wildlife-catalog.js'
import { createLivingWilderness, encounterPose } from '../src/living-wilderness.js'
import { createEncounterArt } from '../src/wildlife-art.js'
import { terrainElevation } from '../src/landforms.js'
import { createDivingFlocks } from '../src/wildlife.js'
import { diveFrame } from '../src/dive.js'

const water = { kind:'water', distance:602, lateral:7.6, height:-.55, seed:31 }
function sample(id, seconds, event=water) {
  const trigger=({mallard:28,heron:31})[id]??24
  return encounterPose(event,fieldSpecies[id],trigger-seconds*speedAtTime(55),55,0,{})
}

test('water approaches slow down, meet the surface and leave without a position step', () => {
  for (const id of ['mallard','green-teal','canvasback','pintail','wood-duck']) {
    const at=t=>sample(id,t)
    assert.equal(at(-1.7).state,'landing')
    assert.equal(at(-1.05).splash,1)
    assert.ok(at(-1.6).along-at(-1.8).along > at(-1.05).along-at(-1.25).along)
    assert.equal(at(-.5).state,'swim')
    assert.ok(at(-.5).height-water.height<fieldSpecies[id].size*.13)
    for (const t of [-1.05,0]) {
      const a=at(t-.0001), b=at(t+.0001)
      assert.ok(Math.hypot(a.along-b.along,a.lateral-b.lateral,a.height-b.height)<.001,id)
    }
    assert.ok(at(.15).splash>0)
    assert.equal(at(.9).wake,0)
    assert.ok(at(1).height>water.height+1)
  }
  assert.ok(sample('canvasback',.32).height<sample('mallard',.32).height)
})

test('bank elevation is below the water plane and motion uses the right support', () => {
  const bank={...water,kind:'bank',height:-.69}
  for(const id of ['egret','heron']) {
    const standing=sample(id,-1,bank)
    assert.equal(standing.state,'wade')
    assert.ok(Math.abs(standing.surface+.55)<1e-6)
    assert.ok(standing.height>standing.surface)
    assert.equal(sample(id,1,bank).state,'powered')
  }
  for(const id of ['deer','moose','alligator']) {
    for(let ahead=55;ahead>=0;ahead-=2) {
      const pose=encounterPose(bank,fieldSpecies[id],ahead,55,0,{})
      const ground=terrainElevation(bank.distance+pose.along,pose.lateral)
      assert.ok(pose.height>=ground)
      if(id==='alligator') assert.ok(pose.height+fieldSpecies[id].size*.18>pose.surface)
      else assert.ok(Math.abs(pose.height-ground-pose.bounce)<1e-6)
    }
  }
})

test('all subjects have finite indexed or triangle geometry with disposable local buffers', () => {
  for(const animal of Object.values(fieldSpecies)) for(const compact of [false,true]) {
    const art=createEncounterArt(animal,3,compact,'water')
    let disposed=0
    const parts=art.root.children.length
    for(const mesh of art.root.children) {
      const g=mesh.geometry
      const n=g.attributes.position.count
      for(const attr of Object.values(g.attributes)) {
        assert.equal(attr.count,n)
        assert.ok(attr.array.every(Number.isFinite),animal.id)
      }
      if(g.index) assert.ok(g.index.array.every(i=>i<n))
      g.addEventListener('dispose',()=>disposed++)
    }
    art.dispose()
    assert.equal(disposed,parts)
  }
})

test('Dakota and Manitoba flights are bounded and never sound or credit a discovery',()=>{
  const scene=new Scene()
  const update=createLivingWilderness(scene,assert.fail,assert.fail)
  const camera=new PerspectiveCamera(115,1,.1,300)
  for(const [region,offset] of [[9,358],[10,492]]) {
    const distance=expeditionRegions[region].marker+offset
    for(let frame=0;frame<25;frame++) {
      update(region*30+frame/10,distance-85+frame*2,2,'running',[],camera,assert.fail,false)
      assert.equal(update.active(),26)
      assert.equal(update.migration().recorded,false)
      for(const mesh of scene.children[0].children) {
        assert.ok(mesh.count<=mesh.instanceMatrix.count)
        assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
      }
    }
    update(region*30+3,distance+121,2,'running',[],camera,assert.fail,false)
    assert.equal(scene.children.length,0)
  }
})

test('dive rendering stays on the solver presentation track through both cues and exit',()=>{
  const scene=new Scene(), draw=createDivingFlocks(scene)
  const goose={type:'goose',lead:true,distance:580,direction:1,lane:-1,flightSpeed:18}
  const actual=new Matrix4()
  for(const low of [true,false]) for(const age of [-3,-2.35,-.46,0,.3,1.7]) {
    const distance=goose.distance+age*goose.flightSpeed
    draw([goose],distance,12+age,low)
    assert.equal(scene.children[0].count,low?3:5)
    for(let i=0;i<scene.children[0].count;i++) {
      scene.children[0].getMatrixAt(i,actual)
      const {x,y,z}=diveFrame({},goose,distance,distance,i)
      assert.ok(Math.hypot(actual.elements[12]-x,actual.elements[13]-y,actual.elements[14]-z)<.00001)
    }
  }
})

test('alligator shoulder joints stay below the back through a full paddle cycle',()=>{
  const scene=new Scene()
  const update=createLivingWilderness(scene,()=>{},()=>{})
  const camera=new PerspectiveCamera()
  const event={...water,kind:'studio',id:'swim',species:'alligator',height:0,count:1,previewElapsed:10}
  const matrix=new Matrix4()
  for(let i=0;i<=90;i++) {
    event.previewClock=i/30
    update(i/30,event.distance-30,2,'studio',[event],camera,()=>{},false)
    const legs=scene.children[0].children.find(part=>part.instanceMatrix.count===4)
    assert.equal(legs.count,4)
    for(let j=0;j<4;j++) {
      legs.getMatrixAt(j,matrix)
      assert.ok(matrix.elements[13]<.30,'joint cleared the water')
    }
  }
})
