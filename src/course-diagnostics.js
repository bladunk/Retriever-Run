// Local ?perf=1 only. Summarize on encounter, never count the unplayed
// 102 m look-ahead. Pending rows contain no models or other scene references.
import { obstacles } from './obstacles.js'
import { reactionWindow } from './runner.js'
import { stageAt } from './difficulty.js'
import { wildcardCourseRuleset } from './ruleset.js'
import { wildcardRevision } from './wildcard-course.js'

const count = (table,key) => { table[key]=(table[key] ?? 0)+1 }

// Row spacing and projected centers cannot measure a player's reaction.
function describeRow(row,previous,summary) {
  const gate=row.action
  const phase=row.time>=450 ? 'Endless' : stageAt(row.time).level
  const stats=summary.stages[phase]??={rows:0,vertical:0,choices:0,recovery:0,minimumReserve:null}
  stats.rows++
  if(gate)stats.vertical++
  if(row.exits.length>1)stats.choices++
  if(row.recovery)stats.recovery++
  const reserve=row.reserve??row.laneReserve
  if(Number.isFinite(reserve))stats.minimumReserve=Math.min(stats.minimumReserve??Infinity,reserve)
  const turns=Math.abs(row.lane-(previous?.lane??0))
  const flags=[]
  if(reserve!=null&&reserve<reactionWindow+.08)flags.push('near-reserve-floor')
  if(turns===2&&gate)flags.push('two-swipes-and-gate')
  if(row.fallback)flags.push('fallback')
  if(previous?.sweep&&turns===2)flags.push('reversed-sweep')
  if(row.encounter)count(summary.passageRows,row.encounter)
  for(const flag of flags)count(summary.watch,flag)
  if(summary.recentRows.length>=6)summary.recentRows.shift()
  summary.recentRows.push({id:row.id,at:row.at,time:row.time,stage:phase,pattern:row.pattern,
    primary:row.lane,exits:row.exits,gate,alternateGate:row.alternate,designs:row.appearances,
    gapSeconds:previous ? row.time-previous.time : null,encounter:row.encounter,
    reserveSeconds:reserve??null,reserveKind:row.reserve!=null?'decision':row.laneReserve!=null?'lateral':null,flags})
}

export function courseDiagnostics(course,seed) {
  const summary = { course,seed,revision:course===wildcardCourseRuleset?wildcardRevision:undefined,
    stages:{},recentRows:[],watch:{},passageRows:{},rows:0,obstacles:{},appearances:{},families:{},patterns:{},repeatedPatterns:0,
    jumpOpportunities:0, slideOpportunities:0, gates:{}, routeCounts:{}, choices:0, mixedChoices:0,
    recoveryRows:0, rejectedCandidates:0, fallbackRows:0, primarySweeps:0, consecutiveSweeps:0, primarySteps:{},
    mandatory:{ sequences:{}, lateralRows:0, maxLateralRows:0, consecutiveSweeps:0 },
    accepted:{ moves:{}, maxConsecutiveLateral:0, sweepReversals:0 },
    openingLateral:{ samples:0,minimumSeconds:null,requiredSeconds:reactionWindow,belowWindow:0 },
    reaction:{ samples:0,minimumSeconds:null,requiredSeconds:reactionWindow,belowWindow:0 } }
  const pending = []
  const projected = new WeakMap()
  function inFrame(item,time) {
    if(!projected.has(item))projected.set(item,time)
  }
  function impact(item,contact,tick,run) {
    const at=projected.get(item)
    const row=summary.recentRows.find(r=>r.id===item.rowId)
    return {appearance:item.form?.id??item.type,variant:item.formVariant??item.variant??null,
      design:item.form?.name??obstacles[item.type]?.name,encounter:row?.encounter??null,
      rowId:item.rowId,projectedSeconds:at==null?null:Math.max(0,contact.elapsed-at),
      reserveSeconds:row?.reserveSeconds??null,reserveKind:row?.reserveKind??null,
      collision:{tick,fraction:contact.fraction,part:contact.part,solid:contact.solid,
        distance:contact.distance,obstacleDistance:contact.obstacleDistance,obstacleLane:contact.obstacleLane,
        contactX:contact.contactX,contactY:contact.contactY,contactZ:contact.contactZ},
      movement:{action:contact.action,jump:contact.jumpRemaining,slide:contact.slideRemaining,
        x:contact.lateral,targetLane:contact.targetLane,speed:run.speed,lateralSpeed:run.lateralSpeed}}
  }
  let previous, streak=0, acceptedStreak=0, suffix='', seconds=0
  function encounter(row) {
    summary.rows++
    if(Number.isFinite(row.time))describeRow(row,previous,summary)
    count(summary.patterns,row.pattern)
    count(summary.families,row.family ?? row.pattern)
    if (previous?.pattern===row.pattern) summary.repeatedPatterns++
    for (const type of row.types) count(summary.obstacles,type)
    for (const name of row.appearances) count(summary.appearances,name)
    if (row.mixed) summary.mixedChoices++
    if (row.action) count(summary.gates,row.action)
    summary.jumpOpportunities += Number(row.mixed || row.action==='jump' ||
      row.types.some(t=>obstacles[t]?.route==='jump' || t==='leaning-tree'))
    summary.slideOpportunities += Number(row.mixed || row.action==='slide' || row.types.includes('leaning-tree') || row.types.includes('branch'))
    count(summary.routeCounts,row.exits.length)
    if (row.exits.length>1) summary.choices++
    if (row.recovery) summary.recoveryRows++
    summary.rejectedCandidates += row.rejected ?? 0
    if (row.fallback) summary.fallbackRows++
    if (Number.isFinite(row.laneReserve)) {
      const early=summary.openingLateral
      early.samples++
      early.minimumSeconds=Math.min(early.minimumSeconds ?? Infinity,row.laneReserve)
      if (row.laneReserve<reactionWindow) early.belowWindow++
    }
    if (Number.isFinite(row.reserve)) {
      const r=summary.reaction
      r.samples++
      seconds+=row.reserve
      r.minimumSeconds=Math.min(r.minimumSeconds ?? Infinity,row.reserve)
      if (row.reserve<reactionWindow) r.belowWindow++
    }

    // A designated lane on a single obstacle isn't a compulsory turn.
    // Count only movement shared by every advertised entry/exit pair in
    // the directed sections. Keep this separate from actual player inputs.
    const delta=row.lane-(previous?.lane ?? 0)
    count(summary.primarySteps,['LL','L','stay','R','RR'][delta+2])
    row.sweep = Math.abs(delta)===2
    if (row.sweep) {
      summary.primarySweeps++
      if (previous.sweep) summary.consecutiveSweeps++
    }
    if (previous?.directed && row.directed) {
      const left = Math.min(...previous.exits)-Math.max(...row.exits)
      const right = Math.min(...row.exits)-Math.max(...previous.exits)
      const travel = Math.max(left,right,0)
      const m = summary.mandatory
      if (travel) m.lateralRows++
      streak = travel ? streak+1 : 0
      m.maxLateralRows=Math.max(m.maxLateralRows,streak)
      row.force = travel===2
      if (row.force && previous.force) m.consecutiveSweeps++
      row.token = (left>0 ? 'L' : 'R').repeat(travel) +
        (row.mixed ? 'V' : row.action==='jump' ? 'J' : row.action==='slide' ? 'S' : '') || '-'
      if (previous.token) count(m.sequences,previous.token+' '+row.token)
    }
    previous=row
  }
  function advance(distance,fatalId) {
    while (pending.length && (pending[0].at<=distance || pending[0].id<=fatalId)) encounter(pending.shift())
  }
  function queue(row) {
    pending.push({ id:row.id,at:row.at,time:row.time,encounter:row.encounter?.id,alternate:row.alternateGate?.action,lane:row.lane,exits:row.exits.slice(),pattern:row.pattern,
      appearances:row.entities.filter(i=>i.hazard && (i.type!=='washout'||i.span)).map(i=>i.form?.id ?? i.type),
      types:row.entities.filter(i=>i.hazard).map(i=>i.type), action:row.gate?.action,
      family:row.family, mixed:Boolean(row.alternateGate), directed:row.sequence!==undefined, reserve:row.decisionReserve, laneReserve:row.laneReserve,
      rejected:row.rejected, recovery:row.recovery, fallback:row.fallback || row.pattern==='recovery' })
  }
  function input(move) {
    const a=summary.accepted
    count(a.moves,move)
    if (move==='left'||move==='right') {
      a.maxConsecutiveLateral=Math.max(a.maxConsecutiveLateral,++acceptedStreak)
      suffix=(suffix+move[0]).slice(-4)
      if (suffix==='llrr'||suffix==='rrll') a.sweepReversals++
    } else acceptedStreak=0
  }
  function read() {
    return { ...summary, reaction:{ ...summary.reaction,
      meanSeconds:summary.reaction.samples ? seconds/summary.reaction.samples : null } }
  }
  return {queue,advance,input,read,inFrame,impact}
}

export function courseHistory() {
  const completed=[]
  return {
    finish(hunt,contact,detail,inputs=[]) {
      completed.push({...hunt,recentInputs:inputs.slice(-24).map(({move,tick,elapsed,lane,x,jump,slide})=>
        ({move,tick,elapsed,lane,x,jump,slide})),death:{...detail,obstacle:contact.type,territory:contact.territory,
        elapsed:contact.elapsed,stage:contact.stage }})
      if (completed.length>10) completed.shift()
    },
    read() {
      const deaths={},byAppearance={},byType={},byEncounter={}
      for (const {death} of completed) {
        count(deaths[death.territory] ??= {},death.obstacle)
        count(byType,death.obstacle)
        count(byAppearance,death.appearance??death.obstacle)
        count(byEncounter,death.encounter??'open-trail')
      }
      return { completed:completed.slice(), deaths, byAppearance, byType, byEncounter }
    },
  }
}
