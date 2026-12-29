// The terrain worker projects springy crowns once from their rest poses.
// Absolute landscape X and route metres give both copies of a tile edge
// the same lookup, even while the local renderer origin moves around bends.
import { centerAt, seededRandom, segmentLength } from './trail.js'
import { expeditionBlend } from './expedition.js'

export const density = 3, width = 216, pages = 7
export const rows = segmentLength * density, stride = width * rows
export const period = segmentLength * pages
export const wrap = (x, n) => ((x % n) + n) % n

// Sun azimuth and elevation, diffuse lift, then shade in the existing single
// lighting pass. Values blend on the shared atmosphere transitions.
export const flywayLight = [[-.23,.115,1.06,.03],[-.43,.255,.84,.24],[-.30,.16,.94,.08],
  [-.42,.20,.84,.19],[-.34,.246,.98,.14],[-.61,.36,1.04,.03],[-.26,.16,1.06,.10],
  [-.59,.31,1.10,.09],[-.45,.26,1.03,.04],[-.31,.20,1.09,-.02],
  [-.32,.18,1.18,.06],[-.61,.25,1.03,.25],[-.51,.30,1.15,.12],[-.59,.24,1.03,.20],[-.45,.28,1.09,.18]]
export const daylight = [.06, .16, -.10, -.33, .26, .42, .35, .52, .18, .04, -.12, .17, -.27, .36, .51]

export function projectTrees(index, trees, conifers) {
  // A caster may reach a receiver on either neighbour. One byte per texel,
  // no colour conversion or dynamic shadow-camera passes.
  const pixels = new Uint8Array(3 * stride)
  const start = index * segmentLength
  const origin = centerAt(start)
  const region = expeditionBlend(start + segmentLength * .5)
  const a = region.from.index, b = region.to.index
  const lerp = (x,y) => x + (y-x)*region.blend
  const az = lerp(flywayLight[a][0], flywayLight[b][0])
  const elevation = lerp(flywayLight[a][1], flywayLight[b][1]) + .23 * lerp(daylight[a],daylight[b])
  const slope = .82 + (az + .58) * .29
  const norm = Math.hypot(az, slope)
  const east = -az / norm, south = slope / norm
  const random = seededRandom(index ^ 0x56a25e)

  // Soft oriented splats. Compose opacity by maximum so two overlapping
  // trees cannot turn an already shaded lane black.
  function dab(x, y, depth, breadth, strength) {
    const dx = density * (depth * east + breadth * south)
    const dy = density * (depth * south + breadth * east)
    const x0 = Math.max(0,Math.ceil(x-dx)), x1 = Math.min(width-1,Math.floor(x+dx))
    const y0 = Math.max(0,Math.ceil(y-dy)), y1 = Math.min(rows*3-1,Math.floor(y+dy))
    for (let v = y0; v <= y1; v++) {
      for (let u = x0; u <= x1; u++) {
        const along = ((u-x)*east - (v-y)*south) / (density*depth)
        const side = ((u-x)*south + (v-y)*east) / (density*breadth)
        const q = Math.min(1,(1-along*along-side*side)*1.62)
        if (q <= 0) continue
        const k = v * width + u
        pixels[k] = Math.max(pixels[k],strength * q*q*(3-2*q))
      }
    }
  }
  for (let i=0; i<trees.length; i+=7) {
    const x = width*.5 + density * (origin+trees[i]) - .5
    const y = rows - density*trees[i+2] - .5
    const h = trees[i+3]
    const reach = Math.min(24, (h + Math.max(-1,trees[i+1])) * (2.56 - elevation*2.2))
    const r = Math.min(5,h*(conifers ? .16 : .31))
    dab(x,y,1.2,.88,212)
    dab(x+east*reach*density*.46,y-south*reach*density*.46,reach*.51,.31+h*.011,171)
    // Use separate crowns and branchlets, with skylight gaps between them.
    for (let j=0; j<11; j++) {
      const f = random()
      const at = reach * (conifers ? .23+f*.71 : .45+f*.47)
      const span = r * (conifers ? 1.18-f*.94 : .65+.35*Math.sin(f*Math.PI))
      const side = (random()*2-1)*span
      const u = x+density*(east*at+south*side), v = y+density*(east*side-south*at)
      dab(u,v,.4+span*.84,.4+span*.53,87+random()*85)
      for (let k=0; k<7; k++) {
        const radius = .29+random()*.57
        dab(u+(random()-.5)*span*density*1.5,v+(random()-.5)*span*density*1.5,radius*1.58,radius,139+random()*115)
      }
    }
  }
  return pixels
}

// Recompose only receivers touched by this arrival. Check identity AND seed
// because slots are reused after restarts and workers return out of order.
export function receiveTrees(atlas, index, slot, seedAt) {
  for (let j=index-1; j<=index+1; j++) {
    if (slot(j).wanted !== j) continue
    const base = wrap(j,pages)*stride
    let initialized = false
    for (let i=j-1; i<=j+1; i++) {
      const source = slot(i)
      if (source.index !== i || source.seed !== seedAt(i) || !source.sunMask) continue
      const offset = (1+j-i)*stride
      if (!initialized) {
        atlas.set(source.sunMask.subarray(offset,offset+stride),base)
        initialized = true
      } else {
        for (let k=0; k<stride; k++) atlas[base+k] = Math.max(atlas[base+k],source.sunMask[offset+k])
      }
    }
    if (!initialized) atlas.fill(0,base,base+stride)
  }
}

// Average over the length of a moving coat, not just a single paw-sized
// patch. This suppresses high frequency flashes without lag at takeoff.
export function coatCover(atlas, worldX, distance) {
  const u = worldX*density + width*.5 - .5
  const v = distance*density - .5
  const x = Math.floor(u), y = Math.floor(v)
  if (x<0 || x>=width-1) return 0
  let sum = 0
  const radius = Math.round(density*1.5)
  for (let i=1-radius; i<=radius; i++) {
    const k = wrap(i+y,rows*pages)*width+x
    sum += (atlas[k]+(atlas[k+1]-atlas[k])*(u-x)) * Math.max(0,radius-Math.abs(i-(v-y)))
  }
  return sum/(radius*radius*255)
}
