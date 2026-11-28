import { createMasteryCourse } from '../src/mastery-course.js'
import { localDirector, masteryDirector, speedAtTime } from '../src/difficulty.js'
import { createCourse } from '../src/runner.js'

const lanes = [-1, 0, 1]
const seeds = [7, 11, 29, 83, 391, 2101]
const checkpoints = [...Array.from({length:8},(_,i)=>(i+1)*30),
  ...Array.from({length:24},(_,i)=>255+i*15), ...Array.from({length:40},(_,i)=>630+i*30), 2700,3600,7200]
const round = value => value == null ? null : Number(value.toFixed(3))

function survey(rows, start, end, rules) {
  const hazards = rows.filter(row => row.entities.some(item => item.hazard))
  let cost = [0, 0, 0]
  let ways = 1
  let typical = 0
  let rewardActions = 0
  let prior
  let priorReward
  let runWithoutChange = 0
  let maxCoast = 0
  let adjacentGateChanges = 0
  let immediateRepeats = 0
  let longestInterval = 0
  let longestStandingWindow = 0
  const standingSince = [start,start,start]
  const authoredFamilies = new Set()
  let occupiedLaneBeats = 0
  let hazardEntities = 0
  let forced = 0
  let previousMask
  const reserves = []
  const types = new Set()
  const intervals = []
  const gates = []
  let previousGate
  for (const row of hazards) {
    const bits = row.entities.filter(item => item.hazard)
    hazardEntities += bits.length
    occupiedLaneBeats += new Set(bits.flatMap(item=>item.wide ? lanes : [item.lane])).size
    const simple = bits.every(item => !item.wide && !['goose', 'washout', 'leaning-tree'].includes(item.type))
    const standing = simple ? lanes.filter(lane => bits.every(item => item.lane !== lane)) : []
    const exits = [...new Set([...(row.exits ?? [row.lane]), ...standing])]
    const gateCost = lane => standing.includes(lane) ? 0 : Number(Boolean(row.gate || lane !== row.lane))
    const next = [Infinity, Infinity, Infinity]
    for (const lane of exits) next[lane + 1] = Math.min(...cost.map((value, i) => value + Math.abs(i - 1 - lane))) + gateCost(lane)
    cost = next
    ways = Math.min(1e12, ways * exits.length)
    typical += Number(Boolean(row.gate)) + (prior ? Math.abs(prior.lane - row.lane) : 0)
    const rewardLane = row.entities.find(item => item.riskRoute)?.lane ?? row.lane
    rewardActions += gateCost(rewardLane) + (priorReward == null ? 0 : Math.abs(priorReward - rewardLane))
    priorReward = rewardLane
    if (row.gate || prior && row.lane !== prior.lane) runWithoutChange = row.time
    else {
      if (!runWithoutChange) runWithoutChange = row.time
      maxCoast = Math.max(maxCoast, row.time - runWithoutChange)
    }
    if (previousMask?.length === 1 && exits.length === 1 && previousMask[0] !== exits[0]) forced++
    previousMask = exits
    for (const lane of lanes) {
      if (standing.includes(lane)) continue
      longestStandingWindow = Math.max(longestStandingWindow,row.time-standingSince[lane+1])
      standingSince[lane+1] = row.time
    }
    if (row.family) authoredFamilies.add(row.family)
    const signature = row.pattern
    types.add(signature)
    if (prior) {
      const gap = row.time - prior.time
      intervals.push(gap)
      longestInterval = Math.max(longestInterval, gap)
      if (signature === prior.pattern) immediateRepeats++
      if (prior.gate && row.gate && prior.gate.action !== row.gate.action) adjacentGateChanges++
    }
    if (row.gate) {
      if (previousGate !== undefined) gates.push(row.time-previousGate)
      previousGate = row.time
    }
    if (Number.isFinite(row.decisionReserve)) reserves.push(row.decisionReserve)
    prior = row
  }
  longestStandingWindow = Math.max(longestStandingWindow,...standingSince.map(since => end-since))
  intervals.sort((a,b) => a-b)
  gates.sort((a,b) => a-b)
  return {
    speed: round(speedAtTime(end, rules)),
    hazardRowsPerMinute: round(hazards.length * 60 / (end - start)),
    occupiedLanesPerRow: round(hazards.length ? occupiedLaneBeats / hazards.length : 0),
    occupiedLaneBeatsPerMinute: round(occupiedLaneBeats * 60 / (end - start)),
    hazardEntitiesPerMinute: round(hazardEntities * 60 / (end - start)),
    minActions: Math.min(...cost), minActionsPerMinute:round(Math.min(...cost)*60/(end-start)),
    rowsWithOneExit: hazards.filter(row=>row.exits?.length===1).length,
    encounters: hazards.length, doubleSwipes:hazards.filter((row,i)=> i && Math.abs(row.lane-hazards[i-1].lane)===2).length,
    recoveryRows:rows.filter(row=>row.recovery).length,
    fallbackRows:rows.filter(row=>row.fallback || row.pattern==='challenge-clear' || row.pattern==='endless-recovery').length,
    rejected:rows.reduce((sum,row)=>sum+(row.rejected ?? Number(row.pattern==='challenge-clear' || row.pattern==='endless-recovery')),0),
    medianGateInterval:round(gates[Math.floor(gates.length*.5)]), minGateInterval:round(gates[0]), referenceActions: typical, rewardRouteActions: rewardActions,
    scheduleChoicesUpperBound: ways, forcedSingleExitChanges: forced,
    adjacentJumpSlide: adjacentGateChanges, patternCount: types.size, authoredFamilies:authoredFamilies.size, adjacentSameFamily: immediateRepeats,
    medianHazardInterval: round(intervals[Math.floor(intervals.length / 2)]),
    minimumHazardInterval: round(intervals[0]), longestHazardInterval: round(longestInterval),
    longestReferenceCoast: round(maxCoast), longestStandingWindow:round(longestStandingWindow), minimumModeledReserve: reserves.length ? round(Math.min(...reserves)) : null,
    maxSequence: Math.max(0, ...hazards.map(row => row.sequence ?? 0)),
    treatCount: rows.reduce((total,row) => total + row.entities.filter(item => item.type === 'treat').length,0),
  }
}

const editions = { raptor:[seed => createCourse(seed, localDirector), localDirector], mastery:[createMasteryCourse, masteryDirector] }
if (process.argv.includes('--challenge') || process.argv.includes('--gauntlet')) {
  const { createChallengeCourse } = await import('../src/challenge-course.js')
  editions.challenge = [createChallengeCourse, masteryDirector]
}
if (process.argv.includes('--gauntlet')) {
  const { createGauntletCourse } = await import('../src/gauntlet-course.js')
  editions.gauntlet = [createGauntletCourse,masteryDirector]
}
for (const [edition, [factory, rules]] of Object.entries(editions)) for (const seed of seeds) {
  const rows = []
  const next = factory(seed)
  for (const end of checkpoints) {
    const start = end - (end > 240 && end <= 600 ? 15 : 30)
    let row=rows.at(-1) ?? next()
    if (!rows.length) rows.push(row)
    while (row.time < end) {
      row = next()
      rows.push(row)
    }
    console.log(JSON.stringify({edition,seed,start,end,...survey(rows.filter(row => row.time >= start && row.time < end),start,end,rules)}))
    rows.splice(0, rows.length-1)
  }
}
