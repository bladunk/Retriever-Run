import { centerAt, headingAt, segmentLength } from './trail.js'
import { terrainElevation } from './landforms.js'

export const offsets = [-78, -62, -48, -35, -23, -15, -10, -8, -6, -5.2, -4.3, -3.6, -3.2, -2.45, -1.6, -.8, 0,
  .8, 1.6, 2.45, 3.2, 3.6, 4.3, 5.2, 6, 8, 10, 15, 23, 35, 48, 62, 78]

export const innerOffset = x => Math.max(-5.5, Math.min(5.5, x))

// Interpolate the actual two triangles of the half-metre ground grid.
// Elsewhere the continuous bank can be metres above the coarse far mesh.
export function tileFloor(start, positions) {
  const stride = offsets.length
  return (distance, x) => {
    const row = (distance-start)*2
    if (row < 0 || row > segmentLength*2 || Math.abs(x) > 78) return terrainElevation(distance,x)
    const r = Math.min(Math.floor(row), segmentLength*2-1)
    let c = x < 0 ? 0 : 16
    while (offsets[c+1] < x) c++
    const u = (x-offsets[c])/(offsets[c+1]-offsets[c])
    const v = row-r
    const a = (r*stride+c)*3+1
    const b = a + stride*3
    if (u+v <= 1) return positions[a]*(1-u-v) + positions[a+3]*u + positions[b]*v
    return positions[b+3]*(u+v-1) + positions[a+3]*(1-v) + positions[b]*(1-u)
  }
}

// A tile's end normals otherwise see only half the slope. Use centred
// differences in the same world basis at both copies of each shared row.
export function joinNormals(land, start) {
  const {position, normal} = land.attributes
  for (const row of [0, segmentLength*2]) {
    const d = start + row/2
    const prev = headingAt(d-.5), next = headingAt(d+.5)
    const dx = centerAt(d+.5)-centerAt(d-.5)
    const first = row*offsets.length
    for (let i=0; i<offsets.length; i++) {
      const x = offsets[i], inner = innerOffset(x)
      const left = first+Math.max(0,i-1), right = first+Math.min(i+1,offsets.length-1)
      const ax = position.getX(right)-position.getX(left)
      const ay = position.getY(right)-position.getY(left)
      const az = position.getZ(right)-position.getZ(left)
      const bx = dx + inner*(Math.cos(next)-Math.cos(prev))
      const by = terrainElevation(d+.5,x)-terrainElevation(d-.5,x)
      const bz = -1 - inner*(Math.sin(next)-Math.sin(prev))
      const nx = ay*bz-az*by, ny = az*bx-ax*bz, nz = ax*by-ay*bx
      const length = Math.hypot(nx,ny,nz)
      normal.setXYZ(first+i,nx/length,ny/length,nz/length)
    }
  }
}
