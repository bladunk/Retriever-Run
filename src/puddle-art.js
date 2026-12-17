import { BufferAttribute, Mesh, PlaneGeometry, Vector3 } from 'three'
import { hazardFrame, obstacleOffset, obstacleVolumes } from './collision.js'
import { headingAt, placeOnTrail } from './trail.js'
import { terrainElevation } from './landforms.js'

const volumes = obstacleVolumes({ type: 'puddle' })
export const puddleWidths = new Vector3(...volumes.map(part => part.hx))
export const puddleLengths = new Vector3(...volumes.map(part => part.hz))
export const puddleMargin = .16

// One surface per pooled hazard. Depth codes 3 / 4 select a left /
// right tributary, 5 is a full-width creek. Keep the signed entity IDs.
export function createPuddleSurface(material, crossing = false) {
  const geometry = new PlaneGeometry((puddleWidths.x + puddleMargin)*2, (puddleLengths.z + puddleMargin)*2, crossing ? 32 : 20, 10)
    .rotateX(-Math.PI / 2)
  geometry.setAttribute('marshDepth', new BufferAttribute(new Float32Array(geometry.attributes.position.count).fill(crossing ? 5 : 3), 1))
  geometry.name = 'Incised watercourse'
  const mesh = new Mesh(geometry, material)
  mesh.name = crossing ? 'Creek crossing' : 'Deep wash'
  return mesh
}

export function preparePuddle(surface, entity) {
  const {position: points, uv, marshDepth} = surface.geometry.attributes
  const crossing = entity.type === 'stream'
  const side = entity.lane || (Math.sin(entity.distance * .513) < 0 ? -1 : 1)
  const offset = obstacleOffset(entity)
  const left = crossing || side < 0 ? -5.2 - offset : -1.34
  const right = crossing || side > 0 ? 5.2 - offset : 1.34
  marshDepth.array.fill(crossing ? 5 : side < 0 ? 3 : 4)
  marshDepth.needsUpdate = true
  const pose = hazardFrame({}, entity, entity.distance, entity.distance)
  const sample = {}
  const cos = Math.cos(pose.angle), sin = Math.sin(pose.angle)
  for (let i = 0; i < points.count; i++) {
    // Always start from UVs on reuse, including when the bank flips.
    const x = left + (right-left)*uv.getX(i), z = (.5-uv.getY(i))*3.6
    const worldX = pose.x + cos*x + sin*z, worldZ = pose.z - sin*x + cos*z
    // Invert the same curved lane transform used by the terrain lattice.
    let at = entity.distance - worldZ, lateral = offset + x
    for (let j = 0; j < 4; j++) {
      const heading = headingAt(at)
      placeOnTrail(sample, at, 0, entity.distance)
      lateral = (worldX - sample.x) / Math.cos(heading)
      at = entity.distance - worldZ - Math.sin(heading)*lateral
    }
    const edge = Math.max(0, Math.abs(lateral) - 4.3)
    points.setXYZ(i, x, terrainElevation(at, lateral) - pose.y + .044 - edge*edge*.34, z)
  }
  points.needsUpdate = true
  surface.geometry.computeBoundingSphere()
}
