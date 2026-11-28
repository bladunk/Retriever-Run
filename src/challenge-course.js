import { localDirector, masteryDirector, distanceAtTime, speedAtTime } from './difficulty.js'
import { masteryStart } from './mastery-pace.js'
import { createCourse, gateGrace, jumpDuration, reactionWindow, slideDuration, validateRow } from './runner.js'
import { chooseRock, rockTurns } from './rocks.js'
import { seededRandom } from './trail.js'

const lanes = [-1, 0, 1]
const gates = { jump: jumpDuration, slide: slideDuration }
const lead = move => gates[move] ? gates[move] / 2 + gateGrace : .12
const authoredFrom = 300
const lastTreatDistance = distanceAtTime(masteryStart, masteryDirector) - 1
const phases = [
  [450, 'Into the Endless'], [540, 'Master’s Trial'], [720, 'Beyond the Trail'],
  [900, 'Legendary Pursuit'], [1200, 'Ultimate Mastery'],
]
const families = [
  ['river-crossing', ['turn', 'jump', 'turn', 'slide', 'turn'], 0],
  ['switchback', ['turn', 'turn', 'slide', 'turn', 'jump', 'turn'], 0],
  ['timber-chute', ['slide', 'turn', 'turn', 'jump', 'slide'], 0],
  ['double-bank', ['jump', 'turn', 'jump', 'cross', 'turn', 'slide'], 0],
  ['watershed', ['turn', 'jump', 'slide', 'cross', 'jump', 'turn'], 0],
  ['split-ridge', ['cross', 'slide', 'turn', 'turn', 'jump', 'cross'], .16],
  ['whitewater', ['jump', 'slide', 'cross', 'turn', 'slide', 'jump', 'turn'], .29],
  ['high-pass', ['cross', 'turn', 'slide', 'jump', 'jump', 'cross', 'slide'], .42],
  ['ridgeline', ['slide', 'jump', 'cross', 'slide', 'turn', 'jump', 'cross', 'turn'], .52],
  ['timberline', ['cross', 'slide', 'jump', 'turn', 'slide', 'cross', 'jump', 'slide'], .62],
]
const regionalBlockers = [
  ['puddle','root','fallen'], ['root','tree','fallen'], ['fallen','puddle','root'],
  ['tree','root','fallen'], ['rock','log','root'], ['fence','fallen','tractor'],
  ['puddle','log','fallen'], ['root','log','fallen'], ['puddle','fallen','root'],
  ['puddle','fallen','tree'], ['puddle','root','tree'], ['fallen','root','tree'],
  ['tree','root','log'], ['rock','drift','tree'], ['drift','tree','rock','snowmobile'],
]

export function challengePressure(seconds) {
  const age = Math.max(0, seconds - masteryStart)
  const pressure = age / (age + 380)
  const lateMigration = Math.max(0, Math.min(1, (seconds - authoredFrom) / (masteryStart - authoredFrom)))
  return {
    phase: phases.findLast(([start]) => seconds >= start)?.[1] ?? 'Great Migration',
    pressure,
    stringLength: 4 + Math.floor(2 * lateMigration + 11 * pressure),
    relief: .94 - .21 * lateMigration - .52 * pressure,
    decisionGap: 1.13 - .11 * lateMigration - .17 * pressure,
    gateGap: 1.43 - .14 * lateMigration - .15 * pressure,
    twoLaneRecovery: .9 - .28 * lateMigration - .58 * pressure,
  }
}

export function createChallengeCourse(seed) {
  const migration = createCourse(seed, localDirector)
  const random = seededRandom((seed ^ 0x61ac722b) >>> 0)
  const pick = items => items[Math.floor(random() * items.length)]
  const recent = []
  let previous
  let index = 0
  let family
  let sequence = 0
  let nextBird = 500
  let birdUntil = 0
  let nextRetrieve = 0

  function selectFamily(seconds) {
    const pressure = challengePressure(seconds).pressure
    const eligible = families.filter(([name,, threshold]) => threshold <= pressure && !recent.includes(name))
    family = pick(eligible)
    recent.push(family[0])
    if (recent.length > 2) recent.shift()
  }

  function generate() {
    const from = Math.max(birdUntil, previous.time, authoredFrom)
    const demand = challengePressure(from)
    const recovery = sequence >= demand.stringLength
    if (!family || recovery) selectFamily(from)
    sequence = recovery ? 0 : sequence + 1
    const move = recovery ? 'turn' : family[1][(sequence - 1) % family[1].length]
    const bird = recovery && from >= nextBird
    const lane = move === 'jump' || bird ? previous.lane : move === 'cross' && previous.lane
      ? -previous.lane : pick(lanes.filter(lane => lane !== previous.lane))
    const openRecovery = recovery && !bird && random() < demand.twoLaneRecovery
    const available = lanes.filter(slot => slot !== lane)
    const lanesToCross = Math.max(...previous.exits.map(slot => Math.abs(slot - lane)))
    const lateralSetup = lanesToCross ? .29 + (lanesToCross - 1) * .16 : 0
    const priorLead = previous.gate ? previous.gate.duration / 2 + gateGrace : .12
    const runout = Math.max(0, ((previous.end ?? previous.at) - previous.at) / speedAtTime(from, masteryDirector))
    const reserve = priorLead + runout + Math.max(lateralSetup,lead(move))
    const gap = Math.max(reserve + reactionWindow, gates[move] ? demand.gateGap : demand.decisionGap)
    const time = from + Math.max(bird ? 3.15 : 0, gap + (recovery ? demand.relief : 0)) + random() * .09
    const at = distanceAtTime(time, masteryDirector)
    const row = { at,time,lane,id:index++,pattern:'challenge-' + (bird ? 'goose' : move), family: family[0],
      exits: move === 'jump' ? [...lanes] : [lane], entities:[], sequence, recovery,
      decisionReserve:time - from - reserve }
    const add = (type, slot, distance, hazard, wide = false) => row.entities.push({type,lane:slot,distance,hazard,wide,rowId:row.id,pattern:row.pattern})
    const territory = Math.min(14,Math.floor(time / 30))
    const blockers = regionalBlockers[territory]
    if (bird) {
      const flank = pick(available)
      add('goose', flank, at, true)
      Object.assign(row.entities[0], { flightSpeed:speedAtTime(time,masteryDirector), direction:flank === 1 ? -1 : 1, lead:true, safeLane:lane })
    } else {
      if (gates[move]) {
        add(move === 'jump' ? 'stream' : 'branch', move === 'jump' ? 0 : lane, at, true, move === 'jump')
        row.gate = { distance:at,duration:gates[move],action:move }
      }
      if (move !== 'jump') {
        if (openRecovery) row.exits.push(available.shift())
        const first = pick(blockers)
        for (const [i, slot] of available.entries()) {
          const type = i ? pick(blockers.filter(blocker => blocker !== first)) : first
          add(type,slot,at,true)
          if (type === 'rock') Object.assign(row.entities.at(-1), {
            variant:chooseRock(territory,random), turn:Math.floor(random() * rockTurns.length),
          })
        }
      }
    }
    const slow = speedAtTime(time - .55,masteryDirector)
    if (!validateRow(previous,row,speedAtTime(time + .55,masteryDirector),slow) ||
        openRecovery && !validateRow(previous,{...row,lane:row.exits[1]},speedAtTime(time + .55,masteryDirector),slow)) {
      row.gate = undefined
      row.pattern = 'challenge-clear'
      row.exits = [...lanes]
      row.entities.length = 0
    }
    if (row.pattern === 'challenge-goose') {
      birdUntil = time + 3.7
      nextBird = time + 62 + random() * 16
    }
    if (time < masteryStart && at + 5 < lastTreatDistance) {
      add('treat',lane,at + (row.gate ? 4.2 : 1.4),false)
      if (!row.gate) add('treat',lane,at+3.2,false)
    }
    if (!row.gate && !bird && time >= nextRetrieve && row.entities.some(item => item.hazard)) {
      add('mallard',lane,at+4.7,false)
      nextRetrieve = time + 12 + random() * 9
    }
    previous = row
    return row
  }

  return () => {
    if (family) return generate()
    const row = migration()
    if (row.time >= authoredFrom) return generate()
    previous = row
    index = row.id + 1
    return row
  }
}
