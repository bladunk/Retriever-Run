import { distanceAtTime, localDirector, masteryDirector, speedAtTime } from './difficulty.js'
import { masteryStart } from './mastery-pace.js'
import { createCourse, gateGrace, jumpDuration, reactionWindow, slideDuration, validateRow } from './runner.js'
import { rockTurns } from './rocks.js'
import { seededRandom } from './trail.js'

export const gauntletPreviewTimes = [240,300,360,420,445,450,460,465,480,510,540,600,900,1200,1800]
const cutover = 210
const lanes = [-1, 0, 1]
const gates = { j:jumpDuration, s:slideDuration }
const treatBoundary = distanceAtTime(masteryStart,masteryDirector) - 1
// Uppercase beats make a full sweep between the outside lanes when available.
// Smaller beats use a different exit, including the center.
const strings = [
  ['river-thread','tJtsjS'], ['low-canopy','stjtsJ'], ['broken-bank','jtsjSt'], ['root-ladder','ttjstS'],
  ['split-creek','JtSjst'], ['granite-turn','TsJJsT'], ['timber-rise','SjJtsJ'], ['braided-crossing','jJSJtS'],
  ['rock-and-root','TSJJsS'], ['whitewater','JJSjSt'], ['switchback','STJsJS'], ['traverse','jSJStJ'],
  ['blind-saddle','JSSjJS'], ['ridge-and-draw','SJJSjT'], ['north-wall','JSJsJJ'], ['back-to-back','SSJjJS'],
  ['sharp-divide','JJSTSJ'], ['double-creek','JjSJSJ'],
]
const mountainRocks = [7,8,9,11]

export function gauntletPressure(seconds) {
  if (seconds >= masteryStart) {
    const age = seconds - masteryStart
    const pressure = age / (age + 300)
    return { phase:age < 60 ? 'The Gauntlet' : age < 300 ? 'The High Pass' : 'Ultimate Gauntlet',
      pressure, familyCount:14+Math.floor(5*pressure), stringLength:14+Math.floor(11*pressure),
      relief:.075-.062*pressure, decisionGap:1.05-.11*pressure, gateGap:1.45-.049*pressure,
      fullSweep:age < 15 ? 1 : .90+.08*pressure, restrictedJump:1, splitExit:0 }
  }
  const pressure = Math.max(0,(seconds-cutover)/(masteryStart-cutover))
  return { phase:seconds < cutover ? 'Great Migration' : seconds < 300 ? 'Closing Country' :
    seconds < 390 ? 'Canadian Backcountry' : 'The Ascent',
    pressure, familyCount:6+Math.floor(8*pressure), stringLength:4+Math.floor(8*pressure),
    relief:.24-.17*pressure, decisionGap:1.24-.18*pressure, gateGap:1.61-.14*pressure,
    fullSweep:.38+.28*pressure, restrictedJump:.39+.47*pressure, splitExit:.16*(1-pressure) }
}

export function createGauntletCourse(seed, checkpoint) {
  const earlier = checkpoint ? undefined : createCourse(seed, localDirector)
  const random = seededRandom(checkpoint?.random ?? ((seed ^ 0xb9e731c5) >>> 0), true)
  const pick = options => options[Math.floor(random() * options.length)]
  const recent = checkpoint?.recent ?? []
  const history = []
  const generated = { rows:0, occupiedLanes:0, gateRows:0, lateralSwipes:0, recoveryRows:0, splitRows:0,
    rejectedCandidates:0, fallbackRows:0, earliestModeledReserve:null }
  let previous = checkpoint?.previous
  let index = checkpoint?.index ?? 0
  let family = checkpoint ? strings.find(entry => entry[0] === checkpoint.family) : undefined
  let offset = checkpoint?.offset ?? 0
  let direction = checkpoint?.direction ?? 1
  let sequence = checkpoint?.sequence ?? 0
  let nextRetrieve = checkpoint?.nextRetrieve ?? 204
  let lastBird = checkpoint?.lastBird ?? -Infinity
  let inEndless = checkpoint?.inEndless ?? false

  function generate() {
    const handoff = !inEndless && previous.time >= masteryStart - 1.65
    if (handoff) { inEndless = true; family = undefined }
    const from = Math.max(previous.time,lastBird+3.7,cutover)
    const demand = gauntletPressure(inEndless ? Math.max(from,masteryStart) : Math.min(from,masteryStart-.01))
    const recovery = Boolean(family && sequence >= demand.stringLength)
    if (!family || recovery) {
      family = pick(strings.slice(0,demand.familyCount).filter(entry => !recent.includes(entry[0])))
      offset = Math.floor(random()*family[1].length)
      direction = random()<.5 ? -1 : 1
      recent.push(family[0])
      if (recent.length > 3) recent.shift()
      sequence = 0
    }
    if (sequence && sequence % family[1].length === 0) {
      direction = -direction
      offset = (offset + 1 + Math.floor(random()*(family[1].length-1))) % family[1].length
    }
    const beat = family[1][offset]
    offset = (offset + direction + family[1].length) % family[1].length
    sequence++
    // The opening string stays committed to vertical moves. Later strings
    // can include a lateral-only beat between gates.
    const opening = inEndless && previous.time < masteryStart + 60
    const action = beat.toLowerCase()
    const gateChance = inEndless ? .77+.16*demand.pressure : Math.max(0,(from-300)/150)*.88
    const move = action === 't' && (opening || gateChance>0 && random()<gateChance) ? pick(['j','s']) : action
    const gate = gates[move]
    const lateral = lanes.filter(lane => lane!==previous.lane)
    const sweep = inEndless || beat!==action || random()<demand.fullSweep
    // Break lateral oscillation during the final migration stage. Endless
    // opens with uninterrupted outside sweeps before resuming mixed lanes.
    const centerBeat = !inEndless && from >= masteryStart-15 && sequence % 4 === 0 && previous.lane!==0
    const lane = centerBeat ? 0 : sweep && previous.lane && random()<demand.fullSweep ? -previous.lane :
      inEndless && previous.lane===0 ? pick([-1,1]) : pick(lateral)
    const restricted = move!=='j' || random()<demand.restrictedJump
    const gap = Math.max(...previous.exits.map(exit=>Math.abs(exit-lane)))
    const setup = gap ? .29+(gap-1)*.16 : 0
    const priorLead = previous.gate ? previous.gate.duration/2+gateGrace : .12
    const runout = Math.max(0,((previous.end ?? previous.at)-previous.at)/speedAtTime(from,masteryDirector))
    const launch = gate ? gate/2+gateGrace : .13
    const commitment = priorLead + runout + Math.max(setup,launch)
    const ideal = Math.max(commitment+reactionWindow+.055,gate ? demand.gateGap : demand.decisionGap)
    const time = Math.max(inEndless ? masteryStart+.36 : 0,from+ideal+(recovery ? demand.relief : 0)+random()*.065)
    const at = distanceAtTime(time,masteryDirector)
    const row = { time,at,id:index++,lane,pattern:'gauntlet-'+move,
      family:family[0],sequence,recovery,cross:Math.abs(previous.lane-lane)===2,
      gate:gate ? {distance:at,duration:gate,action:move==='j'?'jump':'slide'} : undefined,
      decisionReserve:time-from-commitment, setup, exits:restricted ? [lane] : [...lanes], entities:[],rejected:0 }
    const sides = lanes.filter(slot=>slot!==lane)
    const split = !gate && random()<demand.splitExit
    const rockChance = time<300 ? .18 : time<360 ? .35 : time<420 ? .5 : .68
    function add(type,slot,distance, hazard=true,wide=false) {
      const item = {type,lane:slot,distance,hazard,wide,rowId:row.id,pattern:row.pattern}
      if (type==='rock') Object.assign(item,{variant:pick(mountainRocks),turn:Math.floor(random()*rockTurns.length)})
      row.entities.push(item)
    }
    function layout(safeFallback = false) {
      row.entities.length = 0
      if (gate) add(move==='j'?'stream':'branch',move==='j'?0:lane,row.at,true,move==='j')
      if (!restricted) return
      const blocked = split ? sides.slice(0,1) : sides
      if (split) row.exits = lanes.filter(slot=>slot!==blocked[0])
      // Roots, stumps and small rocks can be jumped. A blocking lane needs
      // an existing hull that rules out a shortcut through a timed gate.
      const rockLane = !safeFallback && random()<rockChance ? pick(blocked) : null
      for (const slot of blocked) add(slot===rockLane ? 'rock' : 'fallen',slot,row.at)
    }
    const fast = speedAtTime(time+.55,masteryDirector)
    const slow = speedAtTime(time-.55,masteryDirector)
    const valid = () => validateRow(previous,row,fast,slow) && (!split ||
      row.exits.every(exit=>validateRow(previous,{...row,lane:exit},fast,slow)))
    layout()
    if (!valid()) {
      row.rejected++
      layout(true)
      if (!valid()) {
        row.rejected++
        row.fallback = true
        row.gate = undefined
        row.exits = [...lanes]
        row.entities.length = 0
        row.pattern = 'gauntlet-clear'
      }
    }
    if (row.at + 11 < treatBoundary) {
      add('treat',lane,row.at+(row.gate ? 9.7 : 2.2),false)
      if (!row.gate) add('treat',lane,row.at+4,false)
    }
    if (time >= nextRetrieve && !row.fallback && (move!=='j' || row.recovery)) {
      add('mallard',lane,row.at+(row.gate ? 14.1 : 5.3),false)
      nextRetrieve = time+13+random()*9
    }
    row.entities.sort((a,b)=>a.distance-b.distance)
    const occupied = new Set(row.entities.filter(item=>item.hazard).flatMap(item=>item.wide?lanes:[item.lane])).size
    generated.rows++
    generated.occupiedLanes += occupied
    generated.gateRows += Number(Boolean(row.gate))
    generated.lateralSwipes += Math.abs(previous.lane-row.lane)
    generated.recoveryRows += Number(row.recovery)
    generated.splitRows += Number(row.exits.length>1&&!row.gate)
    generated.fallbackRows += Number(Boolean(row.fallback))
    generated.rejectedCandidates += row.rejected
    generated.earliestModeledReserve = Math.min(generated.earliestModeledReserve ?? Infinity,row.decisionReserve)
    history.push({ time:row.time,lane,occupied,family:row.family,gate:row.gate?.action ?? null,
      lastTestedGateStart:row.gate ? time-gate/2+gateGrace : null, exits:row.exits.length,reserve:row.decisionReserve })
    if (history.length>12) history.shift()
    previous = row
    return row
  }

  function next() {
    if (family) return generate()
    const row = earlier()
    if (row.time >= cutover) return generate()
    if (row.pattern==='swoop') lastBird = row.time
    previous = row
    index = row.id+1
    return row
  }
  next.checkpoint = () => {
    if (!family || !inEndless) throw new Error('Gauntlet checkpoints require an established Endless course')
    return { random: random.checkpoint(), recent, previous, index, family: family[0], offset, direction,
      sequence, nextRetrieve, lastBird: Number.isFinite(lastBird) ? lastBird : null, inEndless }
  }
  next.statistics = () => ({ ...generated, generatedThrough:previous?.time ?? 0, recent:history.slice() })
  return next
}
