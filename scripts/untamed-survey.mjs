import assert from 'node:assert/strict'
import { createGauntletCourse } from '../src/gauntlet-course.js'
import { createUntamedCourse } from '../src/untamed-course.js'
import { simulateMastery } from './mastery-survey.mjs'
import { createHash } from 'node:crypto'

export function survey(make, seed, until) {
  const generate=make(seed)
  let previous=generate(), row, repeated=0, previousGesture, sweeps=0, longest=0, exclusive=0
  const histogram={}, moves={}, starts=[],reserves=[]
  for (row=generate();row.time<until;previous=row,row=generate()) {
    if (row.time<450) continue
    const width = Math.abs(row.lane-previous.lane)
    const gesture = width+'+'+(row.gate?.action ?? 'run')
    histogram[gesture]=(histogram[gesture]??0)+1
    if (gesture===previousGesture) repeated++
    previousGesture=gesture
    sweeps=width===2 ? sweeps+1 : 0
    longest=Math.max(sweeps,longest)
    if (previous.exits.length===1 && row.exits.length===1 && width===2) exclusive++
    for (const key of ['total', 'changes'+width, row.gate?.action??'lateralOnly',
      row.exits.length>1?'choices':'singleExit', ...(row.recovery?['recovery']:[])]) moves[key]=(moves[key]??0)+1
    if (row.time<465) starts.push(gesture)
    reserves.push(row.decisionReserve)
  }
  reserves.sort((a,b)=>a-b)
  return { seed, until, moves, histogram, repeated, longest, exclusive, starts, min:reserves[0], median:reserves[Math.floor(reserves.length/2)] }
}
const output={sweeps:[],guides:[]}
for (const duration of [900,1800,3600,7200]) {
  for(let seed=0;seed<24;seed++){
    const old=survey(createGauntletCourse,seed,duration)
    const current=survey(createUntamedCourse,seed,duration)
    output.sweeps.push({old,current})
    assert.ok(current.min>=.42)
    assert.ok(current.longest<=old.longest)
  }
  for(const seed of [7,13,2530698129]) {
    for (const [delay,timing,alternative] of [[.42,0,false],[.48,.02,true],[.65,.07,false]]) {
      const course=createHash('sha256')
    const run=simulateMastery(seed,duration,{untamed:true,delay,timing,alternative,
      observeRow:row=>course.update(JSON.stringify(row))})
    const courseDigest=course.digest('hex')
    const other=output.guides.find(g=>g.duration===duration && g.seed===seed)
    if(other && !run.contact) assert.equal(courseDigest,other.courseDigest)
      const {contact,trace,metrics}=run
      const digest=createHash('sha256').update(JSON.stringify(trace)).digest('hex')
      output.guides.push({duration,seed,delay,timing,alternative,metrics,contact,digest,courseDigest})
      if (delay<=.48) assert.equal(contact,null,JSON.stringify({duration,seed,delay,contact}))
    }
  }
}
console.log(JSON.stringify(output))
