// Local course only. Ticketed courses never use these weights or random streams.
import { distanceAtTime, localDirector, masteryDirector, speedAtTime, stageAt } from './difficulty.js'
import { masteryStart } from './mastery-pace.js'
import { createCourse, gateGrace, jumpDuration, reactionWindow, slideDuration, validateRow, laneSwipeInterval } from './runner.js'
import { jumpHeight } from './collision.js'
import { rockTurns } from './rocks.js'
import { obstacles } from './obstacles.js'
import { seededRandom } from './trail.js'

const cutover = 210
const lanes = [-1, 0, 1]
const treatBoundary = distanceAtTime(masteryStart,masteryDirector)-1
const lowJumps = ['log','fence','drift','root']
// Short sections bias decisions, never prescribe a repeating sequence.
const sections = [
  //                          stay, step, sweep     jump bias    fork chance
  { name:'crossings', travel:[2,5,4], jump:.61, fork:.16 },
  { name:'canopy',    travel:[6,5,1], jump:.31, fork:.23 },
  { name:'forks',     travel:[2,7,2], jump:.45, fork:.45 },
  { name:'chutes',    travel:[3,5,5], jump:.52, fork:.12 },
  { name:'rapids',    travel:[5,6,2], jump:.69, fork:.21 },
]

// One unranked solo course. Keep the original generator available to
// reproduce seed reports recorded before Fair Chase.
export const wildcardRevision = 2

export function wildcardPressure(seconds,revision=wildcardRevision) {
  const migration = Math.min(1, Math.max(0,(seconds-cutover)/(masteryStart-cutover)))
  const age = Math.max(0,seconds-masteryStart)
  const pressure = age/(age+270)
  const revised=revision===2
  return { phase:seconds<cutover ? 'Great Migration' : seconds<390 ? 'High Country' :
    seconds<masteryStart ? 'The Ascent' : 'Wildcard Endless',
    gateChance:revised ? .55+.28*migration+.075*pressure : .60+.32*migration+.07*pressure,
    relief:revised ? .12-.052*migration-.02*pressure : .11-.05*migration-.035*pressure,
    decisionGap:1.22-.19*migration-.10*pressure, gateGap:1.60-.16*migration-.07*pressure,
    forkScale:1-.22*migration-.23*pressure }
}

export function createWildcardCourse(seed,revision=wildcardRevision) {
  if(revision!==1&&revision!==2)throw new RangeError('Unknown Wildcard revision')
  const revised=revision===2
  const rest=seededRandom(seed^0x529f69bd)
  let sinceRelief=0, burst=0
  const random = seededRandom(seed ^ 0xa3bd5871)
  const forks = seededRandom(seed ^ 0x2a8ed919)
  const pick = items => items[Math.floor(random()*items.length)]
  function weighted(items,weight) {
    const weights = items.map(weight)
    let ticket = random()*weights.reduce((a,b)=>a+b,0)
    for (let i=0;i<items.length;i++) if ((ticket-=weights[i])<0) return items[i]
    return items.at(-1)
  }

  const recent = []
  const last = () => recent.at(-1)
  const repeated = (key,value) => recent.length>=2 && recent.slice(-2).every(m=>m[key]===value)
  let previous, section, left=0, lastBird=-Infinity, nextRetrieve=204
  const stats = { rows:0, rejectedCandidates:0, fallbackRows:0, earliestModeledReserve:null }
  function remember(row) {
    // Use the same pickup arc as the optional jump routes in the opening.
    if(revised && row.gate?.action==='jump' && row.time<masteryStart) {
      const speed=speedAtTime(row.time,masteryDirector)
      for(const item of row.entities)if(item.type==='treat'&&item.lane===row.lane) {
        const left=jumpDuration/2-(item.distance-row.at)/speed
        if(left>0 && left<jumpDuration)item.pickupLift=jumpHeight(left)
      }
    }
    const width = Math.abs(row.lane-(previous?.lane ?? 0))
    recent.push({width, action:row.gate?.action ?? 'run', relief:row.recovery,
      hazards:row.entities.filter(item=>item.hazard).map(item=>item.type)})
    if (recent.length>4) recent.shift()
    stats.rows++
    stats.rejectedCandidates += row.rejected ?? 0
    stats.fallbackRows += Number(Boolean(row.fallback || row.pattern==='recovery'))
    if (row.decisionReserve!=null)
      stats.earliestModeledReserve = Math.min(stats.earliestModeledReserve ?? Infinity,row.decisionReserve)
    return previous = row
  }

  const opening = createCourse(seed,localDirector,{
    spacing(row,gap) {
      if(!revised || row.id<6 || !row.gate)return gap
      // Leave a landing, a swipe and the next timed input in sequence.
      const teaching=Math.max(0,1-row.time/150)
      return Math.max(gap, jumpDuration+laneSwipeInterval+reactionWindow+.015+teaching*.16+rest()*.06)
    },
    actionChance(base) {
      return repeated('action','run') ? Math.min(.74,base+.21) : base
    },
    lane(lane,from,legal) {
      const width = Math.abs(lane-from)
      // Favor the near exit while learning or coming out of a timed move.
      if(revised && width===2 && (previous.time<45 || last().action!=='run') &&
          legal.includes(0) && rest()<(previous.time<45 ? .85 : .66))return 0
      if (width!==1 && last()?.width===width && random()<.89)
        return legal.find(exit=>Math.abs(exit-from)===1) ?? lane
      return lane
    },
  })

  function next() {
    if (!section) {
      const row = opening()
      if (row.time<cutover) {
        if (row.pattern==='swoop') lastBird=row.time
        return remember(row)
      }
    }
    if (!left) {
      section = pick(sections.filter(s=>s!==section))
      left = 4+Math.floor(random()*6)
    }
    const from = Math.max(previous.time,lastBird+3.7,cutover)
    const demand = wildcardPressure(from,revision)
    // Vary the length of each burst, keeping an upper bound even as the
    // chance of a spontaneous break drops deep into Endless.
    if(revised && !burst) {
      const age=Math.max(0,from-masteryStart)
      const progress=Math.min(1,(from-cutover)/(masteryStart-cutover))+age/(age+360)
      burst=5+Math.floor(progress*2.5+rest()*2)
    }
    const recovery = (revised && sinceRelief>=burst) ||
      (recent.every(m=>!m.relief) && random()<demand.relief)
    if(recovery){
      sinceRelief=0
      burst=0
    }else sinceRelief++
    const lane = revised && recovery ? previous.lane : weighted(lanes,slot=>{
      const width = Math.abs(slot-previous.lane)
      let weight = section.travel[width] * [0.46,1,1.55][width]
      if (width===2 && (previous.exits.length>1 || last().width===2)) weight *= .08
      if (width===2 && repeated('width',2)) return 0
      if (revised && width===2 && last().action!=='run') weight*=.62
      if (revised && !width && recent.slice(-3).every(m=>m.action!=='run'&&m.width))weight*=8
      if (!width && repeated('width',0)) return 0
      if (repeated('width',width)) weight *= .34
      if (!width && recent.every(m=>m.width>0)) weight *= 5
      return weight
    })
    const width = Math.abs(lane-previous.lane)
    const stacked=revised && width && recent.slice(-3).every(m=>m.width&&m.action!=='run')
    const vertical = !recovery && !stacked &&
      (!width || repeated('action','run') || random()<demand.gateChance*(revised && width===2 ? .64 : 1))
    const jumpBias = repeated('action','jump') ? .09 : repeated('action','slide') ? .91 : section.jump
    const move = vertical ? random()<jumpBias ? 'jump' : 'slide' : 'run'
    const duration = move==='jump' ? jumpDuration : move==='slide' ? slideDuration : 0
    const exits = [lane]
    if(revised && recovery && previous.exits.length>1)exits.push(...previous.exits.filter(x=>x!==lane))
    else if (recovery || random()<section.fork*demand.forkScale)
      exits.push(pick(lanes.filter(slot=>slot!==lane && (recovery || slot!==previous.lane))))

    // Offer two different maneuvers on some forks. The longer jump sets
    // the cost envelope even when the primary or previous line is a slide.
    const mixed = vertical && exits.length===2 && forks()<.65
    const leadDuration = mixed ? jumpDuration : duration
    // Reserve the worst transition between BOTH sets of advertised exits.
    const span = Math.max(...previous.exits.flatMap(a=>exits.map(b=>Math.abs(a-b))))
    const setup = span ? .29+.16*(span-1) : 0
    const runout = Math.max(0,((previous.end ?? previous.at)-previous.at)/speedAtTime(from,masteryDirector))
    // Legal simultaneous moves can still be awkward on a touch screen.
    // Reserve a full gesture interval per swipe before a jump or slide.
    const sequenceLead=vertical ? leadDuration/2+gateGrace+(revised ? span*laneSwipeInterval : 0) : .13
    const cost = runout + (previous.gate ? (previous.alternateGate ? jumpDuration : previous.gate.duration)/2+gateGrace : .12) +
      Math.max(setup,sequenceLead)
    const transition=revised && from%30>27 && from<masteryStart ? .09 : 0
    const gap = Math.max(cost+reactionWindow+.065,vertical ? demand.gateGap : demand.decisionGap) + transition +
      (recovery ? .19 : 0)+random()*.074
    const time = from+gap
    const at = distanceAtTime(time,masteryDirector)
    const stage = stageAt(time)
    const row = { time, at, id:previous.id+1, lane, exits, setup, sequence:left--, family:section.name,
      pattern:'wildcard-'+move, recovery, cross:width===2, entities:[], rejected:0,
      gate:vertical ? { distance:at, duration, action:move } : undefined, decisionReserve:gap-cost }
    function add(type,slot,offset=0) {
      const item = { type, lane:slot, distance:at+offset, hazard:!offset, wide:type==='stream',
        rowId:row.id, pattern:row.pattern }
      if (type==='rock') Object.assign(item,{variant:pick([7,8,9,11]),turn:Math.floor(random()*rockTurns.length)})
      row.entities.push(item)
    }
    const fast = speedAtTime(time+.55,masteryDirector)
    const slow = speedAtTime(time-.55,masteryDirector)
    for (let attempt=0;attempt<3;attempt++) {
      if (!attempt && mixed) {
        const other = move==='jump' ? 'slide' : 'jump'
        row.alternateGate = { distance:at, action:other, duration:other==='slide' ? slideDuration : jumpDuration }
        const low = weighted(lowJumps,key=>obstacles[key].weights[stage.territory])
        add(move==='jump' ? low : 'branch',lane)
        add(other==='jump' ? low : 'branch',exits[1])
      } else if (move==='jump') {
        if (!attempt && random()<.56) {
          const low = weighted(lowJumps,key=>obstacles[key].weights[stage.territory]*
            (last().hazards.includes(key) ? .25 : 1))
          for (const slot of exits) add(low,slot)
        } else add('stream',0)
      }
      else if (move==='slide') for (const slot of exits) add('branch',slot)
      const blockers = ['fallen','tree','rock','tractor','snowmobile']
      for (const slot of lanes) if (!exits.includes(slot)) {
        const type = attempt===2 ? 'fallen' : weighted(blockers,key=>{
          const def = obstacles[key]
          return stage.level < (def.minimumStage ?? 1) ? 0 :
            def.weights[stage.territory]*(last().hazards.includes(key) ? .45 : 1)
        })
        add(type,slot)
        if (type!=='fallen') blockers.splice(blockers.indexOf(type),1)
      }
      if (previous.exits.every(entry=>exits.every(exit=>
        validateRow({...previous,lane:entry},{...row,lane:exit},fast,slow,true)))) break
      row.rejected++
      delete row.alternateGate
      row.entities.length=0
      if (attempt===2) {
        row.fallback=true
        row.gate=undefined
        row.exits=[...lanes]
        row.pattern='wildcard-clear'
        row.decisionReserve=null
      }
    }
    if (at+11<treatBoundary) {
      add('treat',lane,row.gate ? 9.7 : 2.2)
      if (!row.gate) add('treat',lane,4)
    }
    if (exits.length>1) for (const item of row.entities) if (!item.hazard) item.comboOptional=true
    if (time>=nextRetrieve && !row.fallback && (row.alternateGate ?? row.gate)?.action!=='jump') {
      add('mallard',exits.at(-1),row.gate ? 14.1 : 5.3)
      nextRetrieve=time+13+random()*9
    }
    return remember(row)
  }
  next.statistics = () => ({...stats,generatedThrough:previous?.time ?? 0})
  return next
}
