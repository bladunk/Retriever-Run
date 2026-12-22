// Run with node scripts/encounter-survey.mjs on the checked-in bank pack.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createWildcardCourse } from '../src/wildcard-course.js'
import { dressWildcard } from '../src/obstacle-forms.js'
import { wildernessCourse, encounters } from '../src/wilderness-encounters.js'
import { composeBanks, sections } from '../src/encounter-banks.js'
import { unpackObstacles } from '../src/obstacle-pack.js'
import { cameraLayout, newCameraState, updateFollow } from '../src/camera.js'
import { placeOnTrail, placeInView } from '../src/trail.js'
import { fallTreeRoutes } from '../src/obstacles.js'
import { validateRow, laneWidth, clearsHazard, reactionWindow } from '../src/runner.js'
import { speedAtTime, masteryDirector, localDirector } from '../src/difficulty.js'
import { simulateMastery } from './mastery-survey.mjs'

const course=seed=>wildernessCourse(dressWildcard(createWildcardCourse(seed),seed),seed)
const seeds=[0,1,2,7,2530698129,...Array.from({length:27},(_,i)=>Math.imul(i+1,2654435761)>>>0)]
const inc=(dict,key)=>{dict[key]=(dict[key]??0)+1}
const bytes=readFileSync(new URL('../src/assets/encounter-banks.bin',import.meta.url))
const {geometry,ranges}=unpackObstacles(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),sections)
const position=geometry.attributes.position
for(const cuts of Object.values(ranges))for(const b of cuts) {
  b.min=Infinity
  b.depth=b.width=0
  for(let i=b.start;i<b.start+b.count;i++){
    const n=geometry.index.getX(i)
    b.min=Math.min(b.min,position.getX(n))
    b.width=Math.max(b.width,Math.abs(position.getX(n)))
    b.depth=Math.max(b.depth,Math.abs(position.getZ(n)))
  }
}

// Plan-view swept clearance. Clip the oriented bounds of each cut to
// the interval between camera and row. A line beyond the obstacle or
// behind the camera is irrelevant. Height gives no extra allowance.
function clearance(b,cam,target,slope){
  let min=Infinity
  const gap=(x,z)=>b.side*(x-cam.x-(z-cam.z)*slope)
  let prev=b.corners.at(-1)
  for(const v of b.corners){
    if(v.z<=cam.z&&v.z>=target.z)min=Math.min(min,gap(v.x,v.z))
    for(const z of [target.z,cam.z]){
      if((prev.z<z)!==(v.z<z))min=Math.min(min,gap(prev.x+(z-prev.z)*(v.x-prev.x)/(v.z-prev.z),z))
    }
    prev=v
  }
  return min
}
const lanes=[-1,0,1], layout=cameraLayout(320/568)
const vision={rows:0,lines:0,leads:[.6,.9,1.1,1.35],minHorizontalGap:Infinity,byFamily:{}}
function sight(row,pieces,id) {
  vision.rows++
  for(const lead of vision.leads) {
    const origin=row.at-lead*speedAtTime(row.time,row.time>=210?masteryDirector:localDirector)
    const bounds=[]
    for(const p of pieces) {
      const b=ranges[p.id][p.variant],point={}
      const angle=placeOnTrail(point,p.d,p.x,origin)
      const s=Math.sin(angle), c=Math.cos(angle), extent=p.scale*b.depth
      const reach=extent*c+Math.abs(s)*b.width
      if(point.z+reach<origin-row.at-2 || point.z-reach>layout.back+1)continue
      const pointAt=(x,dz)=>({x:point.x+c*p.side*x+s*dz,z:point.z-s*p.side*x+c*dz})
      bounds.push({side:p.side,corners:[pointAt(b.min,extent),pointAt(b.min,-extent),
        pointAt(b.width,-extent),pointAt(b.width,extent)]})
    }
    for(const comfort of [false,true])for(const start of lanes) {
      const cam=newCameraState()
      updateFollow(cam,layout,origin,start*laneWidth,2,comfort)
      for(const lane of lanes) {
        const target={}
        placeInView(target,row.at,lane*laneWidth,origin)
        const slope=(target.x-cam.x)/(target.z-cam.z)
        vision.lines++
        for(const b of bounds) {
          const gap=clearance(b,cam,target,slope)
          if(gap<vision.minHorizontalGap)vision.tightest={id,time:row.time,lead,start,lane,comfort}
          vision.minHorizontalGap=Math.min(vision.minHorizontalGap,gap)
          vision.byFamily[id]=Math.min(vision.byFamily[id]??Infinity,gap)
        }
      }
    }
  }
}

const stages=['opening','late','endless'].map(phase=>({phase,rows:0,passages:0,inside:0,choiceRows:0,
  recoveryRows:0,checkedTransitions:0,optionalClearances:0,minReserve:null,fallbacks:0,actions:{}}))
let maxSections=0, repeated=0, minRest=Infinity, recovered=0
const families={},regions={},lengths={},perSeed=[],indices=new Set()
for(const seed of seeds){
  const base=createWildcardCourse(seed), next=course(seed)
  let prior={at:0,lane:0}, previous, pieces, count=0
  for(let row=next();row.time<635;row=next()){
    const {encounter:e,...other}=row
    assert.deepEqual({...other,entities:row.entities.map(({form,formVariant,...v})=>v)},base())
    const stage=stages[row.time<210?0:row.time<450?1:2]
    stage.rows++
    if(row.time<210){
      assert.ok(validateRow(prior,row,speedAtTime(row.time+.35,localDirector),
        speedAtTime(Math.max(0,row.time-.5),localDirector)))
      stage.checkedTransitions++
      for(const lane of row.exits)if(lane!==row.lane) {
        const fork=row.pattern==='forked-timber'
        const item=row.entities.find(v=>v.hazard&&(fork||v.lane===lane))
        assert.ok(clearsHazard(lane,item,fork?fallTreeRoutes[lane+1]:'jump',speedAtTime(row.time-.3,localDirector)))
        stage.optionalClearances++
      }
    }else{
      for(const entry of prior.exits) for(const lane of row.exits) {
        assert.ok(validateRow({...prior,lane:entry},{...row,lane},
          speedAtTime(row.time+.55,masteryDirector),speedAtTime(row.time-.55,masteryDirector),true))
        stage.checkedTransitions++
      }
    }
    const prev=prior
    prior=row.time>=210 ? row : {at:row.at,lane:row.lane,end:row.exits.length>1?row.at+4.5:row.end,
      exits:row.exits,gate:row.gate??prior.gate,gateAhead:Boolean(row.gate)}
    if(!e) continue
    if(e.first===row.id) {
      if(previous){
        if(e.id===previous.id)repeated++
        minRest=Math.min(minRest,e.entry-previous.exit)
      }
      previous=e
      count++
      stage.passages++
      inc(families,e.id)
      inc(regions,e.entry>=450?'endless':e.region)
      inc(lengths,e.last-e.first+1)
      pieces=composeBanks(e)
      maxSections=Math.max(maxSections,pieces.length)
      for(const p of pieces)indices.add(p.id+'-'+p.variant)
    }
    assert.equal(e,previous)
    sight(row,pieces,e.id)
    stage.inside++
    inc(stage.actions,row.gate?.action??(prev.lane===row.lane?'run':'lateral'))
    if(row.exits.length>1)stage.choiceRows++
    if(row.recovery)stage.recoveryRows++
    if(row.id===e.last&&(row.recovery||row.exits.length>1))recovered++
    if(row.fallback||row.pattern==='recovery')stage.fallbacks++
    const reserve=row.decisionReserve??row.laneReserve
    if(reserve!=null){
      assert.ok(reserve>=reactionWindow)
      stage.minReserve=Math.min(stage.minReserve??Infinity,reserve)
    }
  }
  perSeed.push(count)
}
assert.equal(repeated,0)
assert.ok(minRest>=24)
assert.equal(Object.keys(families).length,encounters.length)
assert.ok(vision.minHorizontalGap>0,JSON.stringify(vision))

const guided=[]
for(const [seed,duration] of [[1,635],[8,1800],[9,3600]]) for(const alternative of [false,true]) {
  const opts={wildcard:true,alternative}
  const next=course(seed)
  let count=0
  const run=simulateMastery(seed,duration,{...opts,observeRow(row){
    const incoming=next()
    assert.equal(incoming.id,row.id)
    if(incoming.encounter?.first===row.id)count++
    Object.assign(row,incoming)
  }})
  assert.deepEqual(run,simulateMastery(seed,duration,opts))
  assert.ok(run.elapsed>=duration)
  assert.equal(run.contact,null)
  guided.push({seed,duration,alternative,count,inputs:run.trace.actions.length})
}
console.log(JSON.stringify({seeds,seconds:635,stages,families,regions,perSeed,lengths,choiceOrRecoveryExits:recovered,
  minRest,repeated,maxSections,cuts:indices.size,vision,guided},null,2))
