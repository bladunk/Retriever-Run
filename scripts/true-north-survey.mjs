// Pass the pre-Steadycam and merged Wildcard src directories.
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { Vector3, PerspectiveCamera } from 'three'
import { distanceAtTime, challengeDirector } from '../src/difficulty.js'

const degrees = 180/Math.PI
const round = value => +value.toFixed(4)
const sample = new Vector3()
function measure(camera, trail, comfort, aspect, name) {
  const state = camera.newCameraState(), layout = camera.cameraLayout(aspect)
  const view = new PerspectiveCamera(layout.fov,aspect,.1,1200)
  let travel=0, rate=0, axis=0, peak=0, total=0, outside=0, targets=0
  const turns=[]
  let peakAnchorErrorM=0, peakDistantSweep=0, lastBearing, previousRadius
  // Reproject the middle of the 217 m southern silhouette, then a
  // 510 m northern ridge, using the transforms in each checkout.
  // Take only adjacent samples in the same layer.
  const boundary = distanceAtTime(390,challengeDirector)
  for (let i=0;i<=27000;i++) {
    const time=i/60, distance=distanceAtTime(time,challengeDirector)
    const previous = state.heading
    camera.updateFollow(state,layout,distance,0,1/60,comfort)
    const yaw = state.heading
    const change = i ? degrees*(yaw-previous) : 0
    const error = Math.abs(yaw-trail.headingAt(distance))*degrees
    const radius = time<60 ? 217 : time>=420 ? 510 : undefined
    if (radius) {
      const gain = radius===217 && name!=='north' ? .62 : 1
      const worldX = trail.centerAt(distance)
      const x = -gain*worldX + (radius===510 ? -22 : 0)
      const z = radius===510 ? 32*Math.tanh((distance-boundary)/1550) : 0
      const bearing = yaw + Math.atan2(x-state.x,radius-z+state.z)
      peakAnchorErrorM = Math.max(peakAnchorErrorM,Math.abs((1-gain)*worldX))
      if (radius===previousRadius) peakDistantSweep = Math.max(peakDistantSweep, Math.abs(bearing-lastBearing)*degrees*60)
      previousRadius = radius
      lastBearing = bearing
    }
    travel += Math.abs(change)
    rate = Math.max(rate,Math.abs(change*60))
    axis = Math.max(axis,Math.abs(state.x*Math.cos(yaw)-state.z*Math.sin(yaw)))
    peak = Math.max(peak,error)
    total += error
    if (i%30===0 && time>=38.5 && time<=45.5)
      turns.push({time,path:round(trail.headingAt(distance)*degrees),view:round(yaw*degrees),yawDegS:round(60*change)})
    if (i%6===0) {
      view.position.set(state.x,state.y,state.z)
      view.lookAt(state.tx,state.ty,state.tz)
      view.updateMatrixWorld()
      for (const x of [-2.3,0,2.3]) for (const ahead of [6,12,24,36]) {
        trail.placeOnTrail(sample,distance+ahead,x,distance)
        sample.y = .035
        sample.project(view)
        if (Math.max(Math.abs(sample.x),Math.abs(sample.y),Math.abs(sample.z))>1) outside++
        targets++
      }
    }
  }
  return {comfort,aspect,samples:27001,meanErrorDeg:round(total/27001),peakErrorDeg:round(peak),
    peakAxisM:round(axis),peakAnchorErrorM:round(peakAnchorErrorM),peakDistantSweepDegS:round(peakDistantSweep),yawTravelDeg:round(travel),peakYawDegS:round(rate),outside,targets,
    turns:comfort && aspect<1 ? turns : undefined}
}
const results={}
for (const [name,dir] of Object.entries({original:process.argv[2],steadycam:process.argv[3],north:'src'})) {
  const api = await import(pathToFileURL(resolve(dir,'camera.js')))
  const trail = await import(pathToFileURL(resolve(dir,'trail.js')))
  const rows=results[name]=[]
  for (const comfort of [true,false]) for (const aspect of [390/844,844/390])
    rows.push(measure(api,trail,comfort,aspect,name))
}
console.log(JSON.stringify(results,null,2))
