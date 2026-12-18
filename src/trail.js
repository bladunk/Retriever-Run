export const segmentLength = 30
export const laneWidth = 2.3

// Preserve the course coordinates used by the signed swept solver.
export function courseCenter(distance) {
  return 17 * Math.sin(distance / 43) + 9 * Math.sin(distance / 74) + 2.6 * Math.sin(distance / 26)
}

export function courseSlope(distance) {
  return 17 / 43 * Math.cos(distance / 43) + 9 / 74 * Math.cos(distance / 74) + 2.6 / 26 * Math.cos(distance / 26)
}

// All rendered layers share broader, lower-curvature bends.
export function centerAt(d) {
  return 12*Math.sin(d/83) + 6*Math.sin(d/58) + 5*Math.sin(d/132)
}

export function slopeAt(d) {
  return 12/83*Math.cos(d/83) + 6/58*Math.cos(d/58) + 5/132*Math.cos(d/132)
}

export function headingAt(distance) {
  return -Math.atan(slopeAt(distance))
}

export function sampleCourseBasis(basis, distance) {
  if (Object.is(basis.distance, distance)) return basis
  const angle = -Math.atan(courseSlope(distance))
  basis.distance = distance
  basis.angle = angle
  basis.cos = Math.cos(angle)
  basis.sin = Math.sin(angle)
  basis.center = courseCenter(distance)
  basis.height = .042 * Math.sin(distance * .089)
  return basis
}

export function placeOnTrail(target, distance, laneOffset, origin, local, reference) {
  const angle = local ? local.angle : headingAt(distance)
  const center = local ? local.center : centerAt(distance)
  const originCenter = reference ? reference.center : centerAt(origin)
  target.x = center - originCenter + (local ? local.cos : Math.cos(angle)) * laneOffset
  target.z = origin - distance - (local ? local.sin : Math.sin(angle)) * laneOffset
  return angle
}

const originBasis = {}, contactBasis = {}

// At paw contact use a rigid change of basis, so even a near miss in
// an outside lane matches the solver. Ease back onto the visible trail.
export function placeInView(target, distance, lateral, origin) {
  const view = placeOnTrail(target, distance, lateral, origin)
  const separation = Math.abs(distance-origin)
  if (separation >= 11 || separation === 0) return view
  const t = Math.max(0,(separation-3)/8)
  const weight = 1-t*t*(3-2*t)
  const start = sampleCourseBasis(originBasis, origin)
  const at = sampleCourseBasis(contactBasis, distance)
  const angle = headingAt(origin)-start.angle
  const cos = Math.cos(angle), sin = Math.sin(angle)
  const x = at.center-start.center + at.cos*lateral
  const z = origin-distance - at.sin*lateral
  target.x += weight*(cos*x+sin*z-target.x)
  target.z += weight*(cos*z-sin*x-target.z)
  return view + weight*(at.angle+angle-view)
}

const habitats = ['Cattail Marsh', 'Flooded Timber', 'Prairie Potholes', 'Autumn Woodland', 'Muddy Creek']

export function habitatAt(distance) {
  return habitats[Math.floor(Math.max(0, distance) / 180) % habitats.length]
}

export function surfaceAt(distance) {
  const habitat = habitatAt(distance)
  if (habitat === 'Cattail Marsh' || habitat === 'Flooded Timber' || habitat === 'Muddy Creek') return 'mud'
  return 'dirt'
}

export function seededRandom(seed, checkpoint = false) {
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  if (checkpoint) random.checkpoint = () => seed
  return random
}

export function trailHeight(distance, lateral, basis) {
  return (basis ? basis.height : .042 * Math.sin(distance * .089)) + .027 * Math.sin(distance * .245 + lateral * .42)
}
