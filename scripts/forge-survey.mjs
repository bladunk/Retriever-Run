// Run after baking the pack. Count what crosses the route, not washout sub-colliders.
import assert from 'node:assert/strict'
import { createWildcardCourse } from '../src/wildcard-course.js'
import { dressWildcard, forms } from '../src/obstacle-forms.js'
import { speedAtTime, masteryDirector } from '../src/difficulty.js'
import { regionAt } from '../src/expedition.js'
import { validateRow, reactionWindow } from '../src/runner.js'
import { simulateMastery } from './mastery-survey.mjs'

const seeds=[0,1,2,7,2530698129,...Array.from({length:27},(_,i)=>Math.imul(i+1,2654435761)>>>0)]
const inc=(dict,key)=>{dict[key]=(dict[key]??0)+1}
const totals=()=>({before:{},after:{},objects:0,changed:0,pairs:0,repeatBefore:0,repeatAfter:0})
const regions={},all=totals(),cuts={}
const stages=['opening','late','endless'].map(phase=>({phase,rows:0,choices:0,checkedExits:0,fallbacks:0,minReserve:null}))
for (const seed of seeds) {
  const baseline=createWildcardCourse(seed)
  const next=dressWildcard(createWildcardCourse(seed),seed)
  const lanes=new Map()
  let prior
  for(let row=next();row.time<635;row=next()) {
    const entities=row.entities.map(({form,formVariant,...item})=>item)
    assert.deepEqual({...row,entities},baseline())
    const stage=stages[row.time<210?0:row.time<450?1:2]
    stage.rows++
    if(row.exits.length>1)stage.choices++
    if(row.fallback)stage.fallbacks++
    const margin=row.decisionReserve??row.laneReserve
    if(margin!=null) {
      assert.ok(margin>=reactionWindow)
      stage.minReserve=Math.min(stage.minReserve??Infinity,margin)
    }
    if(row.time>=210) for(const entry of prior.exits) for(const lane of row.exits) {
      assert.ok(validateRow({...prior,lane:entry},{...row,lane},
        speedAtTime(row.time+.55,masteryDirector),speedAtTime(row.time-.55,masteryDirector),true))
      stage.checkedExits++
    }
    const region=row.time<450?regionAt(row.time).key:'endless'
    const local=regions[region]??=totals()
    for(const e of row.entities) {
      if(!e.hazard||(e.type==='washout'&&!e.span))continue
      const id=e.form?.id??e.type
      if(e.form) inc(cuts,id+'-'+e.formVariant)
      const lane=e.wide||e.lane==null?null:e.lane
      const prev=lanes.get(lane)
      for(const counts of [local,all]) {
        counts.objects++
        inc(counts.before,e.type)
        inc(counts.after,id)
        if(e.form)counts.changed++
        if(prev&&prev.region===region) {
          counts.pairs++
          if(prev.type===e.type)counts.repeatBefore++
          if(prev.id===id)counts.repeatAfter++
        }
      }
      if(lane!=null)lanes.set(lane,{type:e.type,id,region})
    }
    prior=row
  }
}
assert.equal(Object.keys(cuts).length,forms.length*3)
const guided=[]
for(const [seed,duration] of [[1,635],[8,1800],[9,3600]]) for(const alternative of [false,true]) {
  const options={wildcard:true,alternative}
  let incoming
  const decorate=dressWildcard(()=>incoming,seed)
  const run=simulateMastery(seed,duration,{...options,observeRow(row){incoming=row;decorate()}})
  assert.deepEqual(run,simulateMastery(seed,duration,options))
  assert.ok(run.elapsed>=duration)
  guided.push({seed,duration,alternative,elapsed:run.elapsed,inputs:run.trace.actions.length})
}
console.log(JSON.stringify({seeds,seconds:635,stages,all,regions,cuts,guided},null,2))
