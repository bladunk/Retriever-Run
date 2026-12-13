import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createGauntletCourse } from '../src/gauntlet-course.js'
import { createUntamedCourse } from '../src/untamed-course.js'
import { wildcardCourseRuleset, gauntletCourseRuleset, untamedCourseRuleset, selectHuntCourse } from '../src/ruleset.js'
import { simulateMastery } from '../scripts/mastery-survey.mjs'
import { verifyGauntletReplay } from '../src/ranked-replay.js'
import { openLodge, saveKey } from '../src/lodge-save.js'
import { newRun, reactionWindow } from '../src/runner.js'
import { challengeDirector } from '../src/difficulty.js'
import { riverMargin } from '../src/river-margin.js'
import { terrainElevation } from '../src/landforms.js'
import { fitGrove } from '../src/canopy.js'
import { forestModel } from '../src/forest-models.js'
import { centerAt } from '../src/trail.js'
import { expeditionRegions } from '../src/expedition.js'
import { skyline, updateHorizon, horizonShader } from '../src/frontier-sky.js'
import { alpineView } from '../src/alpine-landscape.js'

test('Untamed is local, respects a signed ticket and preserves every row through the handoff', () => {
  assert.equal(selectHuntCourse(),wildcardCourseRuleset)
  assert.equal(selectHuntCourse({untamed:true}),untamedCourseRuleset)
  assert.equal(selectHuntCourse({untamed:true,ticket:{course:gauntletCourseRuleset}}),gauntletCourseRuleset)
  for (const seed of [0,1,7,13,1001,2530698129]) {
    const before=createGauntletCourse(seed), after=createUntamedCourse(seed)
    let row
    do {
      row=before()
      assert.deepEqual(after(),row)
    } while(row.time<454)
    let streak=0,choices=0,stationary=0
    const verbs=new Set()
    for(let n=0;n<130;n++){
      const next=after()
      assert.ok(next.decisionReserve>=reactionWindow)
      assert.equal(new Set(next.exits).size,next.exits.length)
      streak=next.cross?streak+1:0
      assert.ok(streak<=1)
      if(row.lane===next.lane) {
        stationary++
        assert.ok(next.gate)
      }
      choices+=Number(next.exits.length>1)
      verbs.add(next.gate?.action ?? 'lateral')
      row=next
    }
    assert.equal(verbs.size,3)
    assert.ok(choices>=12 && stationary>=4)
  }
})
test('both Untamed lines survive a collision-checked guided pass and cannot be a signed Gauntlet submission',()=>{
  const run=simulateMastery(7,516,{untamed:true})
  const generator=createUntamedCourse(7)
  const alternate=simulateMastery(7,516,{untamed:true,alternative:true,delay:.48,
    observeRow:row=>assert.deepEqual(row,generator())})
  assert.equal(run.spawns,alternate.spawns)
  assert.equal(run.contact,null)
  assert.equal(alternate.contact,null)
  assert.notDeepEqual(run.trace.actions,alternate.trace.actions)
  assert.deepEqual(simulateMastery(7,516,{untamed:true}),run)
  assert.equal(verifyGauntletReplay(7,run.trace),null)
})
test('separate solo records round-trip without replacing earlier bests or other profiles',()=>{
  const mem=new Map([[saveKey,JSON.stringify({version:7,active:1,players:[
    {id:1,gauntletBest:272,masteryBest:901},{id:2,gauntletBest:106} ]})]])
  const store=()=>openLodge(()=>({getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)}))
  const lodge=store()
  const tracker=lodge.beginRun(undefined,untamedCourseRuleset)
  const run=Object.assign(newRun(challengeDirector),{elapsed:15,distance:210,scoreBonus:114})
  assert.ok(lodge.finalize(1,tracker,run,'log').saved)
  assert.equal(lodge.finalize(1,tracker,run,'log'),null)
  const saved=store()
  assert.deepEqual(saved.players().map(p=>[p.gauntletBest,p.masteryBest,p.untamedBest]),[[272,901,324],[106,0,0]])
  assert.equal(saved.board('score',untamedCourseRuleset)[0].score,324)
  assert.deepEqual(saved.board('score',gauntletCourseRuleset),[])
})
test('wind allowance constrains near trees and releases the full crown away from play',()=>{
  for (const kind of ['willow','cottonwood','blackSpruce','fir']) {
    for (const compact of [true,false]) {
      const geometry=forestModel(kind,compact,1)
      const root=new T.Vector3(7.6,0,0)
      const narrow=fitGrove(14,root,12,14,geometry)
      assert.ok(narrow>2 && narrow<14)
      root.x=26
      assert.equal(fitGrove(14,root,12,14,geometry),14)
    }
  }
})
test('regional margins use bounded repeatable batches, including after the ninth alpine pass',()=>{
  const passes=new Set()
  for(let i=0;i<9;i++) passes.add(alpineView(12800+i*570).to.name)
  assert.equal(passes.size,9)
  for(const {marker,key} of expeditionRegions) {
    const make=()=>riverMargin(Math.floor(marker/30)+1,7,key,terrainElevation,null,null,false)
    const a=make(),b=make()
    assert.deepEqual(a.attributes.position.array,b.attributes.position.array)
    assert.ok(a.attributes.position.count<=4*(26*4+32))
    assert.ok(a.attributes.uv.array.every(f=>Number.isFinite(f)&&f>=0&&f<=1))
    a.dispose()
    b.dispose()
  }
})
test('the sky and its reflection have a continuous world bearing through turns and alpine handoffs',()=>{
  assert.ok(!horizonShader.includes('viewMatrix'))
  const mountain=expeditionRegions.at(-1)
  for(let d=0;d<22100;d+=3) {
    updateHorizon({from:mountain,to:mountain,blend:0},d)
    assert.equal(skyline.horizonView.value.y,centerAt(d)/3600)
    const before=skyline.horizonView.value.y
    updateHorizon({from:mountain,to:mountain,blend:0},d+.5)
    assert.ok(Math.abs(skyline.horizonView.value.y-before)<.0001)
  }
})

test('inner foliage spans the leaf cutout and alpine snowmelt is continuous at tile boundaries',()=>{
  for(const kind of ['willow','cottonwood','bottomlandOak','fir']) {
    for(const compact of [true,false]) {
      const {uv}=forestModel(kind,compact).attributes
      const samples=[]
      for(let i=0;i<uv.count;i++) if(uv.getX(i)<0) {
        const u=-uv.getX(i)
        assert.ok(kind==='fir' ? u>.5&&u<1 : u>0&&u<.5)
        samples.push(uv.getY(i))
      }
      assert.ok(Math.max(...samples)-Math.min(...samples)>.35)
    }
  }
  let previous=0
  const bands=new Set()
  for(let d=11000;d<22000;d++) {
    const {from,to,blend}=alpineView(d)
    const thaw=from.thaw + (to.thaw-from.thaw)*blend
    assert.ok(thaw>=0&&thaw<=1&&Math.abs(previous-thaw)<.012)
    if(blend===1) {
      assert.ok(Math.abs(thaw-to.thaw)<1e-12)
      bands.add(to.thaw)
    }
    previous=thaw
  }
  assert.equal(bands.size,9)
})
