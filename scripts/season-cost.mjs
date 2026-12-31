// Reconstruct the potential Balanced stand submissions at the recorded
// peaks. This isolates vegetation, not the full browser draw list. The
// reference camera tracks the middle lane with Comfort enabled.
import * as T from 'three'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { cameraLayout, newCameraState, updateFollow } from '../src/camera.js'
import { distanceAtTime, challengeDirector } from '../src/difficulty.js'
import { centerAt, segmentLength } from '../src/trail.js'
import { fitGrove } from '../src/canopy.js'
import { plantBatch, showBatch } from '../src/grove-visibility.js'

const load = name => import(pathToFileURL(resolve(process.argv[2], 'src', name+'.js')))
const { buildTile } = await load('terrain-geometry')
const { forestModel, forestProfileAt } = await load('forest-models')
const layout = cameraLayout(320/568)
const camera = new T.PerspectiveCamera(layout.fov,320/568,.1,190)
const frustum = new T.Frustum()
const dummy = new T.Object3D()
const material = new T.MeshBasicMaterial()
const white = new T.Color()
const costs = []

for (const [time,seed] of [[342.2,31],[368.2,31],[613,7]]) {
  const rig = newCameraState()
  for (let i=0;i<=time*60;i++) updateFollow(rig,layout,distanceAtTime(i/60,challengeDirector),0,1/60,true)
  const d = distanceAtTime(time,challengeDirector)
  camera.position.set(rig.x,rig.y,rig.z)
  camera.lookAt(rig.tx,rig.ty,rig.tz)
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const batches = []
  for (let tile=Math.floor(d/segmentLength)-1;tile*segmentLength-d<86;tile++) {
    const start = tile*segmentLength
    const offset = new T.Vector3(centerAt(start)-centerAt(d),0,d-start)
    const { trees,territory } = buildTile(tile,seed)
    const kinds = forestProfileAt(territory,tile)
    for (const [j,species] of kinds.entries()) {
      const geometry = forestModel(species,true,(tile+j)%2,j===1)
      const mesh = new T.InstancedMesh(geometry,material,26)
      mesh.count = 0
      for (let at=0;at<trees.length;at+=7) {
        if (trees[at+6]!==j) continue
        const n = at/7, h = trees[at+3]
        dummy.position.fromArray(trees,at)
        dummy.rotation.set(.035*Math.sin(at),trees[at+4],.044*Math.cos(n*1.91))
        const width = fitGrove(tile,dummy.position,h,h*(.81+n%5*.093),geometry)
        dummy.scale.set(width,h,width)
        dummy.updateMatrix()
        mesh.setMatrixAt(mesh.count,dummy.matrix)
        mesh.setColorAt(mesh.count++,white)
      }
      if (!mesh.count) continue
      mesh.position.copy(offset)
      mesh.updateMatrixWorld()
      if (!frustum.intersectsObject(mesh)) continue
      const faces = geometry.index.count/3
      const before = mesh.count*faces
      plantBatch(mesh)
      showBatch(mesh,frustum,offset,true)
      batches.push({ tile,species,before,after:mesh.count*faces })
    }
  }
  const total = key => batches.reduce((sum,batch)=>sum+batch[key],0)
  costs.push({ time,seed,distance:d,before:total('before'),after:total('after'),batches })
}
console.log(JSON.stringify(costs,null,2))
