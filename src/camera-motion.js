import { Vector3 } from 'three'
import { headingAt, laneWidth, placeOnTrail } from './trail.js'

const degrees = 180 / Math.PI
const delta = (a, b) => Math.atan2(Math.sin(a-b), Math.cos(a-b))

// Only created for ?perf=1. Use the actual rendered pose and presentation
// clock for yaw, game seconds for time spent on bends. Never retain entities.
export function createCameraMotion() {
  const point = new Vector3()
  let stats, last, elapsed, yaw, rate, direction, start, next
  function reset() {
    stats = { frames:0, gaps:0, peakYawDegS:0, peakAccelDegS2:0,
      peakAlignmentDeg:0, peakLateralM:0, bends:0, bendSeconds:0, peakDegPerM:0,
      turnTargetSamples:0, outsideFrame:0, recent:[] }
    last = rate = undefined
    direction = next = 0
  }
  reset()
  function sample(ms, time, distance, rig, camera, entities, comfort, diagnostics) {
    const dt = (ms-last)/1000
    if (dt === 0) return
    const continuous = dt > 0 && dt <= .25 && time >= elapsed
    if (!continuous && last !== undefined) stats.gaps++
    const speed = continuous ? delta(rig.heading,yaw)*degrees/dt : undefined
    const accel = speed !== undefined && rate !== undefined ? (speed-rate)/dt : undefined
    const lateral = rig.x*Math.cos(rig.heading)-rig.z*Math.sin(rig.heading)
    const curve = delta(headingAt(distance+4), headingAt(distance-4))*degrees/8
    const sign = Math.abs(curve) > (direction ? .052 : .09) ? Math.sign(curve) : 0
    if (direction && continuous) stats.bendSeconds += time-elapsed
    if (sign && sign !== direction) {
      stats.bends++
      start = time
    }
    direction = sign
    stats.frames++
    stats.peakYawDegS = Math.max(stats.peakYawDegS, Math.abs(speed ?? 0))
    if (Math.abs(accel ?? 0) > stats.peakAccelDegS2) {
      stats.peakAccelDegS2 = Math.abs(accel)
      stats.peakAccelAt = time
    }
    const alignmentDeg = delta(rig.heading,headingAt(distance))*degrees
    stats.peakAlignmentDeg = Math.max(stats.peakAlignmentDeg, Math.abs(alignmentDeg))
    stats.peakLateralM = Math.max(stats.peakLateralM, Math.abs(lateral))
    stats.peakDegPerM = Math.max(stats.peakDegPerM, Math.abs(curve))
    stats.bendsPerMinute = time > 0 ? stats.bends*60/time : 0
    last = ms
    elapsed = time
    yaw = rig.heading
    rate = speed
    if (time < next) return
    next = time + .1
    let targets = 0, outside = 0
    // Frustum proxy for fixed hazard centers, not an occlusion or hit test.
    if (direction || diagnostics) for (const item of entities) {
      const ahead = item.distance-distance
      if (!item.hazard || item.type === 'goose' || ahead < 6 || ahead > 37) continue
      if(item.wide && !diagnostics)continue
      placeOnTrail(point,item.distance,item.lane*laneWidth,distance)
      point.y = item.type === 'branch' ? 1.48 : item.type === 'puddle' ? .07 : .58
      point.project(camera)
      const offscreen=Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))>1
      if(!offscreen)diagnostics?.inFrame(item,time)
      if(direction&&!item.wide) {
        targets++
        if(offscreen)outside++
      }
    }
    stats.turnTargetSamples += targets
    stats.outsideFrame += outside
    if (stats.recent.length >= 60) stats.recent.shift()
    stats.recent.push({ time, distance, comfort, alignmentDeg, pathDeg:headingAt(distance)*degrees,
      yawDeg:yaw*degrees, yawDegS:speed, accelDegS2:accel, lateralM:lateral,
      curveDegM:curve, bendSeconds:direction ? time-start : 0, targets, outside })
  }
  return { sample, reset, read:()=>({...stats,recent:stats.recent.slice()}) }
}
