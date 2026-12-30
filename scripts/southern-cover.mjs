// node scripts/southern-cover.mjs /path/to/2111dd9
// Approximate submitted canopy coverage, before alpha test and depth rejection.
// Portrait, Balanced, rest poses. No estimate of actual shaded samples or GPU time.
import * as T from 'three'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { cameraLayout, newCameraState, updateFollow } from '../src/camera.js'
import { distanceAtTime, challengeDirector } from '../src/difficulty.js'
import { centerAt, segmentLength } from '../src/trail.js'
import { fitGrove } from '../src/canopy.js'
import { cypressModel } from '../src/cypress-models.js'

function clip(poly,axis,sign) {
  const result=[]
  let a=poly.at(-1)
  for (const b of poly) {
    if ((sign*a[axis]>1)!==(sign*b[axis]>1))
      result.push(a.clone().lerp(b,(sign-a[axis])/(b[axis]-a[axis])))
    if (sign*b[axis]<=1) result.push(b)
    a=b
  }
  return result
}

function footprint(shape,matrix) {
  const p=shape.attributes.position, uv=shape.attributes.uv, faces=shape.index.array
  const points=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(matrix))
  let area=0
  for(let i=0;i<faces.length;i+=3) {
    const a=faces[i]
    if (uv.getX(a)>=0 && uv.getX(a)<.055 && uv.getY(a)>=.90) continue
    let poly=[points[a],points[faces[i+1]],points[faces[i+2]]]
    // Reject geometry crossing the camera plane. The rooted banks are beyond
    // the edge of the portrait field at this range.
    if(poly.some(v=>Math.abs(v.z)>1)) continue
    for(const axis of ['x','y']) for(const sign of [-1,1])
      if(poly.some(v=>sign*v[axis]>1)) poly=clip(poly,axis,sign)
    let sum=0
    for(let j=0;j<poly.length;j++) {
      const u=poly[j],v=poly[(j+1)%poly.length]
      sum+=u.x*v.y-u.y*v.x
    }
    area+=Math.abs(sum)/8
  }
  return area
}

async function survey(root,seed) {
  const {buildTile}=await import(pathToFileURL(resolve(root,'src/terrain-geometry.js')))
  const tiles=new Map()
  const layout=cameraLayout(320/568),rig=newCameraState()
  const camera=new T.PerspectiveCamera(layout.fov,320/568,.1,190)
  const view=new T.Matrix4(), model=new T.Object3D()
  const frames=[]
  for(let tick=0;tick<60*60;tick++) {
    const d=distanceAtTime(tick/60,challengeDirector)
    updateFollow(rig,layout,d,0,1/60,true)
    if(tick<30*60 || tick%60) continue
    camera.position.set(rig.x+centerAt(d),rig.y,rig.z-d)
    camera.lookAt(rig.tx+centerAt(d),rig.ty,rig.tz-d)
    camera.updateMatrixWorld()
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    let area=0, detailed=0, compact=0
    const tile=Math.floor(d/segmentLength)
    for(let j=tile-1;j<tile+6;j++) {
      if(!tiles.has(j)) tiles.set(j,buildTile(j,seed))
      const {territory,trees}=tiles.get(j)
      if(territory!=='cypress') continue
      for(let i=0;i<trees.length;i+=7) {
        const far=trees[i+6]
        if(j*segmentLength-d>=86+(far?19:-9)) continue
        if(far) compact++
        else detailed++
        const h=trees[i+3]
        const shape=cypressModel(far ? 2 : j%2)
        model.position.fromArray(trees,i)
        model.rotation.set(.035*Math.sin(i),trees[i+4],.044*Math.cos(i/7*1.91))
        const spread=fitGrove(j,model.position,h,h*(.81+i/7%5*.093),shape)
        model.scale.set(spread,h,spread)
        model.position.x+=centerAt(j*segmentLength)
        model.position.z-=j*segmentLength
        model.updateMatrix()
        area+=footprint(shape,view.clone().multiply(model.matrix))
      }
    }
    frames.push({time:tick/60,area:+area.toFixed(3),detailed,compact})
  }
  return frames
}

const result=[]
for(const seed of [7,17]) result.push({seed,before:await survey(process.argv[2],seed),after:await survey('.',seed)})
console.log(JSON.stringify(result,null,2))
