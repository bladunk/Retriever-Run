import test from 'node:test'
import assert from 'node:assert/strict'
import { simulateMastery } from '../scripts/mastery-survey.mjs'
import { createChallengeCourse } from '../src/challenge-course.js'
import { challengeDirector, localDirector, speedAtTime } from '../src/difficulty.js'
import { createGauntletCourse, gauntletPressure } from '../src/gauntlet-course.js'
import { openLodge, saveKey } from '../src/lodge-save.js'
import { masteryStart } from '../src/mastery-pace.js'
import { verifyChallengeReplay, verifyGauntletReplay } from '../src/ranked-replay.js'
import { challengeCourseRuleset, gauntletCourseRuleset } from '../src/ruleset.js'
import { clearsHazard, createCourse, newRun, reactionWindow, validateRow } from '../src/runner.js'

const seeds = [7,11,29,83,391,2101]
const lanes = [-1,0,1]

function rowsThrough(next, seconds) {
  const rows = []
  for (let row = next(); row.time < seconds; row = next()) rows.push(row)
  return rows
}

function minimumActions(rows) {
  let costs = [0,0,0]
  for (const row of rows) {
    const exits = row.exits ?? [row.lane]
    costs = lanes.map(lane => exits.includes(lane) ?
      Math.min(...lanes.map((previous,i)=>costs[i]+Math.abs(lane-previous))) + Number(Boolean(row.gate)) : Infinity)
  }
  return Math.min(...costs)
}

test('Gauntlet preserves the Raptor opening and immediately changes the easiest route in Endless', () => {
  for (const seed of seeds) {
    const factory = createGauntletCourse(seed)
    const trail = rowsThrough(factory,660)
    const opening = trail.filter(row=>row.time<210)
    assert.deepEqual(opening, rowsThrough(createCourse(seed,localDirector),210))
    const previous = rowsThrough(createChallengeCourse(seed),450)
    const between = (rows,start,end) => rows.filter(row=>row.time>=start&&row.time<end)
    const canadian = between(trail,360,450)
    const finalStage = between(trail,435,450)
    const endless = between(trail,masteryStart,masteryStart+60)
    assert.ok(minimumActions(canadian) > minimumActions(between(previous,360,450)))
    assert.ok(endless[0].time-masteryStart < 1.8)
    assert.ok(minimumActions(between(endless,450,465)) > minimumActions(finalStage))
    for (const row of endless) {
      assert.ok(row.gate)
      assert.equal(row.exits.length,1)
      assert.equal(row.entities.some(item=>item.type==='treat'),false)
    }
    const snapshots = factory.statistics()
    assert.equal(snapshots.rejectedCandidates,0)
    assert.equal(snapshots.fallbackRows,0)
    assert.equal(snapshots.recent.length,12)
    assert.ok(snapshots.earliestModeledReserve >= reactionWindow)
  }
})

test('authored exits clear live collision hulls at both gate timing extremes', () => {
  for (const seed of seeds) {
    const rows = rowsThrough(createGauntletCourse(seed),660)
    for (let i=1; i<rows.length; i++) {
      const row = rows[i]
      if (!row.family) continue
      const minimum = speedAtTime(row.time-.55,challengeDirector)
      const maximum = speedAtTime(row.time+.55,challengeDirector)
      for (const lane of row.exits) assert.ok(validateRow(rows[i-1],{...row,lane},maximum,minimum))
      if (row.time < 450 || row.time >= 510) continue
      const hazards = row.entities.filter(item=>item.hazard)
      const required = row.gate.action
      assert.ok(hazards.some(item=>!clearsHazard(row.lane,item,'run',minimum)))
      for (const lane of lanes.filter(lane=>lane!==row.lane)){
        for (const action of ['run','jump','slide'])
          assert.ok(hazards.some(item=>!clearsHazard(lane,item,action,minimum)),
            [seed,row.time,lane,action].join(' '))
      }
    }
  }
})

test('late Gauntlet sustains diverse chains while progression remains physically bounded', () => {
  const opening = gauntletPressure(450)
  const late = gauntletPressure(3600)
  const exceptional = gauntletPressure(7200)
  assert.ok(exceptional.stringLength > opening.stringLength)
  assert.ok(exceptional.familyCount > opening.familyCount)
  assert.ok(late.relief < opening.relief && exceptional.relief < late.relief)
  assert.ok(late.gateGap < opening.gateGap && exceptional.gateGap < late.gateGap)
  const rows = rowsThrough(createGauntletCourse(29),3600).filter(row=>row.time>=450)
  assert.equal(new Set(rows.map(row=>row.family)).size,18)
  const starts = rows.filter(row=>row.sequence===1)
  starts.forEach((row,i)=>assert.ok(starts.slice(Math.max(0,i-3),i).every(prior=>prior.family!==row.family)))
  assert.ok(rows.filter(row=>row.recovery).length < rows.length/12)
})

test('guide inputs with different gate timing survive and the terminal Gauntlet trace stays in its edition', () => {
  for (const [seed,timing] of [[29,.035],[83,-.035]])
    assert.equal(simulateMastery(seed,720,{gauntlet:true,timing}).contact,null)
  const hunt = simulateMastery(7,670,{gauntlet:true,coastAt:650})
  assert.ok(hunt.elapsed > 650 && hunt.contact)
  assert.deepEqual(verifyGauntletReplay(7,hunt.trace),hunt.metrics)
  assert.equal(verifyChallengeReplay(7,hunt.trace),null)
})

test('Gauntlet persists earned rewards once and keeps the old course score separate', () => {
  const storage = new Map([[saveKey,JSON.stringify({version:7,active:1,players:[
    {id:1,challengeBest:30200,masteryBest:28000,profile:{best:8100}},{id:2,challengeBest:32700},
  ]})]])
  const lodge = openLodge(()=>({getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)}))
  const hunt = Object.assign(newRun(challengeDirector),{elapsed:15,distance:210,scoreBonus:114})
  const tracker = lodge.beginRun(undefined,gauntletCourseRuleset)
  assert.ok(lodge.finalize(1,tracker,hunt,'log').saved)
  assert.equal(lodge.finalize(1,tracker,hunt,'log'),null)
  assert.deepEqual(lodge.players().map(player=>[player.gauntletBest,player.challengeBest,player.stats.runs]),
    [[324,30200,1],[0,32700,0]])
  assert.equal(lodge.board('score',gauntletCourseRuleset)[0].score,324)
  assert.deepEqual(lodge.board('score',challengeCourseRuleset),[])
})
