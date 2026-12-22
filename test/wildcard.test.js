import test from 'node:test'
import assert from 'node:assert/strict'
import { createWildcardCourse } from '../src/wildcard-course.js'
import { createGauntletCourse } from '../src/gauntlet-course.js'
import { courseDiagnostics, courseHistory } from '../src/course-diagnostics.js'
import { stageAt, masteryDirector, challengeDirector, speedAtTime } from '../src/difficulty.js'
import { obstacles } from '../src/obstacles.js'
import { reactionWindow, validateRow, newRun } from '../src/runner.js'
import { openLodge, saveKey } from '../src/lodge-save.js'
import { wildcardCourseRuleset, gauntletCourseRuleset, untamedCourseRuleset,
  selectHuntCourse, challengeCourseRuleset, masteryCourseRuleset } from '../src/ruleset.js'
import { verifyGauntletReplay } from '../src/ranked-replay.js'
import { simulateMastery } from '../scripts/mastery-survey.mjs'

test('Wildcard is local by default, with separate bests and ticket precedence',()=>{
  assert.equal(selectHuntCourse(),wildcardCourseRuleset)
  assert.equal(selectHuntCourse({solo:'gauntlet'}),gauntletCourseRuleset)
  assert.equal(selectHuntCourse({solo:'untamed'}),untamedCourseRuleset)
  for (const course of [gauntletCourseRuleset,challengeCourseRuleset,masteryCourseRuleset])
    assert.equal(selectHuntCourse({solo:'wildcard',ticket:{course}}),course)
  const data=new Map([[saveKey,JSON.stringify({version:7,active:1,players:[
    {id:1,gauntletBest:290,untamedBest:438},{id:2,gauntletBest:520} ]})]])
  const load=()=>openLodge(()=>({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}))
  const lodge=load()
  const tracker=lodge.beginRun(undefined,wildcardCourseRuleset)
  const run=Object.assign(newRun(challengeDirector),{elapsed:20,distance:310,scoreBonus:114})
  assert.ok(lodge.finalize(1,tracker,run,'tree').saved)
  const saved=load()
  assert.deepEqual(saved.players().map(p=>[p.gauntletBest,p.untamedBest,p.wildcardBest]),[[290,438,424],[520,0,0]])
  assert.equal(saved.board('score',wildcardCourseRuleset)[0].score,424)
  assert.deepEqual(saved.board('score',gauntletCourseRuleset),[])
})

test('every directed exit clears from each prior route with bounded sweep reversals and regional blockers',()=>{
  const signatures=new Set()
  for (const seed of [0,1,2,7,11,36,57,901,123456,2530698129,4294967295]) {
    const next=createWildcardCourse(seed), original=createGauntletCourse(seed)
    let prior, streak=0, rows=0, mixed=0, gates=0, sweeps=0, relief=0
    const signature=[]
    for (let row=next();row.time<950;row=next()) {
      if (row.id<=6) {
        const {laneReserve,...opening}=row
        assert.ok(laneReserve>=reactionWindow)
        // The teaching rows only gain lift for treats along the jump.
        const expected=original()
        if(opening.gate?.action==='jump')opening.entities=opening.entities.map(item=>{
          if(item.type!=='treat')return item
          const {pickupLift,...rest}=item
          return rest
        })
        assert.deepEqual(opening,expected)
      }
      if (row.id>=7 && row.time<55) signature.push([row.pattern,row.lane])
      if (row.time>=210) {
        rows++
        assert.ok(!row.fallback && row.decisionReserve>=reactionWindow)
        const stage=stageAt(row.time)
        for (const item of row.entities.filter(i=>i.hazard && i.type!=='stream')) {
          assert.ok(obstacles[item.type].weights[stage.territory]>0)
          assert.ok(stage.level>=(obstacles[item.type].minimumStage??1))
        }
        for (const lane of row.exits) {
          assert.ok(validateRow(prior,{...row,lane},speedAtTime(row.time+.55,masteryDirector),
            speedAtTime(row.time-.55,masteryDirector),true))
        }
        if (row.alternateGate) {
          mixed++
          assert.notEqual(row.gate.action,row.alternateGate.action)
          for (const lane of row.exits) {
            const item=row.entities.find(i=>i.hazard && i.lane===lane)
            assert.equal(obstacles[item.type].route,(lane===row.lane ? row.gate : row.alternateGate).action)
          }
        }
        if (row.gate) gates++
        if (row.recovery) relief++
        if (row.cross) sweeps++
        streak=row.cross ? streak+1 : 0
        assert.ok(streak<=2)
      }
      prior=row
    }
    assert.ok(mixed>10 && relief>8 && gates>rows*.68 && sweeps>15 && sweeps<rows*.38)
    signatures.add(JSON.stringify(signature))
  }
  assert.equal(signatures.size,11)
})

test('guided primary and alternate gates survive migration and Endless without changing generation',()=>{
  const next=createWildcardCourse(1)
  const a=simulateMastery(1,635,{wildcard:true})
  const b=simulateMastery(1,635,{wildcard:true,alternative:true,delay:.46,
    observeRow:row=>assert.deepEqual(next(),row)})
  assert.equal(a.contact,null)
  assert.equal(b.contact,null)
  assert.equal(a.metrics.distance,b.metrics.distance)
  assert.notDeepEqual(a.trace.actions,b.trace.actions)
  assert.deepEqual(a,simulateMastery(1,635,{wildcard:true}))
  assert.equal(a.trace.season,null)
  assert.equal(verifyGauntletReplay(1,a.trace),null)
})

test('history counts reached and fatal rows once, separates choices from forced moves and expires the oldest hunt',()=>{
  const h=courseDiagnostics(wildcardCourseRuleset,7)
  const row=(id,lane,exits=[lane])=>({at:id*10,id,lane,sequence:id,exits,pattern:'wildcard-slide',
    family:'canopy',gate:{action:'slide'},entities:[{type:'branch',hazard:true},{type:'treat'}],decisionReserve:.55})
  h.queue(row(1,-1))
  h.queue(row(2,1))
  h.queue(row(3,-1))
  h.queue({...row(4,1,[-1,1]),alternateGate:{action:'jump'}})
  h.queue(row(5,0))
  h.advance(30)
  assert.equal(h.read().rows,3)
  h.advance(39,4)
  h.advance(39,4)
  for (const m of ['left','left','slide','right','right']) h.input(m)
  const seen=h.read()
  assert.deepEqual(seen.obstacles,{branch:4})
  assert.equal(seen.mandatory.consecutiveSweeps,1)
  assert.equal(seen.mandatory.maxLateralRows,2)
  assert.equal(seen.accepted.sweepReversals,1)
  assert.equal(seen.accepted.maxConsecutiveLateral,2)
  assert.equal(seen.jumpOpportunities,1)
  assert.equal(seen.repeatedPatterns,3)
  assert.equal(seen.reaction.minimumSeconds,.55)
  const history=courseHistory()
  for (let i=0;i<12;i++) history.finish({...seen,seed:i},{type:'branch',territory:'gulf',elapsed:10,stage:1})
  assert.equal(history.read().completed[0].seed,2)
  assert.deepEqual(history.read().deaths,{gulf:{branch:10}})
})
