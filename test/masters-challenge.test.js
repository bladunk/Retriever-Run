import test from 'node:test'
import assert from 'node:assert/strict'
import { simulateMastery } from '../scripts/mastery-survey.mjs'
import { challengePressure, createChallengeCourse } from '../src/challenge-course.js'
import { challengeDirector, localDirector } from '../src/difficulty.js'
import { honors, honorCategories } from '../src/field-honors.js'
import { honorFamilies, honorShelves } from '../src/honor-ui.js'
import { resultTreatment } from '../src/hunt-presentation.js'
import { kennelCatalog, kennelItems } from '../src/kennel-catalog.js'
import { equipmentFamilies } from '../src/kennel-ui.js'
import { createMasteryCourse } from '../src/mastery-course.js'
import { verifyChallengeReplay, verifyMasteryReplay } from '../src/ranked-replay.js'
import { advance, collect, createCourse, newRun, reactionWindow } from '../src/runner.js'
import { wildcardCourseRuleset, challengeCourseRuleset, gauntletCourseRuleset, courseRuleset, localCourseRuleset, masteryCourseRuleset,
  personalCourseScore, selectHuntCourse } from '../src/ruleset.js'

test('solo hunts select Wildcard while tickets and explicit practice retain their edition', () => {
  assert.equal(selectHuntCourse(),wildcardCourseRuleset)
  assert.equal(selectHuntCourse({preset:'phase05'}),wildcardCourseRuleset)
  assert.equal(selectHuntCourse({preview:true,preset:'challenge'}),challengeCourseRuleset)
  assert.equal(selectHuntCourse({preview:true,preset:'mastery'}),masteryCourseRuleset)
  assert.equal(selectHuntCourse({preview:true,preset:'phase05'}),courseRuleset)
  assert.equal(selectHuntCourse({preview:true}),localCourseRuleset)
  assert.equal(selectHuntCourse({ticket:{course:masteryCourseRuleset}}),masteryCourseRuleset)
  assert.equal(personalCourseScore({masteryBest:400,profile:{best:800}},challengeCourseRuleset),0)
})

test('early rows are identical and Endless retains catches with zero ordinary treats', () => {
  const revised = createChallengeCourse(7)
  const legacy = createCourse(7,localDirector)
  let row
  do {
    row = revised()
    if (row.time < 300) assert.deepEqual(row,legacy())
  } while (row.time < 450)
  let retrieves = 0
  const families = new Set()
  for (; row.time < 1800; row = revised()) {
    assert.ok(row.decisionReserve >= reactionWindow - 1e-9)
    assert.ok(row.entities.every(item => item.type !== 'treat'))
    retrieves += row.entities.filter(item => item.type === 'mallard').length
    families.add(row.family)
  }
  assert.ok(retrieves > 50)
  assert.ok(families.size >= 8)
  const original = createMasteryCourse(7)
  let archived
  do { archived = original() } while (archived.time < 450)
  assert.ok(archived.entities.some(item => item.type === 'treat'))
})

test('the Challenge handoff clears Good Boy bonus but preserves earlier chain records and retrieves', () => {
  const run = Object.assign(newRun(challengeDirector),{elapsed:449.995,power:4,meter:60,streak:25,bestStreak:25})
  advance(run,1/120,challengeDirector)
  assert.deepEqual([run.power,run.meter,run.streak,run.bestStreak],[0,0,0,25])
  assert.deepEqual(collect(run,'mallard'),{points:48,activated:false})
  assert.deepEqual(collect(run,'treat'),{points:0,activated:false})
  assert.equal(run.retrieves,1)
  const phases = [450,540,720,900,1200].map(challengePressure)
  assert.equal(new Set(phases.map(state => state.phase)).size,5)
  assert.ok(challengePressure(3600).stringLength > phases[1].stringLength)
  assert.ok(challengePressure(7200).relief < challengePressure(3600).relief)
})

test('Challenge traces reproduce scoring and cannot be used as archived Mastery traces', () => {
  const hunt = simulateMastery(7,660,{challenge:true,coastAt:640})
  assert.ok(hunt.elapsed > 600 && hunt.contact)
  assert.deepEqual(verifyChallengeReplay(7,hunt.trace),hunt.metrics)
  assert.equal(verifyMasteryReplay(7,hunt.trace),null)
})

test('the six Honors collections and gear families cover every existing item once', () => {
  assert.deepEqual(Object.values(honorShelves).flat().sort(),honorCategories.toSorted())
  assert.equal(honorFamilies(honors).flatMap(family => family.tiers).length,honors.length)
  const groups = Object.entries(kennelCatalog).flatMap(([slot,items]) =>
    equipmentFamilies(items,items[0].id,item => item.level < 15,slot))
  assert.deepEqual(new Set(groups.flatMap(family => family.variants)),new Set(kennelItems))
  const vests = equipmentFamilies(kennelCatalog.vest,'canvas-vest',item => item.id === 'marsh-vest','vest')
  assert.equal(vests[0].variants[0].id,'canvas-vest')
  assert.ok(vests.some(group => group.name === 'Salt Marsh' && group.variants.length === 4))
})

test('very short hunts receive compact results and substantial personal bests receive milestone treatment', () => {
  assert.equal(resultTreatment({duration:4,score:63,improved:['score']}),'short')
  assert.equal(resultTreatment({duration:90,score:630,improved:[]}),'standard')
  assert.equal(resultTreatment({duration:573,score:32498,improved:['score'],previousBest:25154}),'milestone')
  assert.equal(resultTreatment({duration:4,boyd:true}),'milestone')
})

test('idle rock uploads stay bounded without retiring a shared active geometry', async () => {
  const { createRockResidency } = await import('../src/rock-art.js')
  const bank = createRockResidency(1)
  const disposed = []
  const stone = id => ({dispose:() => disposed.push(id)})
  const first = stone('first')
  const second = stone('second')
  const third = stone('third')
  bank.acquire(first)
  bank.acquire(first)
  bank.acquire(second)
  bank.acquire(third)
  bank.retire(first)
  bank.retire(second)
  bank.retire(third)
  bank.trim()
  assert.deepEqual(disposed,['second'])
  assert.deepEqual(bank.metrics(),{active:1,idle:1,evictions:1,limit:1})
  bank.acquire(third)
  bank.retire(first)
  bank.trim()
  assert.deepEqual(disposed,['second'])
})

test('an older profile keeps its original scores and receives exactly one separate Challenge record', async () => {
  const { openLodge, saveKey } = await import('../src/lodge-save.js')
  const disk = new Map([[saveKey,JSON.stringify({version:7,active:1,players:[
    {id:1,masteryBest:28000,profile:{best:8100}},{id:2,masteryBest:6300},
  ]})]])
  const store = () => ({ getItem:key=>disk.get(key) ?? null, setItem:(key,value)=>disk.set(key,value) })
  const lodge = openLodge(store)
  const tracker = lodge.beginRun(undefined,challengeCourseRuleset)
  const run = Object.assign(newRun(challengeDirector),{elapsed:11,distance:145,scoreBonus:137})
  assert.ok(lodge.finalize(1,tracker,run,'log').saved)
  assert.equal(lodge.finalize(1,tracker,run,'log'),null)
  const saved = openLodge(store)
  assert.deepEqual(saved.players().map(player => [player.challengeBest,player.masteryBest,player.stats.runs]),[[282,28000,1],[0,6300,0]])
  assert.equal(saved.players()[0].profile.best,8100)
  assert.equal(saved.board('score',challengeCourseRuleset)[0].score,282)
})
