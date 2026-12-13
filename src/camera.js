import { centerAt } from './trail.js'

const radians = Math.PI / 180

export function cameraLayout(aspect) {
  const portrait = aspect < 1
  const fov = portrait ? 64 : 50
  const back = portrait ? Math.max(9.15, 3.02 / (Math.tan(fov * radians / 2) * Math.max(.3, aspect))) : 6.5
  return { portrait, fov, back, height: portrait ? 4.54 + (back - 9.15) * .22 : 3.30,
    pitch: (portrait ? 6.85 : 10.2) * radians }
}

export function newCameraState() {
  return { heading: null, offset: 0, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 }
}

export function updateFollow(camera, layout, distance, laneOffset, dt, comfort) {
  // Take a spatial mean of the tangent over a bend, centred just beyond
  // the runner. A time filter on a short forward chord lost its lead at
  // high speed, then chased the path at the rate limit on the next bend.
  const span = comfort ? 55 : 46
  const focus = distance + (comfort ? 4 : 5)
  const desired = -Math.atan((centerAt(focus + span) - centerAt(focus - span)) / (2 * span))
  if (camera.heading === null) camera.heading = desired
  // Keep the safety limit for seeks, long frames and changes of preset.
  const turn = desired - camera.heading
  const turnLimit = (comfort ? .31 : .47) * dt
  camera.heading += Math.max(-turnLimit, Math.min(turnLimit, turn))
  const laneTarget = laneOffset * (comfort ? .09 : .24)
  camera.offset += (laneTarget - camera.offset) * -Math.expm1(-(comfort ? 2.8 : 4.5) * dt)

  const x = Math.sin(camera.heading)
  const z = Math.cos(camera.heading)
  // Follow the chord behind the runner, independent of the viewing lead.
  // Constrain the cross-track correction so outer lanes stay in portrait.
  const back = layout.back*z
  const chord = centerAt(distance-back)-centerAt(distance)
  const reach = comfort ? .15 : .25
  const correction = reach * Math.tanh((chord - x * layout.back) * .36 / reach)
  camera.x = x * layout.back + z * (camera.offset+correction)
  camera.z = back - x * (camera.offset+correction)
  camera.y = layout.height
  camera.tx = camera.x - x * 24
  camera.tz = camera.z - z * 24
  camera.ty = camera.y - Math.tan(layout.pitch) * 24
}
