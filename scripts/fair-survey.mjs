// Pass a clean Assignment 05 worktree with its dependencies installed.
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createWildcardCourse } from '../src/wildcard-course.js'
import { headingAt } from '../src/trail.js'
import { speedAtTime, masteryDirector } from '../src/difficulty.js'
import { touchesPickup, laneWidth, laneSwipeInterval, reactionWindow, clearsHazard } from '../src/runner.js'
import { forms } from '../src/obstacle-forms.js'
import { obstacles } from '../src/obstacles.js'
import { fallenVariant } from '../src/fallen-timber.js'

assert.ok(process.argv[2], 'node scripts/fair-survey.mjs <baseline checkout>')
const baseline=await import(pathToFileURL(resolve(process.argv[2],'src/wildcard-course.js')))
const seeds=32, seconds=1800
const limits=[0,45,120,210,300,390,450,600,900,1200,1800]
const metrics=()=>({rows:0,actions:0,jumps:0,slides:0,doubles:0,doubleWithGate:0,
  consecutive:0,underWindow:0,longest:0,minSerial:null,choices:0,relief:0,forcedRelief:0,
  bends:0,handoffs:0,highTreats:0,touching:0,retrieves:0,fallback:0})
function audit(generate) {
  const stages=Array.from({length:30},metrics)
  const bands=limits.slice(1).map((end,i)=>({start:limits[i],end,...metrics()}))
  const all=metrics()
  for(let seed=0;seed<seeds;seed++){
    const next=generate(seed)
    let before,chain=0
    for(let r=next();r.time<seconds;r=next()){
      const width=Math.abs(r.lane-(before?.lane??0))
      const action=r.gate?.action
      chain=action?chain+1:0
      const serial=action && before?.gate ?
        r.time-before.time-(r.gate.duration+before.gate.duration)/2-width*laneSwipeInterval : null
      const bend=Math.abs(headingAt(r.at+5)-headingAt(r.at-5))>.025
      const handoff=Math.round(r.time/30)*30
      const high=r.entities.filter(e=>e.type==='treat' && e.lane===r.lane && action==='jump')
      const touching=high.filter(e=>{
        const dt=(e.distance-r.at)/speedAtTime(r.time,masteryDirector)
        return touchesPickup({jump:Math.max(0,r.gate.duration/2-dt),slide:0,distance:e.distance,
          x:r.lane*laneWidth,elapsed:r.time+dt},e)
      })
      for(const m of [all,bands.find(b=>r.time<b.end),stages[Math.floor(r.time/15)]])if(m){
        m.rows++
        m.actions+=width+Number(!!action)
        if(action==='jump')m.jumps++
        if(action==='slide')m.slides++
        if(width===2)m.doubles++
        if(width===2 && action)m.doubleWithGate++
        if(serial!=null){
          m.consecutive++
          m.minSerial=Math.min(m.minSerial??Infinity,serial)
          if(serial<reactionWindow-1e-8)m.underWindow++
        }
        m.longest=Math.max(m.longest,chain)
        if(r.exits.length>1)m.choices++
        if(r.recovery){
          m.relief++
          if(before.exits.some(l=>!r.exits.includes(l)))m.forcedRelief++
        }
        if(bend)m.bends++
        if(handoff>0 && handoff<=450 && Math.abs(r.time-handoff)<=2)m.handoffs++
        m.highTreats+=high.length
        m.touching+=touching.length
        m.retrieves+=r.entities.filter(e=>e.type==='mallard').length
        if(r.fallback)m.fallback++
      }
      before=r
    }
  }
  return {all,bands,stages}
}

function collisionChecks(){
  const out={cuts:0,blocked:0,adjacent:0,timed:0,clear50ms:0,clear100ms:0}
  for(const form of forms)for(let cut=0;cut<form.variants;cut++){
    out.cuts++
    let distance=125
    if(form.solid==='fallen')while(fallenVariant(distance,0)!==cut)distance+=1/32
    const item={type:form.solid,hazard:true,lane:0,distance,form,formVariant:cut}
    for(const pace of [16,29,32]){
      assert.ok(!clearsHazard(0,item,'run',pace),form.id)
      out.blocked++
      for(const lane of [-1,1]){
        assert.ok(clearsHazard(lane,item,'run',pace),form.id)
        out.adjacent++
      }
      const move=obstacles[form.solid].route
      if(move!=='jump' && move!=='slide')continue
      out.timed++
      if(clearsHazard(0,item,move,pace,.05))out.clear50ms++
      if(clearsHazard(0,item,move,pace,.1))out.clear100ms++
    }
  }
  return out
}
const cuts=collisionChecks()
const before=audit(baseline.createWildcardCourse)
const after=audit(createWildcardCourse)
assert.equal(after.all.forcedRelief,0)
assert.ok(after.all.longest<=11)
assert.ok(after.all.doubleWithGate<before.all.doubleWithGate)
assert.ok(after.all.underWindow<before.all.underWindow)
console.log(JSON.stringify({seeds,seconds,cuts,before,after},null,2))
