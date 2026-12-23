import test from 'node:test'
import assert from 'node:assert/strict'
import { createWildcardCourse } from '../src/wildcard-course.js'
import { jumpHeight } from '../src/collision.js'
import { speedAtTime, masteryDirector } from '../src/difficulty.js'
import { reactionWindow, laneSwipeInterval } from '../src/runner.js'
import { courseDiagnostics, courseHistory } from '../src/course-diagnostics.js'
import { wildcardCourseRuleset } from '../src/ruleset.js'

test('a recovery lets every incoming route continue straight and timed strings have a finite budget',()=>{
  for(const seed of [0,7,17,2530698129]){
    const next=createWildcardCourse(seed)
    let previous,chain=0
    for(let r=next();r.time<1800;r=next()){
      chain=r.gate ? chain+1 : 0
      assert.ok(chain<=11)
      if(r.recovery && r.time>=210) {
        assert.ok(!r.gate)
        for(const lane of previous.exits)assert.ok(r.exits.includes(lane),'forced switch on a recovery at '+r.time)
      }
      if(r.gate && r.time>=210) {
        const prior=previous.alternateGate?.action==='jump'?previous.alternateGate:previous.gate
        const gate=r.alternateGate?.action==='jump'?r.alternateGate:r.gate
        for(const from of previous.exits)for(const to of r.exits) {
          const change=Math.abs(to-from)*laneSwipeInterval
          assert.ok(r.time-previous.time-(prior?.duration??0)/2-gate.duration/2-change>=reactionWindow)
        }
      }
      previous=r
    }
  }
})

test('the designated jump line carries its treats through the reachable arc',()=>{
  const next=createWildcardCourse(7)
  let samples=0
  for(let r=next();r.time<450;r=next())if(r.gate?.action==='jump') {
    for(const item of r.entities)if(item.type==='treat'&&item.lane===r.lane) {
      const left=r.gate.duration/2-(item.distance-r.at)/speedAtTime(r.time,masteryDirector)
      if(left>0) {
        assert.ok(Math.abs((item.pickupLift??0)-jumpHeight(left))<.01)
        samples++
      }
    }
  }
  assert.ok(samples>40)
})

test('export keeps bounded fatal context, first projection, stage and actual encounter across Play Again',()=>{
  const h=courseDiagnostics(wildcardCourseRuleset,27)
  const item={type:'log',form:{id:'planks',name:'Buckled boardwalk'},formVariant:1,rowId:9,hazard:true}
  for(let id=0;id<11;id++)h.queue({id,at:id*12,time:id*2,pattern:'crossing',gate:{action:'jump'},
    lane:id%2?-1:1,exits:[id%2?-1:1],entities:id===9?[item]:[],decisionReserve:.49,
    encounter:id===9?{id:'boardwalk'}:undefined})
  h.inFrame(item,16)
  h.inFrame(item,17)
  h.advance(107,9)
  const contact={type:'log',territory:'gulf',elapsed:17.9,stage:2,part:'paw',action:'jump',distance:107}
  const detail=h.impact(item,contact,2148,{speed:14})
  const history=courseHistory()
  const inputs=Array.from({length:30},(_,tick)=>({tick,move:'left',x:.2,lane:0,raw:'omit'}))
  history.finish(h.read(),contact,detail,inputs)
  inputs[29].x=2
  const snapshot=history.read(), last=snapshot.completed[0]
  assert.equal(last.recentInputs.length,24)
  assert.equal(last.recentInputs.at(-1).x,.2)
  assert.ok(!('raw' in last.recentInputs.at(-1)))
  assert.equal(last.stages[2].rows,2)
  assert.equal(last.recentRows.length,6)
  assert.equal(last.recentRows.at(-1).id,9)
  assert.ok(last.recentRows.at(-1).flags.includes('two-swipes-and-gate'))
  assert.equal(last.death.collision.part,'paw')
  assert.equal(last.death.variant,1)
  assert.equal(last.death.encounter,'boardwalk')
  assert.ok(Math.abs(last.death.projectedSeconds-1.9)<1e-6)
  assert.equal(last.death.reserveSeconds,.49)
  assert.equal(h.impact({...item},contact,2148,{}).projectedSeconds,null)
  assert.deepEqual(snapshot.byType,{log:1})
  assert.deepEqual(snapshot.byAppearance,{planks:1})
  assert.deepEqual(snapshot.byEncounter,{boardwalk:1})
  assert.equal(last.revision,2)
})
