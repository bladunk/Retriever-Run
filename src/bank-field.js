import { centerAt, seededRandom, segmentLength, slopeAt } from './trail.js'
import { waterProfiles } from './landscape-surfaces.js'
import { offsets } from './terrain-grid.js'

// Wave slopes from the Waterworks spectrum. Integer harmonics close on the
// repeat boundary. The third channel carries crest height, the fourth grit.
export function waveSpectrum(size = 64) {
  const random = seededRandom(47)
  const waves = new Float32Array(size*size*3)
  const bytes = new Uint8ClampedArray(size*size*4)
  for (let k=0; k<28; k++) {
    const angle = random()*Math.PI, radius = 2+random()**2*size*.18
    const a = Math.round(Math.sin(angle)*radius), b = Math.round(Math.cos(angle)*radius)
    const phase = random()*Math.PI*2
    for (let j=0; j<size; j++) for (let i=0; i<size; i++) {
      const f = (i*a+j*b)*Math.PI*2/size+phase, p = 3*(j*size+i)
      const slope = Math.cos(f)/radius
      waves[p] += a*slope
      waves[p+1] += b*slope
      waves[p+2] += Math.sin(f)
    }
  }
  for (let i=0; i<size*size; i++) {
    for (let c=0;c<3;c++) bytes[i*4+c]=128+waves[3*i+c]*(c===2 ? 14 : 20)
    bytes[i*4+3]=255*random()
  }
  return new Uint8Array(bytes.buffer)
}

// Reuse the water grid's UV and normal slots for velocity and actual bed
// colour. Sample at the same warped positions as Terra Nova's ground mesh.
// The flow bends with the river and drifts away from rising shelves.
export function bedSample(d, col, row, heights, colors, uv, soil, i, zone) {
  const k = (row+col)*3
  const level = heights[k+1]
  const left = Math.max(0,col-1), right = Math.min(offsets.length-1,col+1)
  const gradient = (heights[(row+right)*3+1]-heights[(row+left)*3+1])/(offsets[right]-offsets[left])
  const speed = waterProfiles[zone.from.key][1]*(1-zone.blend)+waterProfiles[zone.to.key][1]*zone.blend
  const rate = speed*(.20+.80*Math.min(1,Math.max(0,(-.55-level)*2.1)))
  uv[i*2] = rate*(-slopeAt(d)-.43*Math.tanh(gradient)+.12*Math.sin(d*.18+offsets[col]*.28))
  uv[i*2+1] = rate
  for (let c=0;c<3;c++) soil[i*3+c]=Math.round(255*Math.min(1,Math.max(0,colors[k+c])))
}

// Two banks, one representative stem per five metres. Store the actual
// planted centre, within-strip distance, foot elevation and height. A view
// turn changes the reflected ray, never the selected trees.
export const stripLength = 5
export const strips = segmentLength / stripLength
export function bankRoots(index, trees) {
  const roots = new Float32Array(strips*2*4)
  const origin = centerAt(index*segmentLength)
  for (let i=0; i<trees.length; i+=7) {
    const z = -trees[i+2]
    const lane = centerAt(index*segmentLength+z)
    const x = origin+trees[i]
    const column = Number(x>lane)
    const strip = Math.min(strips-1,Math.max(0,Math.floor(z/stripLength)))
    const j = (strip*2+column)*4
    if (Math.abs(x-lane)>24 || roots[j+3] && Math.abs(roots[j]-lane)<Math.abs(x-lane)) continue
    roots[j]=x
    roots[j+1]=z-strip*stripLength
    roots[j+2]=trees[i+1]+.55
    roots[j+3]=trees[i+3]
  }
  return roots
}
