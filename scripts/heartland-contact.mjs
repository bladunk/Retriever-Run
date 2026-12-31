// Downward rays onto the packed, bent mesh. Check the actual instance
// positions used by the renderer, including their small planting offsets.
import assert from 'node:assert/strict'
import { Ray, Vector3 } from 'three'
import { buildTile } from '../src/terrain-geometry.js'
import { expeditionRegions } from '../src/expedition.js'
import { segmentLength } from '../src/trail.js'
import { offsets } from '../src/terrain-grid.js'

const ray = new Ray(new Vector3(),new Vector3(0,-1,0))
const a=new Vector3(), b=new Vector3(), c=new Vector3(), hit=new Vector3()
const result=[]
for (const seed of [7,17,31]) for (const region of expeditionRegions.filter(r=>process.argv.includes('--migration') ? true : process.argv.includes('--northern') ? r.index>=10 : r.heartland)) {
  const counts={trees:0,crops:0,shoreGrass:0,reeds:0}
  let outside=0, gap=0, deepest=0
  // Stratify samples across each reach. The bend warp displaces z by up
  // to 5.5 m, so include twelve grid rows on either side of each sample.
  for (let n=1;n<26;n+=5) {
    const index=Math.ceil(region.marker/segmentLength)+n
    const tile=buildTile(index,seed)
    const indices=tile.ground.index
    const xyz=tile.ground.buffers.position.values
    const stride=(offsets.length-1)*6
    for (const [part,size] of [['trees',7],['crops',6],['shoreGrass',4],['reeds',6]]) {
      const points=tile[part]
      for (let j=0;j<points.length;j+=size) {
        const row=Math.floor(-points[j+2]*2)
        ray.origin.set(points[j],50,points[j+2])
        let found=false
        const end=Math.min(indices.length,(row+13)*stride)
        for (let k=Math.max(0,(row-12)*stride);k<end;k+=3) {
          a.fromArray(xyz,indices[k]*3)
          b.fromArray(xyz,indices[k+1]*3)
          c.fromArray(xyz,indices[k+2]*3)
          if (!ray.intersectTriangle(a,b,c,false,hit)) continue
          const delta=points[j+1]-hit.y
          gap=Math.max(gap,delta)
          deepest=Math.min(deepest,delta)
          counts[part]++
          found=true
          break
        }
        if (!found) outside++
      }
    }
  }
  result.push({seed,region:region.key,...counts,outside,gap,deepest})
}
console.log(JSON.stringify(result,null,2))
assert.ok(result.every(r=>!r.outside && r.gap<.01 && r.deepest>-.06))
