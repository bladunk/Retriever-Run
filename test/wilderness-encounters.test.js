import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Group, MeshStandardMaterial, PerspectiveCamera, Vector3 } from 'three'
import { cameraLayout, newCameraState, updateFollow } from '../src/camera.js'
import { laneWidth } from '../src/runner.js'
import { regionAt } from '../src/expedition.js'
import { dressWildcard } from '../src/obstacle-forms.js'
import { createWildcardCourse } from '../src/wildcard-course.js'
import { wildernessCourse, encounters } from '../src/wilderness-encounters.js'
import { composeBanks, sections, makeEncounterBanks } from '../src/encounter-banks.js'
import { unpackObstacles } from '../src/obstacle-pack.js'

const course=seed=>wildernessCourse(dressWildcard(createWildcardCourse(seed),seed),seed)
const bytes=readFileSync(new URL('../src/assets/encounter-banks.bin',import.meta.url))
const pack=unpackObstacles(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),sections)

test('passages leave Wildcard timing, lanes, colliders, pickups and existing Forge selections intact',()=>{
  const seen=new Set(), endless=new Set()
  for(const seed of [0,1,6,11,12,17,22,24,27,2530698129]) {
    const next=course(seed), twin=course(seed), original=dressWildcard(createWildcardCourse(seed),seed)
    let previous
    for(let r=next();r.time<690;r=next()){
      assert.deepEqual(r,twin())
      const {encounter:e,...row}=r
      const base=original()
      for(const [i,item] of row.entities.entries()) {
        if(!item.form||base.entities[i].form)continue
        assert.equal(r.at,e.focus)
        assert.equal(item.form.solid,item.type)
        assert.ok(item.form.regions.includes(e.region))
        assert.ok(item.formVariant>=0&&item.formVariant<item.form.variants)
        const {form,formVariant,...bare}=item
        row.entities[i]=bare
      }
      assert.deepEqual(row,base)
      if(!e)continue
      const family=encounters.find(f=>f.id===e.id)
      assert.equal(e.region,regionAt(r.time).key)
      assert.ok(family.regions.includes(e.region))
      if(r.id===e.first) {
        if(previous) {
          assert.notEqual(e.id,previous.id)
          assert.ok(e.entry>=previous.exit+24)
        }
        assert.ok(e.entry<e.focusTime&&e.focusTime<e.exit)
        assert.ok(e.exit-e.entry>=3.8&&e.exit-e.entry<=7.25)
        previous=e
        seen.add(e.id)
        if(e.entry>=450)endless.add(e.id)
      }
      assert.equal(e,previous)
      if(r.at===e.focus)assert.ok(r.entities.some(o=>o.hazard&&family.anchors.includes(o.type)))
    }
  }
  assert.equal(seen.size,encounters.length)
  assert.ok(endless.size>=2)
})

test('all bank cuts have a planted foot and a trail-facing clearance envelope',()=>{
  const {index,attributes:{position}}=pack.geometry
  for(const section of sections)for(const {start,count} of pack.ranges[section.id]){
    let foot=Infinity
    for(let i=start;i<start+count;i++){
      const n=index.getX(i)
      assert.ok(n<position.count && position.getX(n)>=-.381 && Number.isFinite(position.getZ(n)),section.id)
      foot=Math.min(foot,position.getY(n))
    }
    assert.ok(foot<=.1,section.id+' '+foot)
  }
})

test('Ozark cut culling keeps projected vertices through both outer lanes and the center',()=>{
  const next=course(1)
  let plan
  for(let r=next();r.time<155;r=next())if(r.encounter?.id==='narrows'){
    plan=r.encounter
    break
  }
  assert.ok(plan)
  const aspect=320/568,layout=cameraLayout(aspect)
  const camera=new PerspectiveCamera(layout.fov,aspect,.1,190)
  const scene=new Group(), banks=makeEncounterBanks(scene,pack,new MeshStandardMaterial(),camera)
  const {index,attributes:{position}}=pack.geometry
  const v=new Vector3()
  banks.queue(plan)
  for(const lane of [-1,0,1]){
    const view=newCameraState()
    let inView=0
    for(let origin=plan.at-12;origin<plan.end;origin+=4){
      updateFollow(view,layout,origin,lane*laneWidth,4/22,false)
      camera.position.set(view.x,view.y,view.z)
      camera.lookAt(view.tx,view.ty,view.tz)
      camera.updateMatrixWorld()
      banks.update(origin)
      for(const mesh of scene.children){
        const dz=mesh.section.d-origin
        if(dz>=85 || dz<=-19)continue
        const {start,count}=mesh.range
        for(let i=start;i<start+count;i++){
          v.fromBufferAttribute(position,index.getX(i)).applyMatrix4(mesh.matrixWorld).project(camera)
          if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))<=1){
            assert.ok(mesh.visible,mesh.section.id+' clipped in lane '+lane)
            inView++
            break
          }
        }
      }
    }
    assert.ok(inView>0)
  }
  assert.ok(banks.read().culled>0)
  banks.reset()
  assert.equal(banks.read().tested,0)
  assert.equal(banks.read().culled,0)
})

test('each passage follows the trail, reuses the same geometry and clears on exit and restart',()=>{
  const scene=new Group()
  const banks=makeEncounterBanks(scene,pack,new MeshStandardMaterial())
  const next=course(17)
  for(let r=next();r.time<1800;r=next()){
    const plan=r.encounter
    if(!plan || r.id!==plan.first)continue
    const pieces=composeBanks(plan)
    assert.deepEqual(pieces,composeBanks(plan))
    assert.ok(pieces.length<=50)
    assert.ok(pieces.every(p=>p.side*p.x>4.4))
    banks.queue(plan)
    banks.update(plan.focus)
    assert.ok(banks.read().visible>0)
    const count=scene.children.length
    banks.queue(plan)
    assert.equal(scene.children.length,count)
    for(const mesh of scene.children.filter(m=>m.visible)){
      assert.equal(mesh.geometry,pack.geometry)
      mesh.onBeforeRender()
      assert.deepEqual(pack.geometry.drawRange,mesh.range)
      mesh.onAfterRender()
    }
    banks.update(plan.end+41)
    assert.equal(banks.read().visible,0)
    banks.queue(plan)
    banks.update(plan.at)
    banks.reset()
    assert.equal(banks.read().visible,0)
    assert.equal(banks.read().lastPassage,undefined)
    assert.equal(scene.children.length,count)
  }
  assert.ok(scene.children.length>0)
})
