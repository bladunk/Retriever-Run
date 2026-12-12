// Opt-in solo expedition. Never imported by the ranked verifier. Preserve even
// the rows already in sight when Into the Endless appears.
import { createGauntletCourse } from './gauntlet-course.js'
import { distanceAtTime, masteryDirector, speedAtTime } from './difficulty.js'
import { masteryStart } from './mastery-pace.js'
import { gateGrace, jumpDuration, reactionWindow, slideDuration, validateRow } from './runner.js'
import { seededRandom } from './trail.js'

const lanes = [-1,0,1]
const sections = [
  // Weighted distances from the previous best line, vertical gates, branching
  { name:'talus', travel:[1,6,3], gates:.41, split:.24 },
  { name:'canopy', travel:[4,5,1], gates:.85, split:.29 },
  { name:'ford', travel:[3,6,1], gates:.71, split:.55 },
  { name:'traverse', travel:[1,5,4], gates:.56, split:.22 },
]
export function createUntamedCourse(seed) {
  const opening = createGauntletCourse(seed)
  const random = seededRandom(seed ^ 0x15ae832b)
  const pick = list => list[Math.floor(random()*list.length)]
  let previous, section, remaining = 0, moves = [], retrieveAt = masteryStart+12
  let migrationStats
  const stats = { untamedRows:0, choices:0, sweeps:0, minReserve:null }
  function next() {
    if (!previous || previous.time < masteryStart+4) {
      previous = opening()
      migrationStats = opening.statistics()
      return previous
    }
    const recovery = section && !remaining
    if (!remaining) {
      section = pick(sections.filter(candidate=>candidate!==section))
      remaining = 5+Math.floor(random()*6)
    }
    const sequence = remaining--
    const pressure = (previous.time-masteryStart)/(previous.time-masteryStart+270)
    const last = moves.at(-1)
    const options = lanes.flatMap(lane => {
      const width = Math.abs(lane-previous.lane)
      if (width===2 && (last?.width===2 || previous.exits.length>1)) return []
      if (!width && (last?.width===0 || recovery)) return []
      return Array(section.travel[width]).fill(lane)
    })
    const lane = pick(options)
    const width = Math.abs(lane-previous.lane)
    let move = recovery ? 'run' : !width || random()<section.gates+pressure*.08 ? pick(['jump','slide']) : 'run'
    if (moves.length===2 && moves.every(beat=>beat.move===move)) move = pick(['jump','slide'].filter(m=>m!==move))
    const duration = move==='jump' ? jumpDuration : move==='slide' ? slideDuration : 0
    const exits = [lane]
    if (recovery || random()<section.split) {
      // On a choice, keep a clear secondary line, including a second low
      // branch when both routes require sliding under timber.
      exits.push(pick(lanes.filter(slot=>slot!==lane)))
    }
    const span = Math.max(...previous.exits.flatMap(a=>exits.map(b=>Math.abs(a-b))))
    const setup = span ? .29+.16*(span-1) : 0
    const cost = (previous.gate ? previous.gate.duration/2+gateGrace : .12) +
      Math.max(setup, duration ? duration/2+gateGrace : .13)
    const gap = Math.max(cost+reactionWindow+.077, (duration ? 1.56 : 1.21)-.14*pressure) +
      (recovery ? .23 : 0)+random()*.103
    const time = previous.time+gap
    const at = distanceAtTime(time,masteryDirector)
    const row = { time, at, id:previous.id+1, lane, exits, setup, sequence, family:section.name,
      pattern:'untamed-'+move, recovery:Boolean(recovery), cross:width===2, entities:[],
      gate:duration ? { distance:at, duration, action:move } : undefined, decisionReserve:gap-cost }
    function add(type,slot,offset=0) {
      const item = { type, lane:slot, distance:at+offset, hazard:!offset, wide:type==='stream',
        rowId:row.id, pattern:row.pattern }
      if (type==='rock') Object.assign(item,{ variant:pick([7,8,9,11]), turn:0 })
      row.entities.push(item)
    }
    if (move==='jump') add('stream',0)
    if (move==='slide') for (const slot of exits) add('branch',slot)
    for (const slot of lanes) if (!exits.includes(slot)) add(random()<.43?'rock':'fallen',slot)
    if (time>=retrieveAt && move!=='jump') {
      add('mallard',exits.at(-1),duration ? 14.1 : 5.3)
      retrieveAt = time+13+random()*9
    }
    const fast = speedAtTime(time+.55,masteryDirector)
    const slow = speedAtTime(time-.55,masteryDirector)
    for (const entry of previous.exits) for (const exit of exits) {
      if (!validateRow({...previous,lane:entry},{...row,lane:exit},fast,slow))
        throw new Error('Invalid Untamed crossing '+row.id)
    }
    moves.push({ width, move })
    if (moves.length>2) moves.shift()
    stats.untamedRows++
    stats.choices += Number(exits.length>1)
    stats.sweeps += Number(width===2)
    stats.minReserve = Math.min(stats.minReserve ?? Infinity,row.decisionReserve)
    return previous = row
  }
  next.statistics = () => ({...migrationStats,...stats,generatedThrough:previous?.time ?? 0})
  return next
}
