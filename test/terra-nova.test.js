import test from 'node:test'
import assert from 'node:assert/strict'
import { expeditionRegions, expeditionBlend } from '../src/expedition.js'
import { terrainElevation } from '../src/landforms.js'
import { segmentLength, trailHeight } from '../src/trail.js'
import { shoulder } from '../src/trail-margin.js'
import { buildTile } from '../src/terrain-geometry.js'
import { offsets, tileFloor } from '../src/terrain-grid.js'

test('each landscape varies both shoulders while leaving the entire contact corridor alone', () => {
  for (const region of expeditionRegions) {
    for (const side of [-1,1]) {
      const edges = []
      for (let i=0;i<240;i++) {
        const d = region.marker+95+i*.5
        const zone = expeditionBlend(d)
        edges.push(shoulder(d,side,zone).edge)
        for (const x of [0,.8,1.6,2.3,2.45,2.8,3.08])
          assert.equal(terrainElevation(d,x*side),trailHeight(d,x*side)-.008)
      }
      assert.ok(Math.min(...edges)>=1.3)
      assert.ok(Math.max(...edges)-Math.min(...edges)>1.1,region.key)
    }
  }
})

test('adjacent ground packets agree on blended materials, shade and normals at bends', () => {
  for (const region of expeditionRegions) {
    const index = Math.round(region.marker / segmentLength)
    const a = buildTile(index,7).ground.buffers
    const b = buildTile(index+1,7).ground.buffers
    for (const key of ['color','regionalSurface','landStyle','normal','uv']) {
      const n = a[key].itemSize * offsets.length
      for (let i=0;i<n;i++) {
        const delta = Math.abs(a[key].values.at(i-n)-b[key].values[i])
        assert.ok(delta <= (key==='normal'?2:0),region.key+' '+key+' '+i+' delta '+delta)
      }
    }
  }
})

test('bank support follows the mesh diagonal, including the last row and outer column', () => {
  const positions = new Float32Array(offsets.length*61*3)
  // Only the far corner of this quad is raised.
  positions[positions.length-2] = 4
  const earth = tileFloor(30,positions)
  assert.equal(earth(59.625,66),0)
  assert.equal(earth(59.875,74),2)
  assert.equal(earth(60,78),4)
})
