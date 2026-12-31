import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createAtmosphere, routeWeatherAt } from '../src/atmosphere.js'
import { challengeDirector, distanceAtTime } from '../src/difficulty.js'
import { forestModel, forestProfileAt } from '../src/forest-models.js'
import { segmentLength } from '../src/trail.js'
import { expeditionRegions, regionAtDistance } from '../src/expedition.js'
import { plantBatch, showBatch } from '../src/grove-visibility.js'

test('fronts are seekable by seed, with no southern snow or mountain downpours', () => {
  const histories = new Set()
  for (let seed=1;seed<=48;seed++) {
    const history = []
    for (let i=0;i<45;i++) {
      const time = 27*i
      const { from, to, blend } = routeWeatherAt(time,seed)
      if (i) assert.equal(from,routeWeatherAt(time-.001,seed).to)
      assert.equal(blend,0)
      assert.equal(routeWeatherAt(time+26,seed).blend,1)
      if (time<335) assert.equal(to.snow,0)
      if (time>=405) assert.equal(to.rain,0)
      assert.deepEqual(routeWeatherAt(time,seed),{ from,to,blend })
      history.push(to.name)
    }
    histories.add(history.join('/'))
  }
  assert.equal(histories.size,48)
})

test('all skies, sunlight, fog, precipitation and water stay continuous at signs and fronts', () => {
  const scene = new T.Scene()
  const sky = createAtmosphere(scene)
  function sample(t) {
    const a = sky.update(t,t,.68,distanceAtTime(t,challengeDirector),'route',null,0,31)
    return [...a.sky,...a.zenith,...a.light,...a.sun,...a.waterTint,...a.waterProfile,
      a.direct,a.cloud,a.mist,a.frost,a.wind,a.rain,a.snow,scene.fog.density,
      ...scene.children.filter(o=>o.isLight).map(o=>o.intensity)]
  }
  const times = Array.from({length:26},(_,i)=>(i+1)*27)
  for (const r of expeditionRegions.slice(1)) times.push(r.seconds-6,r.seconds,r.seconds+6)
  for (const t of times.concat(450)) {
    const left = sample(t-.001), right = sample(t+.001)
    assert.ok(left.every((v,i)=>Math.abs(v-right[i])<.002),String(t))
  }
  sample(5)
  assert.ok(scene.children.filter(o=>o.isPoints||o.isLineSegments).every(o=>!o.visible))
})

test('turns restore every planted transform and tint, including after an empty view and LOD change', () => {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),3)
  for (let i=0;i<3;i++) {
    mesh.setMatrixAt(i,new T.Matrix4().makeTranslation((i-1)*10,0,-4))
    mesh.setColorAt(i,new T.Color(i/3,.5,.1))
  }
  const original = mesh.instanceMatrix.array.slice()
  const colors = mesh.instanceColor.array.slice()
  plantBatch(mesh)
  const camera = new T.PerspectiveCamera(55,.5,.1,30)
  const frustum = new T.Frustum().setFromProjectionMatrix(camera.projectionMatrix)
  const offset = new T.Vector3()
  showBatch(mesh,frustum,offset,true)
  assert.equal(mesh.count,1)
  assert.equal(mesh.instanceMatrix.array[12],0)
  const version = mesh.instanceMatrix.version
  showBatch(mesh,frustum,offset,true)
  assert.equal(mesh.instanceMatrix.version,version)
  showBatch(mesh,frustum,offset.set(40,0,0),true)
  assert.equal(mesh.count,0)
  mesh.geometry = new T.BoxGeometry(24,1,1)
  showBatch(mesh,frustum,offset.set(0,0,0),true,2)
  assert.equal(mesh.count,2)
  showBatch(mesh,frustum,offset,true)
  assert.equal(mesh.count,3)
  assert.deepEqual(mesh.instanceMatrix.array,original)
  assert.deepEqual(mesh.instanceColor.array,colors)
})

test('mixed fringes preserve the cap on both edges of the Ozark valley', () => {
  const start = Math.floor(expeditionRegions[4].marker/segmentLength)
  const end = Math.ceil(expeditionRegions[5].marker/segmentLength)
  for (let tile=start;tile<=end;tile++) {
    const territory = regionAtDistance((tile+.5)*segmentLength).key
    if (territory==='ozark') {
      const outer = forestProfileAt(territory,tile)[1]
      assert.ok(forestModel(outer,true,(tile+1)%2,true).index.count/3<=400)
    }
  }
  assert.deepEqual(forestProfileAt('timber',start-1),['whiteOak','bottomlandOak'])
  assert.deepEqual(forestProfileAt('farm',end),['hickory','cottonwood'])
})
