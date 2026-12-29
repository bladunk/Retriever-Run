import { centerAt, segmentLength, slopeAt } from './trail.js'
import { waterProfiles } from './landscape-surfaces.js'
import { offsets } from './terrain-grid.js'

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
