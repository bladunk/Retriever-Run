import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { forms, dressWildcard } from '../src/obstacle-forms.js'
import { unpackObstacles, obstacleMesh } from '../src/obstacle-pack.js'
import { obstacles } from '../src/obstacles.js'
import { regionAt } from '../src/expedition.js'
import { fallenVariant } from '../src/fallen-timber.js'
import { clearsHazard } from '../src/runner.js'
import { createWildcardCourse } from '../src/wildcard-course.js'

test('every regional cut draws distinct finite triangles inside one shared allocation', () => {
  const bytes=readFileSync(new URL('../src/assets/obstacle-forge.bin',import.meta.url))
  const buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
  assert.throws(()=>unpackObstacles(buffer.slice(0,-4)),/pack header/)
  const pack=unpackObstacles(buffer)
  const {geometry:g}=pack
  const {position:p}=g.attributes
  const seen=new Set()
  let start=0
  for(const form of forms) for(let i=0;i<form.variants;i++) {
    const mesh=obstacleMesh(pack,form,i,null)
    assert.equal(mesh.geometry,g)
    mesh.onBeforeRender()
    assert.equal(g.drawRange.start,start)
    const points=g.index.array.subarray(start,start+g.drawRange.count)
    const coords=new Float32Array(points.length*3)
    for(let j=0;j<points.length;j++) {
      assert.ok(points[j]<p.count)
      coords.set(p.array.subarray(3*points[j],3*points[j]+3),3*j)
    }
    assert.ok(coords.every(Number.isFinite))
    // Guard against bad units, floating solids, impassable branches and
    // decorations extending into the adjacent running line. Dimensions in metres.
    const [reach,low,high]={
      branch:[1.40,3,3.5], tree:[.48,1,1.36], fallen:[1.22,1.6,2.55],
      tractor:[1.01,2.2,2.5], fence:[1.14,1.1,1.3],
    }[form.solid]??[1.15,.4,.78]
    let foot=Infinity,peak=-Infinity
    for(let j=0;j<coords.length;j+=3) {
      const x=Math.abs(coords[j]),y=coords[j+1]
      assert.ok(x<reach,form.id)
      if(form.solid==='branch'&&x<.47)assert.ok(y>1.1,form.id)
      peak=Math.max(peak,y)
      foot=Math.min(foot,y)
    }
    assert.ok(foot<.05&&low<=peak&&peak<=high,form.id+' '+foot+' .. '+peak)
    seen.add(createHash('sha256').update(coords).digest('hex'))
    start+=points.length
    mesh.onAfterRender()
    assert.equal(g.drawRange.count,Infinity)
  }
  assert.equal(start,g.index.count)
  assert.equal(seen.size,forms.length*3)
})

test('decorated solids retain swept jump, slide and adjacent lane clearances', () => {
  for(const form of forms) for(const pace of [16,29,32]) {
    const item={hazard:true,type:form.solid,lane:0,distance:125,form,formVariant:0}
    const action=obstacles[form.solid].route
    assert.equal(clearsHazard(0,item,'run',pace),false,form.id)
    for(const lane of [-1,1]) assert.equal(clearsHazard(lane,item,'run',pace),true,form.id)
    // A centered jump can also clear the short stump despite its suggested dodge.
    if(item.type==='tree') assert.ok(clearsHazard(0,item,'jump',pace))
    else if(action!=='dodge') assert.equal(clearsHazard(0,item,action,pace),true,form.id)
    else for(const move of ['jump','slide']) assert.equal(clearsHazard(0,item,move,pace),false,form.id)
  }
})

test('Wildcard decoration is stable, region specific and leaves every solved entity intact', () => {
  const seen=new Set()
  for(const seed of [1,6,8,9]) {
    const original=createWildcardCourse(seed)
    const next=dressWildcard(createWildcardCourse(seed),seed)
    const again=dressWildcard(createWildcardCourse(seed),seed)
    for(let row=next();row.time<635;row=next()) {
      assert.deepEqual(row,again())
      const entities=row.entities.map(({form,formVariant,...e})=>{
        if(form) {
          seen.add(form.id)
          assert.ok(e.hazard&&!e.wide)
          assert.equal(e.type,form.solid)
          assert.ok(form.regions.includes(regionAt(row.time).key))
          assert.ok(Number.isInteger(formVariant)&&formVariant>=0&&formVariant<form.variants)
          if(e.type==='fallen') assert.equal(formVariant,fallenVariant(e.distance,e.lane))
        }
        return e
      })
      assert.deepEqual({...row,entities},original())
    }
  }
  assert.deepEqual(seen,new Set(forms.map(f=>f.id)))
})
