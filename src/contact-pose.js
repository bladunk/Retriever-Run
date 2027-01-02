import { playerFrame } from './collision.js'
import { centerAt, headingAt, placeInView } from './trail.js'

// During contact use the stationary row as the origin of the rigid transform.
// Moving the origin with the runner instead makes every visible prop skid.
// Rows share one station across lanes. A long washout is a curved ribbon,
// not thirteen separate obstacles to re-anchor to as the dog runs along it.
export function displayedPlayer(frame, run, entities) {
  const d = run.distance
  playerFrame(frame, run, d)
  let station, nearest = 6
  for (const item of entities) {
    if (!item.hazard || item.type === 'goose' || item.type === 'washout') continue
    const gap = Math.abs(item.distance - d)
    if (gap < nearest) {
      nearest = gap
      station = item.distance
    }
  }
  if (station === undefined || nearest === 0) return frame

  // Match the entire +/-3 m swept interval. Rejoin ordinary trail space
  // before the next row or pool retirement. No smoothing or frame history.
  const heading = placeInView(relative, d, run.x, station)
  const t = Math.max(0, (nearest - 3) / 3)
  const weight = 1 - t*t*(3 - 2*t)
  frame.x += weight * (relative.x + centerAt(station) - centerAt(d) - frame.x)
  frame.z += weight * (relative.z + (d - station) - frame.z)
  frame.angle += weight * (heading - headingAt(d))
  return frame
}

const relative = {}
