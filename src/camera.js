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
  // A short, nearly symmetric chord follows the local tangent with a
  // small lead. Keep the same framing on both sides of the bend.
  const span = comfort ? 10 : 8
  const focus = distance + (comfort ? 1.8 : 2.4)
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
  camera.x = x * layout.back + z * camera.offset
  camera.z = z * layout.back - x * camera.offset
  camera.y = layout.height
  camera.tx = camera.x - x * 24
  camera.tz = camera.z - z * 24
  camera.ty = camera.y - Math.tan(layout.pitch) * 24
}
