export const segmentLength = 30
export const laneWidth = 2.3

// The lane grid is measured along the cross-section of a continuous trail.
export function centerAt(distance) {
  return 17 * Math.sin(distance / 43) + 9 * Math.sin(distance / 74) + 2.6 * Math.sin(distance / 26)
}

export function slopeAt(distance) {
  return 17 / 43 * Math.cos(distance / 43) + 9 / 74 * Math.cos(distance / 74) + 2.6 / 26 * Math.cos(distance / 26)
}

export function headingAt(distance) {
  return -Math.atan(slopeAt(distance))
}

export function sampleTrailBasis(basis, distance) {
  if (Object.is(basis.distance, distance)) return basis
  const angle = headingAt(distance)
  basis.distance = distance
  basis.angle = angle
  basis.cos = Math.cos(angle)
  basis.sin = Math.sin(angle)
  basis.center = centerAt(distance)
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
