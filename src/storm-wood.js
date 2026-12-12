import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { curvedWood, fallenTimberModel, fallenTimbers } from './fallen-timber.js'
import { lowTimber } from './low-timber.js'
import { seededRandom } from './trail.js'

const cache = new Map()

// Fine, nonblocking rootlets follow the soil plate. Merge into the same draw
// without touching the original collision hulls or their procedural stream.
export function stormWood(type, variant = 0) {
  const branch = type === 'branch'
  const id = branch ? -1 : variant
  if (cache.has(id)) return cache.get(id)
  const source = branch ? lowTimber().geometry : fallenTimberModel(variant)
  const random = seededRandom(53061 + id)
  const { side, bark, wood, moss } = fallenTimbers[variant]
  const pieces = [source]
  function strand(path, tint) {
    pieces.push(curvedWood(path, tint, wood, random, false, false, undefined, true))
  }
  if (branch) {
    // Trace the upper rim of the low limb, keeping its clearance visible.
    strand([[.84,1.57,.12,.054],[.42,1.54,.14,.06],[-.22,1.56,.09,.042],[-.82,1.61,.02,.019]], moss)
    strand([[.68,1.71,.15,.054],[.49,2.04,.16,.033],[.24,2.19,.10,.012]], bark)
    strand([[.52,2.01,.14,.028],[.36,2.02,.06,.02],[.20,1.96,.01,.01]], wood)
  } else {
    for (let i = 0; i < 13; i++) {
      const reach = (i / 12 - .5) * 1.06
      const tip = .76 + random()*.63 - Math.abs(reach)*.5
      const sweep = (variant - 1)*.10 + (random()-.5)*.14
      const x = side * (-.31 + reach)
      const y = tip * .72
      const path = [[-side*.31,.36,.72,.065],[x*.67,y,.64,.04],
        [x+sweep,tip,.51,.018],[x,tip-.05,.46,.007]]
      strand(path, i%4 === 0 ? moss : i%3 === 1 ? wood : bark)
      if (i%2) strand([[x*.67,y,.64,.024],[x*.70-.10,y+.09,.62,.015],[x*.77-.09,y+.20,.54,.006]], bark)
    }
  }
  // Bark grooves and lichen pick out the grain of the broken root fan.
  // Work on a private copy so the base hull/template stays unmodified.
  pieces[0] = source.clone()
  const {position,color} = pieces[0].attributes
  for (let i=0;i<position.count;i++) {
    const x=position.getX(i), y=position.getY(i), z=position.getZ(i)
    const flute = Math.sin(34*z + 13*y + 2*Math.sin(x*6+y*3))
    const lichen = Math.max(0,Math.cos(x*18+y*5)*Math.sin(z*19+y*8))**3
    const value = .94+.14*flute
    color.setXYZ(i,color.getX(i)*value+.043*lichen,color.getY(i)*value+.059*lichen,color.getZ(i)*value+.017*lichen)
  }
  const geometry = mergeGeometries(pieces)
  pieces[0].dispose()
  for (const piece of pieces.slice(1)) piece.dispose()
  geometry.name = source.name
  geometry.computeBoundingBox()
  cache.set(id, geometry)
  return geometry
}
