// Full fixed-step simulations. The guide knows the future and cannot assess perception.
import assert from 'node:assert/strict'
import { simulateMastery } from './mastery-survey.mjs'
import { verifyGauntletReplay } from '../src/ranked-replay.js'
import { createWildcardCourse } from '../src/wildcard-course.js'
import { dressWildcard } from '../src/obstacle-forms.js'
import { wildernessCourse } from '../src/wilderness-encounters.js'

const runs=[]
for(const [seed,minutes] of [[8,30],[9,60],[2530698129,120]])for(const alternative of [false,true]) {
  const boundary=[]
  const next=wildernessCourse(dressWildcard(createWildcardCourse(seed),seed),seed)
  const delay=alternative ? .46:.42
  const timing=alternative ? .04:-.04
  let passages=0,treats=0,mallards=0
  const s=simulateMastery(seed,minutes*60,{wildcard:true,alternative,delay,timing,
    observeBoundary:state=>boundary.push(state),
    observeRow(row){
      const dressed=next()
      assert.equal(dressed.at,row.at)
      assert.equal(dressed.lane,row.lane)
      if(dressed.encounter?.first===row.id)passages++
      for(const i of dressed.entities) {
        if(i.type==='treat')treats++
        if(i.type==='mallard'||i.type==='pheasant')mallards++
      }
      Object.assign(row,dressed)
    }})
  assert.equal(s.contact,null,JSON.stringify([seed,minutes,alternative,s.contact]))
  assert.equal(s.ticks,minutes*60*120)
  assert.equal(verifyGauntletReplay(seed,s.trace),null)
  assert.equal(boundary.length,3)
  for(let i=1;i<3;i++){
    const a=boundary[i-1], b=boundary[i]
    assert.ok(b.distance>a.distance && b.score>=a.score && b.retrieves>=a.retrieves)
  }
  runs.push({seed,minutes,alternative,delay,timing,boundary,passages,queuedTreats:treats,queuedBirds:mallards,
    metrics:s.metrics,inputs:s.trace.actions.length,peakEntities:s.peak,contact:s.contact})
}
console.log(JSON.stringify(runs,null,2))
