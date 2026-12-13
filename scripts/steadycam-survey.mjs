// Pass a copy of the baseline src directory, containing camera.js and trail.js.
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { distanceAtTime, challengeDirector } from '../src/difficulty.js'
import * as candidate from '../src/camera.js'
const baseline = await import(pathToFileURL(resolve(process.argv[2], 'camera.js')))
function measure(api, comfort, fps, aspect) {
  const rig = api.newCameraState(), layout = api.cameraLayout(aspect)
  let peakSpeed=0, peakAcceleration=0, peakAt, travel=0, prev
  for (let i=0;i<=450*fps;i++) {
    const time=i/fps
    const old=rig.heading
    api.updateFollow(rig,layout,distanceAtTime(time,challengeDirector),0,1/fps,comfort)
    if (old===null) continue
    const speed=(rig.heading-old)*fps*180/Math.PI
    const acceleration=Math.abs(speed-prev)*fps
    if (acceleration>peakAcceleration) {
      peakAcceleration=acceleration
      peakAt=time
    }
    peakSpeed=Math.max(peakSpeed,Math.abs(speed))
    travel+=Math.abs(speed)/fps
    prev=speed
  }
  return {peakSpeed,peakAcceleration,peakAt,travel}
}
const rows=[]
for(const comfort of [true,false]) for(const fps of [30,60]) for(const aspect of [390/844,844/390]) {
  rows.push({comfort,fps,aspect,before:measure(baseline,comfort,fps,aspect),after:measure(candidate,comfort,fps,aspect)})
}
console.log(JSON.stringify(rows,null,2))
