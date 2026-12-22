// Pass the repository root of a clean 3c6f2ff checkout with dependencies.
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createWildcardCourse } from '../src/wildcard-course.js'
import { reactionWindow, validateRow } from '../src/runner.js'
import { stageAt, speedAtTime, masteryDirector } from '../src/difficulty.js'
import { obstacles } from '../src/obstacles.js'
import { simulateMastery } from './mastery-survey.mjs'
import { verifyGauntletReplay, verifyChallengeReplay, verifyMasteryReplay } from '../src/ranked-replay.js'

const base = path=>import(pathToFileURL(resolve(process.argv[2],path)))
const { createWildcardCourse: original } = await base('src/wildcard-course.js')
const { simulateMastery: baseline } = await base('scripts/mastery-survey.mjs')
const seeds = [0,1,2,7,2530698129,...Array.from({length:27},(_,i)=>Math.imul(i+1,2654435761)>>>0)]
const stages = ['opening','late','endless'].map(phase=>({phase,rows:0,water:0,puddle:0,stream:0,
  washout:0,forks:0,fallbacks:0,minReserve:null,checkedExits:0}))
const regions = Array.from({length:15},()=>({puddle:0,stream:0,washout:0}))
for (const seed of seeds) {
  const next = createWildcardCourse(seed,1), before = original(seed)
  let prior
  for (let row=next();row.time<635;row=next()) {
    assert.deepEqual(row,before())
    const summary = stages[row.time<210 ? 0 : row.time<450 ? 1 : 2]
    summary.rows++
    const water = row.entities.filter(e=>e.hazard && ['stream','puddle','washout'].includes(e.type))
    if (water.length) {
      const territory = stageAt(row.time).territory
      summary.water++
      for (const e of water) {
        if (e.type==='puddle') assert.ok(obstacles.puddle.weights[territory]>0)
        regions[territory][e.type]++
        summary[e.type]++
      }
      if (row.exits.length>1) summary.forks++
      const reserve = row.decisionReserve ?? row.laneReserve
      if (reserve!=null) {
        assert.ok(reserve>=reactionWindow)
        summary.minReserve = Math.min(summary.minReserve??Infinity,reserve)
      }
      if (row.time>=210) for (const entry of prior.exits) for (const lane of row.exits) {
        assert.ok(validateRow({...prior,lane:entry},{...row,lane},
          speedAtTime(row.time+.55,masteryDirector),speedAtTime(row.time-.55,masteryDirector),true))
        summary.checkedExits++
      }
    }
    if (row.fallback) summary.fallbacks++
    prior=row
  }
}

const runs=[]
for (const [course,verify] of Object.entries({gauntlet:verifyGauntletReplay,challenge:verifyChallengeReplay,
  mastery:verifyMasteryReplay,untamed:null,wildcard:null})) for (const seed of [7,2530698129]) {
  const options = {[course]:true,coastAt:522}
  const a = baseline(seed,550,options)
  const b = simulateMastery(seed,550,{...options,revision:1})
  assert.deepEqual(b,a)
  assert.ok(b.contact)
  if (verify) assert.deepEqual(verify(seed,a.trace),a.metrics)
  else assert.equal(verifyGauntletReplay(seed,a.trace),null)
  runs.push({course,seed,verified:!!verify,contact:b.contact.type,inputs:b.trace.actions.length,metrics:b.metrics})
}
const routes = []
for (const seed of [0,1,2,7]) for (const alternative of [false,true]) {
  const delay = alternative ? .46 : .42
  const b=simulateMastery(seed,635,{wildcard:true,alternative,delay})
  assert.equal(b.contact,null)
  routes.push({seed,alternative,delay,ticks:b.ticks,metrics:b.metrics})
}
console.log(JSON.stringify({seeds,stages,regions,runs,routes},null,2))
