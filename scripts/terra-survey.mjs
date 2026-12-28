// Run from either checkout with node /path/to/terra-survey.mjs.
// Use full packed geometry, including the bend warp, to check tree pivots.
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { Ray, Vector3 } from 'three'

const source = name => import(pathToFileURL(resolve('src', name + '.js')))
const { expeditionRegions } = await source('expedition')
const { buildTile } = await source('terrain-geometry')
const { segmentLength } = await source('trail')
const down = new Ray(new Vector3(),new Vector3(0,-1,0))
const a = new Vector3(), b = new Vector3(), c = new Vector3(), hit = new Vector3()

function contacts(tile, gaps) {
  const { index, buffers } = tile.ground
  const p = buffers.position.values
  for (let i=0; i<tile.trees.length; i+=7) {
    down.origin.set(tile.trees[i],100,tile.trees[i+2])
    let found = false
    for (let n=0; n<index.length; n+=3) {
      a.fromArray(p,3*index[n])
      b.fromArray(p,3*index[n+1])
      c.fromArray(p,3*index[n+2])
      if (down.intersectTriangle(a,b,c,false,hit)) {
        gaps.push(tile.trees[i+1] - hit.y)
        found = true
        break
      }
    }
    if (!found) throw Error('Tree outside grid ' + tile.index)
  }
}

function widths({ ground }, samples) {
  const { uv, regionalSurface } = ground.buffers
  const columns = uv.values.length / (2*(segmentLength*2+1))
  // First 50% material transition looking outward on each side.
  for (let row=0;row<segmentLength*2;row++) {
    let width = 0
    for (const side of [-1,1]) {
      let prev = row*columns + (columns-1)/2
      let next = prev+side
      while (regionalSurface.values[2*next+1] < .5) {
        prev = next
        next += side
      }
      const low = regionalSurface.values[2*prev+1]
      const f = (.5-low)/(regionalSurface.values[2*next+1]-low)
      width += side*2.5*(uv.values[2*prev]*(1-f)+uv.values[2*next]*f)
    }
    samples.push(width)
  }
}

const round = v => +v.toFixed(3)
const output = []
for (const { key, marker } of expeditionRegions) {
  const gaps = [], samples = []
  let triangles = 0
  for (let i=0;i<4;i++) {
    const tile = buildTile(Math.ceil(marker/segmentLength)+3+i,7)
    contacts(tile,gaps)
    widths(tile,samples)
    for (const packet of [tile.ground,tile.water,tile.detail,tile.solid])
      triangles += (packet?.index?.length ?? 0)/3
  }
  samples.sort((a,b)=>a-b)
  output.push({ key, widthP10:round(samples[24]), widthP90:round(samples[216]),
    trees:gaps.length, above10cm:gaps.filter(g=>g>.1).length,
    maxGap:round(Math.max(0,...gaps)), trianglesPerTile:triangles/4 })
}
console.log(JSON.stringify(output,null,2))
