import { expeditionBlend } from './expedition.js'
import { growTree } from './living-tree.js'
import { landscapeProfiles } from './migration-landscapes.js'
import * as T from 'three'
import { seededRandom, segmentLength } from './trail.js'

export const forestProfiles = Object.fromEntries(landscapeProfiles.map(region => [region.key, region.species]))

const northernStands = {
  ozark: [['whiteOak','hickory'], ['sycamore','whiteOak'], ['sugarMaple','sycamore'], ['hickory','sugarMaple'], ['whiteOak','sycamore']],
  timber: [['bottomlandOak','willowOak'],['willowOak','bottomlandOak'],['bottomlandOak','tupelo']],
  parklands: [['goldenAspen','birch'],['aspen','goldenAspen'],['birch','aspen'],['goldenAspen','snag'],['aspen','birch']],
  boreal: [['blackSpruce','jackPine'],['fir','blackSpruce'],['blackSpruce','snag'],['spruce','blackSpruce'],['jackPine','tamarack'],['blackSpruce','birch'],['fir','spruce']],
  foothills: [['jackPine','fir'],['fir','aspen'],['spruce','fir'],['jackPine','snag'],['fir','spruce']],
  mountain: [['fir', 'snowPine'], ['snowPine', 'spruce'], ['snowPine', 'snag'], ['fir', 'snowPine'], ['spruce', 'jackPine'], ['lodgepole','fir'], ['snowPine','lodgepole']],
}

export function forestProfileAt(territory, tile) {
  // A mixed fringe uses the outer batch to introduce the adjoining
  // woodland. Retain local near-bank crowns and specialised swamp models.
  const zone = expeditionBlend((tile+.5)*segmentLength)
  if (zone.blend > .12 && zone.blend < .88) {
    const edge = zone.to.key
    if (edge === 'boreal') return territory === edge ? ['blackSpruce','birch'] : ['aspen','blackSpruce']
    if (edge === 'parklands') return ['aspen','willow']
    // Keep the valley's 400-triangle outer crowns on the Ozark side.
    if (edge === 'ozark' && territory === 'timber') return ['whiteOak','bottomlandOak']
    if (edge === 'farm' && territory === 'farm') return ['hickory','cottonwood']
    if (edge === 'foothills') return ['fir','jackPine']
  }
  const stands = northernStands[territory]
  return stands?.[Math.abs(tile) % stands.length] ?? forestProfiles[territory]
}

const shapes = {
  // The valley has its own growth habits and autumn palette. Keep the
  // shared farm oak and flooded bottomland templates unchanged.
  whiteOak: [.44, .40, .92, 0x685a4e, [0x8e893f, 0x736e37, 0xae753e]],
  hickory: [.32, .41, .95, 0x76634d, [0xc49035, 0x938337, 0xbfa749]],
  sycamore: [.40, .33, .94, 0xb9ad90, [0x87964f, 0x647943, 0x9c954d]],
  sugarMaple: [.35, .33, .88, 0x786453, [0xb7532b, 0xd88732, 0xa96138]],
  willow: [.38, .28, .86, 0x645e4b, [0x788755, 0x6a8050, 0x929b5a]],
  cypress: [.25, .29, .89, 0x69614b, [0x647549, 0x717845, 0x82804a]],
  tupelo: [.30, .20, .90, 0x615347, [0x587044, 0x71794a, 0x8b8149]],
  cottonwood: [.37, .21, .87, 0x696452, [0x8a8c50, 0xa49850, 0xb59a50]],
  bottomlandOak: [.46, .44, .91, 0x514535, [0x84915b, 0x6e8050, 0x9c9259]],
  willowOak: [.39, .37, .96, 0x625440, [0x8d9454, 0xa39253, 0x728352]],
  oak: [.43, .40, .86, 0x66513f, [0x976843, 0xaf7444, 0x786f45]],
  maple: [.31, .37, .90, 0x6a5848, [0xa96a46, 0xbc8245, 0x864d35]],
  goldenAspen: [.25, .28, .96, 0xf3ead9, [0xf6b62f, 0xe38423, 0xffce52]],
  aspen: [.23, .27, .96, 0xc8c3a7, [0xc19850, 0xb69b55, 0x918b4d]],
  birch: [.23, .18, .92, 0xc4bc9f, [0xa2a163, 0x92965d, 0xaf9b61]],
  snag: [.25, .27, .79, 0x6e6151, []],
  spruce: [.29, .17, .98, 0x5e5749, [0x496758, 0x587568, 0x425f53]],
  blackSpruce: [.209, .25, .995, 0x615a4c, [0x3e5d4c,0x526956,0x637668]],
  fir: [.24, .23, .97, 0x6c6355, [0x537468, 0x47685b, 0x728481]],
  jackPine: [.30, .34, .99, 0x7c6f5d, [0x546b52, 0x637b54, 0x546451]],
  tamarack: [.25, .20, .95, 0x756955, [0x9d9253, 0xadb16a, 0x77834d]],
  lodgepole: [.185, .41, .97, 0x695348, [0x30554b,0x456456,0x698067]],
  snowPine: [.28, .21, .98, 0x635d51, [0x718b8c, 0xa3b5b7, 0x59776c]],
}

const cache = new Map()
const residents = new Map()
const conifers = new Set(['lodgepole', 'spruce', 'blackSpruce', 'fir', 'jackPine', 'snowPine', 'tamarack'])

export function assignForestGeometry(mesh, geometry) {
  const previous = mesh.geometry
  if (previous === geometry) return
  const remaining = residents.get(previous)
  mesh.geometry = geometry
  residents.set(geometry, (residents.get(geometry) ?? 0) + 1)
  if (remaining === 1) {
    residents.delete(previous)
    // Keep the CPU template for replay. Three can upload it again if a later
    // territory requests the same form.
    previous.dispose()
  } else if (remaining > 1) residents.set(previous, remaining - 1)
}

export function forestSurface() {
  const atlas = new T.TextureLoader().load(new URL('./assets/environment/forest-needles.webp', import.meta.url).href)
  atlas.colorSpace = T.SRGBColorSpace
  atlas.anisotropy = 2
  return new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, map: atlas, alphaTest: .32,
    transparent: false, depthWrite: true })
}

// Stable outer-slope tier. Retain all trunk rings, root flares and
// structural forks, with one leaf volume and three sprays per bough.
export function forestModel(kind, compact = false, form = 0, slope = false) {
  const [baseSpread, , top, bark, foliage] = shapes[kind]
  const valley = northernStands.ozark.some(stand => stand.includes(kind))
  const conifer = conifers.has(kind)
  const spread = baseSpread * (form ? 1.21 : .94) * (kind === 'cottonwood' ? 1.13 : 1)
  const mobile = compact || slope
  const cacheKey = kind + ':' + Number(mobile) + ':' + form + (slope ? ':slope' : '')
  if (cache.has(cacheKey)) return cache.get(cacheKey)
  const random = seededRandom([...kind].reduce((key, char) => Math.imul(key,31) + char.charCodeAt(0), 917 + form * 671))
  const positions = [], colors = [], indices = [], uv = []
  const color = new T.Color()
  function vertex(x, y, z, tint, value, u = .022, v = .978) {
    const index = positions.length / 3
    // Each template grows towards a different gap in the canopy. Bend the
    // whole branch network, keeping fork attachments and the root stationary.
    const bend = y * y * (form ? -.069 : .038) * (conifer ? .47 : 1)
    // A large hanging spray may otherwise reach through its own roots.
    // Preserve the height of structural wood and drooping upper sprays.
    if (u > .055) y = Math.max(conifer ? .112 : .255,y)
    positions.push(x + bend, y, z + bend*.57)
    uv.push(u, v)
    // Bake crown occlusion and brighter, sun-facing outer leaves into the
    // shared instanced geometry. No additional pass or per-tree material.
    const reach = Math.hypot(x,z)
    const light = .67 + .47*Math.max(0,y) + Math.min(.25,reach*.67)
    if (valley && u<0) value *= .65+.51*Math.max(0,y)
    color.setHex(tint).multiplyScalar(value * light).toArray(colors, colors.length)
    return index
  }

  // Irregular foliage sprays fan from the ends of branches, with staggered margins.
  function spray(x, y, z, length, width, angle, rise, tint, points = 8, roll = .25) {
    if (valley) {
      // Smaller, cupped leaf groups around a much deeper core. Keep
      // extreme UVs away from the pale edge of the atlas.
      length *= .98
      width *= .96
      points = 6
    }
    const uCenter = conifer ? .75 : .247
    const index = vertex(x, y + width * (valley ? .32 : .16), z, tint, 1.05, uCenter, .492)
    const sin = Math.sin(angle), cos = Math.cos(angle)
    for (let n = 0; n < points; n++) {
      const phase = n / points * Math.PI * 2
      const scale = (.77 + random() * .34)
      const u = Math.cos(phase) * length * scale, v = Math.sin(phase) * width * scale
      vertex(x + cos * u - sin * v, y + u * rise + v * roll + (random() - .65) * width * .26,
        z + sin * u + cos * v, tint, .75 + random() * .33,
        uCenter + Math.cos(phase) * (valley ? .19 : .212), .492 + Math.sin(phase) * (valley ? .19 : .212))
      indices.push(index, index + n + 1, index + (n + 1) % points + 1)
    }
  }

  // Project the same leafy spray onto both faces of the branch core.
  // A negative U marks the inner crown for denser leaf transmission.
  // Break up the rim in both rings, with no extra faces or draw calls.
  function crownCluster(x, y, z, length, width, height, angle, tint) {
    if (valley) {
      length *= 1.11
      width *= 1.10
      height *= 1.56
    }
    const sides = mobile ? 5 : 7
    const axis = conifer ? .75 : .247
    const first = positions.length / 3
    const sin = Math.sin(angle), cos = Math.cos(angle)
    for (let ring = 0; ring < 2; ring++) for (let n = 0; n < sides; n++) {
      const phase = (n + ring*.20) * Math.PI*2/sides
      // Map the flanks to an annulus. Equal UV radii sample almost
      // the same perimeter twice, stretching leaf edges into vertical bars.
      const uvRadius = ring ? .219 : valley ? .153 : .112
      const contour = .69 + random()*.52
      const u = Math.cos(phase)*length*contour*(ring ? .82 : 1)
      const v = Math.sin(phase)*width*contour
      vertex(x+cos*u-sin*v, y+height*((ring ? .47 : -.30)+(random()-.5)*.51), z+sin*u+cos*v,
        tint, (ring ? .96 : .73)+random()*.31,
        -axis - Math.cos(phase)*uvRadius, .492 + Math.sin(phase)*uvRadius)
    }
    const sole = vertex(x+length*.12,y-height*.78,z,tint,.75,-axis,.492)
    const top = vertex(x-length*.15,y+height*.85,z,tint,1.08,-axis,.492)
    for (let n = 0; n < sides; n++) {
      const a = first+n, b = first+(n+1)%sides
      indices.push(a,a+sides,b, b,a+sides,b+sides, sole,a,b, top,b+sides,a+sides)
    }
  }

  growTree({kind, form, compact, slope, conifer, valley, spread, top, bark, foliage,
    random, vertex, indices, spray, crownCluster})

  const geometry = new T.BufferGeometry()
  geometry.name = kind + (slope ? ' / wooded slope' : compact ? ' / compact' : ' / detailed')
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  cache.set(cacheKey, geometry)
  return geometry
}
