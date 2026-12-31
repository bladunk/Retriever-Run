import { strand, thrustBeds } from './northern-banks.js'
import { escarpment, lakeOpening } from './northern-relief.js'
import { limestone, bluffHeight, gravelBars } from './ozark-valley.js'
import { plainsTint, valleyOpening } from './heartland/relief.js'
import { cropRows } from './heartland/fields.js'
import { dressPlains } from './heartland/scenery.js'
import { southernReach } from './southern-reaches.js'
import { bankRoots, bedSample } from './bank-field.js'
import { projectTrees } from './sunlight.js'
import { dressColonies } from './forest-floor.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { createLeafSpray } from './marsh-plants.js'
import { surfaceOrder } from './landscape-surfaces.js'
import { expeditionRegions, expeditionBlend, regionAtDistance, snowLevel } from './expedition.js'
import { terrainElevation, vegetationPocket } from './landforms.js'
import { dressMigrationLandmark } from './migration-landmarks.js'
import { gulfGeometry } from './gulf-models.js'
import { cypressStand } from './cypress-stands.js'
import { dressNorthernBank } from './expedition-props.js'
import { centerAt, headingAt, seededRandom, segmentLength } from './trail.js'
import { innerOffset, joinNormals, offsets, tileFloor } from './terrain-grid.js'
import { drainage, shoulder } from './trail-margin.js'
import { signAnchor } from './sign-placement.js'
import { dressFieldEdge } from './field-edge-art.js'
import { dressWildBanks } from './wilderness-banks.js'
import { dressSouthernBank } from './southern-banks.js'
import { dressNorthernScenery } from './northern-bank-art.js'
import { riverMargin } from './river-margin.js'
import { alpineView } from './alpine-landscape.js'

const box = new T.BoxGeometry()
const stone = new T.IcosahedronGeometry(1, 0)
const sprays = [createLeafSpray(false), createLeafSpray(true)]
const oval = new T.SphereGeometry(1, 7, 4)
const twig = new T.CylinderGeometry(.47, 1, 1, 5, 1, true)
const strip = new T.ConeGeometry(1, 1, 3)
const bankPatch = weatheredBank()
const worldUp = new T.Vector3(0, 1, 0)
const branchVector = new T.Vector3()
const branchRotation = new T.Quaternion()

export const reedCount = 70
export const treeCount = 26
export const gulfGrassCount = 40

function weatheredBank() {
  const geom = new T.IcosahedronGeometry(1, 1)
  const position = geom.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const rough = 1 + Math.sin(x * 8 + z * 6) * .10 + Math.cos(z * 12 - x * 7) * .05
    position.setXYZ(i, x * rough, y > 0 ? y * (.75 + Math.sin(z * 6 + x * 12) * .18) : y, z * rough)
  }
  geom.computeVertexNormals()
  return geom
}
const snowTint = new T.Color(0xe7e5d7)
const otherTint = new T.Color()
const waterline = -.55
const bedStyles = { braids: 1, dunes: 1, limestone: 2, foothills: 2, alpine: 2, hardwood: 3, swamp: 3, boreal: 3, parkland: 3 }

export function buildTile(index, seed = 0) {
  const start = index * segmentLength
  const colors = regionAtDistance(start + segmentLength * .5)
  const { key } = colors
  const northern = colors.index >= 10
  const winter = colors.snow > .6
  const random = seededRandom(((index + 77) * 4871) ^ Math.imul(seed, 0x6cd15b9d))
  const between = (min, max) => min + random() * (max - min)
  const tint = new T.Color()
  const details = []
  const solids = []
  let batch = details
  const trees = []
  const habitats = []
  const plantType = colors.plant
  const base = centerAt(start)

  function warp(array) {
    let previousZ
    let offset
    let sin
    let cos
    for (let i = 0; i < array.length; i += 3) {
      const z = array[i + 2]
      if (previousZ !== z) {
        previousZ = z
        const at = start - z
        const heading = headingAt(at)
        offset = centerAt(at) - base
        sin = Math.sin(heading)
        cos = Math.cos(heading)
      }
      const x = array[i]
      const lateral = innerOffset(x)
      array[i] = offset + lateral * cos + (x - lateral)
      array[i + 2] = z - lateral * sin
    }
  }

  function add(shape, color, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, conform = false, layer = 0, rotation = null) {
    const geometry = shape.clone()
    if (!geometry.index) geometry.setIndex(Array.from({ length: geometry.attributes.position.count }, (_, i) => i))
    geometry.scale(sx, sy, sz)
    geometry.rotateX(rx)
    geometry.rotateY(ry)
    geometry.rotateZ(rz)
    if (rotation) geometry.applyQuaternion(rotation)
    if (conform) {
      const uv = geometry.attributes.uv
      const points = geometry.attributes.position
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (points.getX(i) + x) * .40, (points.getZ(i) + z) * .39)
      geometry.translate(x, y, z)
      warp(geometry.attributes.position.array)
      geometry.computeVertexNormals()
    } else {
      const at = start - z
      const angle = headingAt(at)
      geometry.rotateY(angle)
      const inner = innerOffset(x)
      geometry.translate(centerAt(at) - base + x + (Math.cos(angle)-1)*inner, y, z - Math.sin(angle)*inner)
    }
    const count = geometry.attributes.position.count
    if (color !== null) {
      const data = new Float32Array(count * 3)
      tint.setHex(color).multiplyScalar(between(.84, 1.13))
      const vertex = geometry.attributes.position
      for (let i = 0; i < data.length; i += 3) {
        tint.toArray(data, i)
        if (sprays.includes(shape)) {
          const n = i / 3
          const flake = .88 + .17 * Math.sin(vertex.getX(n) * 6.1 + vertex.getZ(n) * 8.7)
            + .14 * (vertex.getY(n) - y) / sy
          for (let k = 0; k < 3; k++) data[i + k] *= flake
        }
      }
      geometry.setAttribute('color', new T.BufferAttribute(data, 3))
    }
    geometry.setAttribute('fieldLayer', new T.BufferAttribute(new Float32Array(count).fill(layer), 1))
    batch.push(geometry)
  }

  function branch(color, x, y, z, tx, ty, tz, thickness) {
    branchVector.set(tx - x, ty - y, tz - z)
    const length = branchVector.length()
    branchRotation.setFromUnitVectors(worldUp, branchVector.multiplyScalar(1 / length))
    add(twig, color, (x + tx) * .5, (y + ty) * .5, (z + tz) * .5,
      thickness, length, thickness * .94, 0, 0, 0, false, 2, branchRotation)
  }

  const sign = signAnchor(index, terrainElevation)
  const sediment = new T.Color()
  const soil = new T.Color()
  const olive = new T.Color()
  const alpineTint = new T.Color()
  const vegetationTint = new T.Color(colors.grass)

  // Longitudinal grid samples the same boundary coordinates on both neighboring tiles.
  const positions = []
  const values = []
  const uvs = []
  const indices = []
  const terrainStyle = []
  const surfaceStyle = []
  for (let row = 0; row <= segmentLength * 2; row++) {
    const z = -row / 2
    const distance = start - z
    const zone = expeditionBlend(distance)
    const snow = snowLevel(zone)
    soil.setHex(zone.from.soil).lerp(otherTint.setHex(zone.to.soil), zone.blend)
    olive.setHex(zone.from.bank).lerp(otherTint.setHex(zone.to.bank), zone.blend)
    const {from,to,blend} = alpineView(distance)
    const bankMix = T.MathUtils.lerp(from.bankMix,to.bankMix,blend)
    const thaw = T.MathUtils.lerp(from.thaw,to.thaw,blend)
    if (bankMix) alpineTint.setHex(from.bank).lerp(otherTint.setHex(to.bank),blend)
    const southern = 1-T.MathUtils.smoothstep(distance,expeditionRegions[4].fadeFrom,expeditionRegions[4].fadeTo)
    const left = shoulder(distance,-1,zone), right = shoulder(distance,1,zone)
    sediment.setHex(left.nearColor).lerp(otherTint.setHex(left.farColor),zone.blend)
    for (let col = 0; col < offsets.length; col++) {
      const x = offsets[col]
      const edge = Math.abs(x)
      const margin = x < 0 ? left : right
      const y = terrainElevation(distance, x, zone, margin)
      const cut = edge < 10 ? drainage(distance,x) : 0
      const verge = Math.sin(distance*.58 + x*1.12)*.17 + Math.cos(distance*.21 - x*3.6)*.12
      const incursion = southern*(.37*Math.sin(x*1.71+distance*.39)+.24*Math.cos(x*2.91-distance*.54)+.25)
      const edgeFade = T.MathUtils.smoothstep(edge - margin.edge + incursion + verge - .92*cut,-.89,.92)
      uvs.push(x / 2.5, -distance / 2.5)
      terrainStyle.push(T.MathUtils.lerp(bedStyles[zone.from.kind] ?? 0, bedStyles[zone.to.kind] ?? 0, zone.blend))
      const surface = T.MathUtils.lerp(surfaceOrder[zone.from.key], surfaceOrder[zone.to.key], zone.blend)
      surfaceStyle.push(surface, edgeFade)
      positions.push(x, y, z)
      const fan = T.MathUtils.smoothstep(edge,.24,2.36) * (1-T.MathUtils.smoothstep(edge,5.2,9)) * cut
      const drift = Math.cos(distance * .18 + x * .63) * .044 + Math.sin(distance * .41 - x * 1.7) * .024
      tint.copy(soil).lerp(olive, edgeFade)
      const rock = Math.max(0,1-Math.abs(surface-4))
      const shoal = T.MathUtils.smoothstep(edge,1.2,3.9) * (1-T.MathUtils.smoothstep(edge,6,10))
      const deposit = rock * shoal * T.MathUtils.smoothstep(margin.roll + cut,-.45,.54)
      tint.lerp(sediment, Math.min(.94,.76*fan+.82*deposit))
      // A dark head and a lighter splay give the wash direction across
      // the path, without drawing another line along the run.
      tint.multiplyScalar(1 + fan*(.37-.66*edgeFade) + deposit*.16)
      const bankBand = edgeFade * Math.max(0, 1 - Math.abs(y - waterline - .11) / .38)
      const shadowBand = bankBand * (.12 + .09 * Math.cos(distance * .24 - x * 1.9))
      const wetSoil = edgeFade * Math.max(0,1-Math.abs(y-waterline-.07)/.27) *
        (.17+.10*Math.sin(distance*.81+x*1.66))
      tint.multiplyScalar(1 - shadowBand - wetSoil)
      if (rock && edge>3.08) {
        const shingle = (1-T.MathUtils.smoothstep(Math.abs(y+.43),.10,.53))
        tint.lerp(otherTint.setHex(0xc0a87d),rock*shingle*.87)
      }
      const braid = T.MathUtils.lerp(Number(zone.from.kind === 'braids'),Number(zone.to.kind === 'braids'),zone.blend)
      if (braid && edge > 5) {
        const bar = Math.max(0,1-Math.abs(y-waterline-.23)/.54)
        tint.lerp(otherTint.setHex(0xc7ad81),braid*bar*.62)
      }
      const drifts = .5 + .24 * Math.sin(distance * .34 + x * 1.9) + .24 * Math.cos(distance * .087 - x * .58)
      // Break-up advances along the sunny bank first. Keep north-facing
      // snow fingers across the intervening turf and dark exposed moraine.
      const melt = thaw * T.MathUtils.smoothstep(edge,1.25,4.3) *
        T.MathUtils.smoothstep(drifts+.16*Math.sign(x)+thaw*.42,.07,.74)
      const snowWeight = (edge>5 ? 1-bankMix*.56 : 1)*(1-melt)
      tint.lerp(snowTint, snowWeight * snow * (.10 + .65 * edgeFade + (.18 + edgeFade * .10) * drifts))
      if (melt) tint.lerp(alpineTint,melt*.94)
      if (bankMix && edge>4.8)
        tint.lerp(alpineTint,bankMix*edgeFade*T.MathUtils.smoothstep(edge,5,14))
      // Exposed stone, drifts and timberline on the real relief. The
      // sediment beds continue across tile seams, independent of view.
      const bluff = rock*T.MathUtils.smoothstep(y,.12,1.27)
      const crag = Math.max(bluff, T.MathUtils.smoothstep(surface,11.6,14) * T.MathUtils.smoothstep(edge,5,28))
      if (crag) {
        const wave = Math.sin(distance*.067+x*.21)*.55 + .44*Math.sin(x*.54-distance*.113)
        const ledge = Math.sin(y*3.6+distance*.112+wave*2.6)
        const bare = T.MathUtils.smoothstep(wave+.27*ledge,.04,.78)
        tint.lerp(otherTint.setHex(bluff ? 0xb6a482 : 0x52595b),crag*bare*.83)
        tint.multiplyScalar(1-crag*(.10+.13*Math.sin(y*.72+distance*.041+wave)))
      }
      if (surface>9 && edge>3.08) {
        const wash = Math.sin(.107*distance+x*.73)+.57*Math.sin(.31*distance-x*1.27)
        const shore = (1-T.MathUtils.smoothstep(Math.abs(y-waterline),.08,.76))*edgeFade
        const moss = Math.max(0,1-Math.abs(surface-12))*edgeFade
        const moraine = T.MathUtils.smoothstep(surface,12,14)*edgeFade
        tint.lerp(otherTint.setHex(0x496337),moss*(.46+.26*wash))
        tint.lerp(otherTint.setHex(0x54684b),moraine*(1-T.MathUtils.smoothstep(y,.32,5))*
          T.MathUtils.smoothstep(wash,-.76,.97)*.81)
        tint.lerp(otherTint.setHex(surface<11 ? 0x786145 : 0x978f7f),shore*.86*Math.min(1,surface-9))
      }
      plainsTint(tint, otherTint, surface, distance, x, y)
      const farmland = T.MathUtils.lerp(Number(zone.from.kind === 'field'), Number(zone.to.kind === 'field'), zone.blend)
      const tire = Math.max(0, 1 - Math.abs(Math.abs(x) - 1.56 - .13 * Math.sin(distance * .12)) / .57)
      const tread = Math.abs(Math.cos((distance + x * .48) * 3.81)) ** 5
      tint.multiplyScalar(.91 + drift - farmland * tire * (.076 + tread * .11)).toArray(values, values.length)
      if (row && col) {
        const a = row * offsets.length + col
        indices.push(a, a - 1, a - offsets.length, a - 1, a - offsets.length - 1, a - offsets.length)
      }
    }
  }
  warp(positions)
  const land = new T.BufferGeometry()
  land.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  land.setAttribute('color', new T.Float32BufferAttribute(values, 3))
  land.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  land.setAttribute('fieldLayer', new T.BufferAttribute(new Float32Array(positions.length / 3).fill(1), 1))
  land.setAttribute('landStyle', new T.Float32BufferAttribute(terrainStyle, 1))
  land.setAttribute('regionalSurface', new T.Float32BufferAttribute(surfaceStyle, 2))
  land.setIndex(indices)
  land.computeVertexNormals()
  joinNormals(land,start)
  const earth = tileFloor(start,positions)

  let water = null
  if (colors.water < 0) {
    const plane = new T.PlaneGeometry(156, segmentLength, offsets.length - 1, 30)
    plane.rotateX(-Math.PI / 2)
    plane.translate(0, -.55, -segmentLength / 2)
    const points = plane.attributes.position
    const depth = new Float32Array(points.count)
    const bed = new Uint8Array(points.count*3)
    const velocity = plane.attributes.uv.array
    const canopy = new Float32Array(points.count)
    for (let row = 0; row <= segmentLength; row++) {
      // Water samples every second row of the ground lattice at the same
      // longitudinal coordinate. PlaneGeometry orders its Z rows back to front.
      const first = row * offsets.length
      const z = points.getZ(first)
      const groundRow = Math.round(-z * 2) * offsets.length
      const at = start - z
      const zone = expeditionBlend(at)
      const density = T.MathUtils.lerp(zone.from.treesPerSide, zone.to.treesPerSide, zone.blend) / 12
      for (let col = 0; col < offsets.length; col++) {
        const i = first + col
        const x = offsets[col]
        points.setX(i, x)
        depth[i] = Math.min(.98, waterline - positions[(groundRow + col) * 3 + 1])
        const plants = T.MathUtils.lerp(vegetationPocket(zone.from.kind, at, x),
          vegetationPocket(zone.to.kind, at, x), zone.blend)
        canopy[i] = Math.sign(x)*(.01+density*(.5+plants*.43))
        bedSample(at,col,groundRow,positions,values,velocity,bed,i,zone)
      }
    }
    warp(points.array)
    plane.deleteAttribute('normal')
    plane.setAttribute('bankSoil', new T.BufferAttribute(bed, 3, true))
    plane.setAttribute('marshDepth', new T.BufferAttribute(depth, 1))
    plane.setAttribute('marshCanopy', new T.BufferAttribute(canopy, 1))
    // A linearly interpolated depth cannot become positive inside a
    // triangle with three dry vertices. Keep all mixed shoreline faces.
    const indices = plane.index.array
    let cursor = 0
    for (let n=0; n<indices.length; n+=3) {
      const a=indices[n], b=indices[n+1], c=indices[n+2]
      if (depth[a]<=0 && depth[b]<=0 && depth[c]<=0) continue
      indices[cursor++] = a
      indices[cursor++] = b
      indices[cursor++] = c
    }
    plane.setIndex(new T.BufferAttribute(indices.slice(0,cursor),1))
    water = plane
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 29; i++) {
      const x = side * between(3.64, 6.2)
      const z = between(-29.7, -.3)
      const y = earth(start - z, x)
      add(stone, i % 2 ? colors.bank : 0x6d6454, x, y, z, between(.035, .24), between(.018, .19), between(.08, .32))
      if (key === 'ozark' && y < -.30) continue
      if (i % 2 === 0) {
        for (let blade = 0; blade < 4; blade++) {
          const px = x + between(-.17, .17), pz = z + between(-.18, .18)
          const h = between(.19, .47)
          add(strip, colors.grass, px, earth(start-pz,px) + h*.33, pz,
            .049, h, .04, .19, between(0, 6), between(-.55, .55))
        }
      }
    }
    for (let i = 0; i < 10; i++) {
      const ledge = i < 5 && key === 'ozark'
      const root = i >= 5 && (bedStyles[colors.kind] === 3 || key === 'ozark')
      const x = side * (ledge ? between(5.5,8.5) : root ? between(3.45,4.9) : between(4.4,12))
      const z = between(-29.6, -.4)
      const y = earth(start - z, x)
      if (i < 5) {
        const width = between(.42,1.62), height = between(.19,.33), length = between(.67,1.5)
        const yaw = between(0,4)
        if (ledge) {
          // Horizontal bedding, darker at the waterline. Use the existing
          // near batch and patch count, inset into the sloping shoulder.
          add(bankPatch, y < -.22 ? 0x746956 : 0xb7a485, x, y - .09, z,
            width*.72, height*(y<-.3 ? 1.73 : 1.28), length*.79, .09, yaw, side*.13, false, 6)
        } else add(bankPatch, colors.bank, x, y - .06, z, width, height, length, 0, yaw, 0, false, 1)
      } else {
        const width = between(.23, .68)
        if (root) {
          const tx = x - side*width, tz = z + .34
          const bend = x - side*width*.51
          const rise = earth(start-z-.12,bend)+.055
          branch(0x624732,x,y-.04,z,bend,rise,z+.12,.076)
          branch(0x76583b,bend,rise,z+.12,tx,earth(start-tz,tx)-.025,tz,.046)
          continue
        }
        branch(i % 2 ? 0x7b6550 : 0x63573f, x, y + .02, z, x + side * width, y + .12, z - width, .043)
        if (i % 3 === 0) branch(0x6b5d43, x + side * .19, y + .07, z - .20, x + side * width,
          y + .29, z - width * .36, .027)
      }
    }

    for (let i = 0; i < 9; i++) {
      const x = side * between(.2, 3.03)
      const z = between(-29.6, -.4)
      const scree = bedStyles[colors.kind] === 2
      const size = scree ? 1 + .91*Math.abs(x)/3 : 1
      add(stone, scree ? (i % 3 ? 0x867e71 : 0xc0b295) : (i % 3 ? 0x655345 : 0x9a6638),
        x, earth(start-z,x) - .005, z, between(.035, .085)*size, .014*size, between(.043, .10)*size, 0, i)
    }
    // Repeatable groves sample off-trail pockets. Cypress and flooded
    // hardwood take shallow water, while upland species need a dry root.
    for (let i = 0; i < colors.treesPerSide; i++) {
      const z = between(-29.12, -.86)
      const nearBank = i < Math.ceil(colors.treesPerSide * .58)
      const x = side * (key === 'sandhills' ? between(36, 64)
        : key === 'farm' ? (index%4===0 ? 21 + i*4.1 : between(17, 48)) : key === 'platte' ? nearBank ? between(14, 23) : between(29, 43)
        : key === 'manitoba' ? between(8.8, 43)
        : key === 'ozark' ? i < 4 ? between(7.9, 10.3) : nearBank ? between(21, 27) : between(25, 43)
        : key === 'flyway' ? nearBank && side*Math.cos((start-z)*.021)>.26 ? between(10, 16) : between(21, 43)
        : key === 'boreal' ? nearBank ? between(7.6, 15.5) : between(16, 51)
        : key === 'mountain' ? nearBank ? between(7.8,19) : between(27,58)
        : nearBank ? between(5.7, 14.0) : between(16, 51))
      const at = start - z
      const ground = earth(at, x)
      if (key === 'ozark' && Math.abs(x)<11 && bluffHeight(at,side)>2) continue
      const wetRoots = ['swamp', 'hardwood', 'levee'].includes(colors.kind)
      const shoreTree = ['willow', 'cottonwood'].includes(colors.species[i % 2])
      const lowest = wetRoots ? -1.53 : shoreTree ? -.62 : -.38
      if (key === 'ozark' && i < 4 && ground < -.18) continue
      if (ground < lowest || i > 1 && vegetationPocket(colors.kind, at, x) < -.39) continue
      if (key === 'parklands') {
        const meadow = Math.sin(at*.024+side)+.55*Math.cos(at*.011+x*.14)
        if (meadow>.18 && i>1 || i>9 && meadow>-.74) continue
      }
      if (northern && lakeOpening(colors.kind,at,side)>.52 && Math.abs(x)<38) continue
      if ((key==='mountain' || key==='foothills') && (ground>10+2*Math.sin(at*.17+x) ||
          escarpment(at,side)>3 && Math.abs(x)>9 && Math.abs(x)<26)) continue
      if (key === 'boreal' && i > 3 && Math.sin(at*.025+side) > .78 && Math.abs(x)<14) continue
      // Open stands on grazing land. Keep the gallery back from the
      // main threads as the central Platte comes into view.
      if (key === 'farm' && (i===2 || Math.abs(x)>37) ||
          key === 'sandhills' && (index%7!==2 || side<0 || ground>2) ||
          key === 'platte' && (ground<-.37 || i>3 || Math.abs(x)<18+21*valleyOpening(at)) ||
          key === 'prairie' && i===0 && index%3!==0) continue
      const stunting = colors.index>=12 ? 1-.036*Math.min(14,Math.max(0,ground)) : 1
      const stand = expeditionBlend(at)
      const scale = T.MathUtils.lerp(stand.from.treeScale,stand.to.treeScale,stand.blend)
      const height = scale * stunting * (key === 'flyway' ? 1.22 : 1) * (i % 5 === 3 ? between(4.1, 6.3) : between(6.0, northern ? 13.9 : 11.9))
      const heading = headingAt(at)
      // Fixed two-batch partition, independent of camera and graphics level.
      const kind = colors.index>=12 ? Number(Math.abs(x)>14 || i%5===4)
        : key === 'ozark' || key === 'parklands' || key === 'timber' ? Number(Math.abs(x) > (key === 'timber' ? 10.4 : 15))
        : (i + index + Number(side === 1)) % 3 === 0 ? 1 : 0
      // Roots follow the same limited lateral warp as the ground grid.
      // Far trees used to rotate their full offset around a trail bend.
      const inner = innerOffset(x)
      trees.push(centerAt(at) - base + x + (Math.cos(heading)-1)*inner, ground, z - Math.sin(heading)*inner, height,
        between(0, Math.PI * 2), i % 3, kind)
      if (colors.kind === 'swamp' && i % 2 === 0 && Math.abs(x) < 12) {
        for (let knee = 0; knee < 3; knee++) {
          const foot = x + side * between(.28, 1.45)
          const depth = z + between(-1.2, .9)
          const y = earth(start - depth, foot)
          const h = Math.max(.44, waterline - y + between(.29, .72))
          batch = solids
          add(twig, colors.key === 'cypress' ? 0x645947 : 0x756048, foot, y + h * .39, depth,
            .11 + knee * .026, h, .17, 0, knee, side * .18, false, 4)
          batch = details
        }
      }
    }
  }

  // Structural pieces all share the same opaque batch and lifetime.
  batch = solids
  // Weathered blinds and floating decoys sit outside the playable lanes.
  if ((key === 'gulf' || key === 'prairie' || key === 'manitoba') && index % 7 === 1) {
    const side = index % 14 === 0 ? 1 : -1
    const x = side * 7.1
    const z = -13.5
    add(stone, colors.bank, x, -.52, z, 3.2, .6, 2.8)
    for (const dx of [-1.06, 1.06]) {
      for (const dz of [-.64, .64]) add(box, 0x514330, x + dx, .36, z + dz, .16, 1.65, .17, 0, 0, 0, false, 2)
    }
    for (let i = 0; i < 7; i++) {
      add(box, i % 2 ? 0x695743 : 0x554a38, x + (i - 3) * .33, .53, z + .70, .31, .97, .08, 0, 0, 0, false, 2)
    }
    add(box, 0x655b3d, x, 1.58, z, 2.6, .17, 1.69, .13, 0, 0, false, 2)
    add(box, 0x362f24, x, 1.15, z + .66, 2.15, .34, .10)
    for (let i = 0; i < 21; i++) {
      add(strip, colors.grass, x + between(-1.25, 1.25), 1.58, z + between(-.84, .82), .15, .53, .13, .38, i, -.38)
    }
    for (let brush = 0; brush < 7; brush++) {
      add(sprays[1], brush % 3 ? 0x776d46 : 0x969071, x + between(-1.17, 1.17), between(.82, 1.58),
        z + between(.58, .83), .54, .44, .23, -.41, brush * 1.9, .23)
    }
    for (let stalk = 0; stalk < 32; stalk++) {
      const sx = x + between(-1.60, 1.66)
      const sz = z + between(-1.01, 1.13)
      add(strip, stalk % 2 ? 0x7d7856 : 0x5e6547, sx, .24 + between(0, .42), sz,
        between(.071, .14), between(.64, 1.39), .072, .13, stalk, between(-.48, .42))
    }
    for (let i = 0; i < (key === 'prairie' ? 13 : 8); i++) {
      const d = x + side * between(1.0, 5.7)
      const waterZ = z + between(-12, -3.8)
      if (earth(start - waterZ, d) > -.60) continue
      const angle = between(-2.6, 2.6)
      const nx = Math.sin(angle)
      const nz = Math.cos(angle)
      const drake = i % 3 !== 0
      const goose = key === 'prairie' && i % 4 === 0
      if (key === 'gulf') {
        add(gulfGeometry(drake ? 'MallardDrake' : 'MallardHen'), null, d, -.54, waterZ, .85, .82, .85, 0, -angle)
        continue
      }
      add(oval, goose ? 0x827c6c : drake ? 0x6b6c61 : 0x514939, d, -.511, waterZ, goose ? .252 : .162, .075, goose ? .36 : .270, 0, angle)
      add(oval, 0x5b5247, d + nx * .108, -.468, waterZ + nz * .108, .122, .081, .105, 0, angle)
      add(oval, drake ? 0x304535 : 0x5e5140, d + nx * .153, -.409, waterZ + nz * .153, .073, .082, .085, 0, angle)
      if (drake) add(oval, 0xa39b83, d + nx * .139, -.451, waterZ + nz * .139, .065, .017, .058, 0, angle)
      add(oval, 0x9d8654, d + nx * .226, -.421, waterZ + nz * .226, .046, .020, .067, 0, angle)
    }
  }

  // Thin the legacy red barns where a new group of bins or a second
  // farmyard is already on the skyline.
  const skipBarn = key==='farm' && (index+seed)%3===0
  const chimney = skipBarn ? null : dressNorthernBank({ add, region: colors, index, earth: (meters, x) => earth(start + meters, x), waterline, random })
  const landmark = dressMigrationLandmark({ add, region: colors, index, earth: (meters, x) => earth(start + meters, x),
    waterline, random, branch })
  const { crops, harvested } = colors.heartland ? cropRows(key,index,seed,earth,landmark) : { crops: [], harvested: (index + (seed >>> 4)) % 8 > 4 }
  dressWildBanks({ add, region: colors, index, earth: (meters, x) => earth(start + meters, x), waterline })
  dressNorthernScenery({ add,region:colors,index,seed,earth,waterline,landmark,sign })
  if (key === 'mountain') {
    const ice = seededRandom(Math.imul(index + 151,0x5241) ^ seed)
    for (const side of [-1,1]) for (const at of [6,15,24]) {
      const {from,to,blend} = alpineView(start+at)
      const thickness = T.MathUtils.lerp(from.ice,to.ice,blend)
      const x = side*(9 + ice()*10)
      const turn = (ice()-.5)*.45
      const floor = earth(start+at,x)
      if (thickness>.2 && floor<waterline-.12)
        add(bankPatch,0xbacece,x,waterline+.031,-at,thickness*(1.2+ice()),.032,2.15,0,turn,0,false,6)
    }
  }
  if (key === 'gulf' && index % 3 !== 2) {
    const debris = seededRandom(Math.imul(index + 67, 0xb19b53) ^ seed)
    const side = index % 2 ? 1 : -1
    const z = -12 - debris() * 8
    for (const offset of [0, .95, 1.9]) {
      const x = side * (5.45 + offset)
      const y = earth(start - z, x)
      if (y < waterline - .18 || y > .3 || landmark && Math.abs(x - landmark.x) < 3.3) continue
      const driftwood = gulfGeometry('ShoreDriftwood')
      const size = .73 + debris() * .31
      add(driftwood, null, x, y, z, size, size, size, 0, side * (1.05 + debris() * .40), 0, false, driftwood.userData.surface)
      break
    }
  }
  if (chimney) {
    const at = start - chimney[2]
    const heading = headingAt(at)
    const lateral = chimney[0], inner = innerOffset(lateral)
    chimney[0] = centerAt(at) - base + lateral + (Math.cos(heading)-1)*inner
    chimney[2] -= Math.sin(heading) * inner
  }

  const landmarkZ = landmark ? start - landmark.distance : 0
  const landmarkX = landmark ? centerAt(landmark.distance) - base + landmark.x : 0
  // Seedlings root in the lee of an established tree. Leave regular
  // breaks along the river and keep the opposite bank open for views.
  if (key==='ozark' || key==='boreal' || key==='timber') {
    const recruit = seededRandom(Math.imul(index+17,19237)^seed)
    const count = trees.length
    let remaining = recruit()<.25 ? 0 : 2
    // A dry pocket in the new flooded-oak relief must not add seedlings
    // above the regional stand limit, even when every mature tree fits.
    const limit = key!=='boreal' ? Math.min(treeCount,colors.treesPerSide*2) : treeCount
    for (let i=0;i<count && remaining && trees.length<limit*7;i+=7) {
      if (trees[i+6]!==0 || trees[i+3]<7 || recruit()<.32) continue
      const at = start-trees[i+2]
      const side = trees[i]+base-centerAt(at)
      if (Math.abs(side)>13) continue
      const x = side+Math.sign(side)*(1.1+recruit()*1.45)
      const d = at+(recruit()<.5 ? -1 : 1)*(1.42+recruit()*2.19)
      if (Math.abs(x)<7.1 || d<start+1 || d>start+segmentLength-1 ||
          landmark && Math.abs(d-landmark.distance)<6 && Math.abs(x-landmark.x)<4 ||
          sign && Math.abs(d-sign.distance)<4 && Math.sign(x)===Math.sign(sign.width)) continue
      const floor=earth(d,x)
      if (floor<waterline-.04 || floor>2.6) continue
      const inner=innerOffset(x), angle=headingAt(d)
      const px=centerAt(d)-base+x+(Math.cos(angle)-1)*inner
      const pz=start-d-Math.sin(angle)*inner
      let open=true
      for (let j=0;j<trees.length;j+=7) if ((trees[j]-px)**2+(trees[j+2]-pz)**2<2.25) open=false
      if (!open) continue
      trees.push(px,floor,pz,3.5+recruit()*2.3,recruit()*2*Math.PI,1,0)
      remaining--
    }
  }
  const scenicTrees = key === 'cypress' ? cypressStand(index, seed, earth, landmark, sign) : trees
  const landPoints = land.attributes.position
  const landColors = land.attributes.color
  const sunMask = projectTrees(index, scenicTrees, colors.conifers > .48)
  for (let i = 0; i < landPoints.count; i++) {
    const x = landPoints.getX(i), z = landPoints.getZ(i)
    let shade = 0
    if (landmark && Math.abs(z - landmarkZ) < 5.4) {
      const contact = Math.max(0, 1 - Math.hypot((x - landmarkX) / 4.5, (z - landmarkZ) / 4.1))
      shade = Math.max(shade, contact * .46)
    }
    // Landmarks end at tile boundaries. Fade only that local term to
    // keep both copies of a seam vertex identical.
    const local = Math.floor(i / offsets.length) * .5
    shade *= T.MathUtils.smoothstep(Math.min(local, segmentLength - local),0,2.2)
    landColors.setXYZ(i, landColors.getX(i) * (1 - shade), landColors.getY(i) * (1 - shade * .87),
      landColors.getZ(i) * (1 - shade * .70))
  }

  function mergedPacket(pieces) {
    if (!pieces.length) return null
    const geometry = mergeGeometries(pieces)
    for (const piece of pieces) piece.dispose()
    return pack(geometry)
  }
  batch = details
  dressFieldEdge({ key, index, seed, earth, waterline, landmark, sign, add })
  dressSouthernBank({ key, index, seed, earth, landmark, sign, add })
  for (const distant of [true,false]) {
    const bank = riverMargin(index,seed,key,earth,landmark,sign,distant)
    if (bank) (distant ? solids : details).push(bank)
  }
  dressColonies({key,index,seed,earth,waterline,sign,landmark,add})
  southernReach({key,index,seed,earth,landmark,sign,trees:scenicTrees,details,solids})
  if (key === 'ozark') {
    gravelBars({index,seed,earth,stone,bankPatch,add,branch})
    const bluff = limestone(index,seed,warp)
    if (bluff) solids.push(bluff)
  }
  if (colors.heartland) dressPlains({add,key,index,seed,earth,landmark,sign,details,solids,waterline})
  if (northern) {
    strand({key,index,seed,add,earth,waterline,stone,sign,landmark,branch})
    if (colors.index>=13) {
      const wall = thrustBeds(index,seed,warp)
      if (wall) solids.push(wall)
    }
  }
  const detail = mergedPacket(details)
  const solid = mergedPacket(solids)
  const reeds = []
  const bankBias = random() < .5 ? -1 : 1
  for (let i = 0; i < reedCount; i++) {
    const side = i % 3 === 0 ? -bankBias : bankBias
    const patch = Math.floor(i / 2) * 5.381
    const at = start + .55 + ((patch + between(.06, 1.63)) % (segmentLength - 1.1))
    const shore = .5 + .5 * Math.sin(at * .17 + side)
    let x = side * (3.51 + (i % 4 ? random() ** 1.4 * 1.85 : between(1.8, 5.2)) + shore * .38)
    if (sign && Math.abs(at - sign.distance) < 6 && Math.sign(sign.width) === side &&
      Math.abs(x) < Math.abs(sign.width) + 1.0) x += side * 2.4
    if (i % 4 === 0 && ['dunes', 'swamp', 'hardwood', 'tidal', 'lacustrine'].includes(colors.kind)) x += side * between(2.0, 8.5)
    const y = earth(at, x)
    const marsh = ['tidal', 'swamp', 'hardwood', 'lacustrine', 'slough', 'pothole'].includes(colors.kind)
    if (y < (marsh ? -1.06 : -.72) || marsh && y > .38 && i % 3) continue
    const heading = headingAt(at)
    reeds.push(centerAt(at) - base + x + (Math.cos(heading)-1)*innerOffset(x), y - .020, start - at - Math.sin(heading)*innerOffset(x))
    const fringe = expeditionBlend(at)
    vegetationTint.setHex(fringe.from.grass).lerp(otherTint.setHex(fringe.to.grass),fringe.blend)
    tint.setHex(0xf4e6c3).lerp(vegetationTint, .42 + random() * .32).toArray(reeds, reeds.length)
    if (i % 7 === 0) habitats.push({ distance: at, side, lateral: x, depth: waterline - y,
      kind: y < waterline ? 'shallow-water' : colors.habitats[1] })
  }
  const anchors = []
  if (index >= 0 && index % 4 === 0) {
    const placement = seededRandom(Math.imul(index + 511, 0x3598e1) ^ seed)
    for (const side of [-1, 1]) {
      for (const step of [0, 1, 2, 3, 4, 5]) {
        const distance = start + 13 + step * 1.8 + placement() * 2
        for (const width of [5.5, 7.4, 9.5, 12.7, 16.5]) {
          const lateral = side * (width + placement() * .7)
          const low = earth(distance, lateral)
          if (landmark && Math.abs(lateral - landmark.x) < 4.5 && Math.abs(distance - landmark.distance) < 6) continue
          const occupied = trees.some((x, at) => at % 7 === 0 &&
            Math.abs(start - distance - trees[at + 2]) < 1.2 && Math.abs(x + base - centerAt(distance) - lateral) < 1.9)
          if (occupied) continue
          if (width < 12.7 && low >= -.44 && low < 2) anchors.push({ kind: 'cover', distance, lateral, height: low })
          if (width > 5.5 && low < waterline - .07 && low > waterline - 2.3) {
            anchors.push({ kind: 'water', distance, lateral, height: waterline })
            if (low >= waterline - .44) anchors.push({ kind: 'bank', distance, lateral, height: waterline - .14 })
          }
        }
      }
      anchors.push({ kind: 'open', distance: start + 20, lateral: side * (7.1 + placement() * 1.4), height: 4.3 + placement() * 2.2 })
      if (!anchors.some(anchor => anchor.kind === 'water' && Math.sign(anchor.lateral) === side)) {
        // A wetland bird presented as a flyover still uses its local species
        // pool where the tile happens to have no safe, visible water anchor.
        anchors.push({ kind: 'flyover', distance: start + 21.3, lateral: side * 8.1, height: 4.8 })
      }
    }
  }
  const shoreGrass = []
  if (key === 'gulf') {
    const shoreline = seededRandom(Math.imul(index + 43, 0x14a4bd) ^ seed)
    for (const side of [-1, 1]) {
      let planted = 0
      for (let patch = 0; patch < 5 && planted < gulfGrassCount / 2; patch++) {
        const run = start + 2.5 + patch * 5.4 + shoreline() * 2
        const width = 4.6 + shoreline() * 5.2
        for (let stem = 0; stem < 5 && planted < gulfGrassCount / 2; stem++) {
          const at = run + (shoreline() - .5) * 3.2
          const x = side * (width + (shoreline() - .5) * 1.5)
          const y = earth(at, x)
          const heading = headingAt(at)
          if (Math.abs(x) < 3.7 || y < waterline - .22 || y > .12 ||
            sign && Math.abs(at - sign.distance) < 3 && Math.sign(sign.width) === side ||
            landmark && Math.abs(at - landmark.distance) < 4 && Math.abs(x - landmark.x) < 3) continue
          shoreGrass.push(centerAt(at) - base + x + (Math.cos(heading)-1)*innerOffset(x), y - .025,
            start - at - Math.sin(heading)*innerOffset(x), .75 + shoreline() * .86)
          planted++
        }
      }
    }
  } else if (key === 'cypress') {
    const bank = seededRandom(Math.imul(index + 119, 0xa4b51) ^ seed)
    for (const side of [-1, 1]) {
      for (let patch = 0; patch < 4; patch++) {
        const clump = start + 1.8 + patch * 6.9 + bank() * 2
        for (let stem = 0; stem < 2; stem++) {
          const at = clump + bank() * 1.7
          const x = side * (3.94 + bank() * .86)
          const y = earth(at, x)
          if (y < waterline - .30 || y > .34 || sign && Math.abs(at - sign.distance) < 3.6 && Math.sign(sign.width) === side) continue
          const heading = headingAt(at)
          shoreGrass.push(centerAt(at) - base + x + (Math.cos(heading)-1)*innerOffset(x), y - .025,
            start - at - Math.sin(heading)*innerOffset(x), .94 + bank() * .38)
        }
      }
    }
  } else if (colors.heartland || northern) {
    const plants = seededRandom(Math.imul(index + 267, 0x7b825e7) ^ seed)
    for (const side of [-1,1]) {
      for (let patch = 0; patch < 5; patch++) {
        const at = start + 3 + patch*5.6
        const shore = 5.0 + (key === 'manitoba' ? 17.5 : 12.8)*plants()**1.65
        for (let stem = 0; stem < (colors.heartland ? 1 : 3); stem++) {
          const distance = at + (plants()-.5)*4.2
          const x = side*(shore + (plants()-.5)*2.2)
          const y = earth(distance,x)
          const rush = key === 'prairie' || key === 'dakota' || key === 'manitoba'
          if (y < waterline - .27 || rush && y > .56 ||
            sign && Math.abs(distance-sign.distance) < 4 && Math.sign(sign.width) === side ||
            landmark && Math.abs(distance-landmark.distance) < 4 && Math.abs(x-landmark.x) < 3.6) continue
          const heading = headingAt(distance)
          const scale = (.66 + plants()*.81)*(key === 'sandhills' ? .78 : 1)
          shoreGrass.push(centerAt(distance)-base+x + (Math.cos(heading)-1)*innerOffset(x),y-.025,
            start-distance-Math.sin(heading)*innerOffset(x),scale)
        }
      }
    }
  }
  const ground = pack(land)
  const waterPacket = water ? pack(water) : null
  return { index, seed, bankRoots: bankRoots(index,scenicTrees), ground, detail, solid, water: waterPacket, reeds: new Float32Array(reeds), habitats, anchors, landmark: landmark ? { id: key + ':' + index + ':' + seed, ...landmark } : null,
    shoreGrass: new Float32Array(shoreGrass), plantType, sunMask, trees: new Float32Array(scenicTrees), crops: new Float32Array(crops), harvested, northern, treeStyle: winter ? 3 : colors.conifers > .48 ? 2
      : key === 'cypress' ? 4 : key === 'timber' ? 1 : 0, territory: key, chimney, sign }
}

function pack(geometry) {
  const buffers = {}
  for (const [name, attr] of Object.entries(geometry.attributes)) {
    const count = attr.array.length
    let values = attr.array
    let normalized = attr.normalized
    if (name === 'normal') {
      normalized = true
      values = new Int16Array(count)
      for (let i = 0; i < count; i++) values[i] = Math.round(attr.array[i] * 32767)
    } else if (name === 'color') {
      normalized = true
      values = new Uint8Array(count)
      for (let i = 0; i < count; i++) values[i] = Math.round(Math.min(1, attr.array[i]) * 255)
    } else if (name === 'fieldLayer') {
      values = new Uint8Array(attr.array)
    }
    buffers[name] = { values, itemSize: attr.itemSize, normalized }
  }
  geometry.computeBoundingSphere()
  const sphere = geometry.boundingSphere
  const packet = { buffers, index: geometry.index?.array ?? null,
    bounds: [...sphere.center.toArray(), sphere.radius] }
  geometry.dispose()
  return packet
}

// Shared distant silhouettes use solid color and a few shaped branches. No alpha
// overdraw or tile-specific buffers are needed for their mesh data.
function distantNeedles(snow) {
  const positions = [], colors = [], uv = [], indices = []
  const color = new T.Color()
  const sides = 11
  for (let tier = 0; tier < 7; tier++) {
    const level = .23 + tier * .104
    const spread = .258 * (1 - tier / 7) ** .78
    const starter = positions.length / 3
    for (let ring = 0; ring < 3; ring++) {
      for (let j = 0; j < sides; j++) {
        const angle = j / sides * Math.PI * 2 + tier * .77
        const fan = .83 + .16 * Math.sin(angle * 4 + tier * 1.4) + .10 * Math.cos(angle * 3 - tier)
        const radius = spread * fan * [.45, 1, .36][ring]
        positions.push(Math.cos(angle) * radius + Math.sin(tier * 1.8) * .021,
          level + [-.022, .027, .134][ring] + Math.sin(angle * 3 + tier) * .022,
          Math.sin(angle) * radius + .018 * Math.cos(tier * 1.3))
        uv.push(j / sides, ring * .5)
        color.setHex(snow ? (ring === 2 ? 0x91a7a1 : 0x506961) : ring === 2 ? 0x668675 : 0x3c594e)
          .multiplyScalar(.91 + .14 * Math.cos(tier + angle * 2.7)).toArray(colors, colors.length)
        if (!ring) continue
        const at = starter + ring * sides + j
        const next = starter + ring * sides + (j + 1) % sides
        indices.push(at, next, at - sides, next, next - sides, at - sides)
      }
    }
  }
  const mesh = new T.BufferGeometry()
  mesh.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  mesh.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  mesh.setIndex(indices)
  mesh.computeVertexNormals()
  const solid = mesh.toNonIndexed()
  mesh.dispose()
  return solid
}

export function createDistantTree(style) {
  const pieces = []
  function piece(shape, color, x, y, z, sx, sy, sz, lean = 0) {
    const geometry = shape.index ? shape.toNonIndexed() : shape.clone()
    geometry.scale(sx, sy, sz)
    geometry.rotateZ(lean)
    geometry.translate(x, y, z)
    const colors = new Float32Array(geometry.attributes.position.count * 3)
    const tint = new T.Color(color)
    for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i)
    geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
    pieces.push(geometry)
  }
  if (style === 2 || style === 3) {
    piece(twig, 0x605647, 0, .42, 0, .029, .87, .029)
    pieces.push(distantNeedles(style === 3))
    const result = mergeGeometries(pieces)
    for (const geometry of pieces) geometry.dispose()
    return result
  }
  const bark = style === 1 ? 0x756254 : 0x5c4b36
  piece(twig, bark, 0, .44, 0, .052, .89, .043, .05)
  piece(twig, bark, .118, .66, .028, .027, .49, .025, -.53)
  piece(twig, bark, -.119, .72, -.041, .025, .47, .026, .47)
  if (style === 4) {
    piece(stone, 0x73826b, -.08, .71, 0, .27, .09, .22)
    piece(stone, 0x667861, .07, .83, -.02, .24, .10, .22)
    piece(stone, 0x78816a, 0, .93, .03, .18, .085, .16)
  } else if (style !== 1) {
    piece(stone, 0xb3a17c, -.12, .81, -.04, .22, .16, .21, .21)
    piece(stone, 0xa8936f, .15, .77, .052, .23, .14, .20, -.17)
    piece(stone, 0xc4b791, .015, .93, 0, .20, .15, .17, .09)
  }
  const result = mergeGeometries(pieces)
  for (const geometry of pieces) geometry.dispose()
  return result
}
