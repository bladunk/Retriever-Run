// Compare generated layouts, independent of how accurately the guide can play.
import assert from 'node:assert/strict'
import { createGauntletCourse } from '../src/gauntlet-course.js'
import { createWildcardCourse } from '../src/wildcard-course.js'
import { simulateMastery } from './mastery-survey.mjs'
import { reactionWindow } from '../src/runner.js'

const seeds=[0,1,2,7,2530698129,...Array.from({length:27},(_,i)=>Math.imul(i+1,2654435761)>>>0)]
const phases = [[0,90],[90,210],[210,330],[330,450],[450,600],[600,1800],[1800,7200]]
const round=n=>Math.round(n*10000)/10000
function sample(factory) {
  const bins=phases.map(([start,end])=>({start,end,seconds:0,rows:0,jumps:0,slides:0,forks:0,mixed:0,
    turns:0,swipes:0,sweeps:0,consecutiveSweeps:0,mandatoryReversals:0,longestSweepChain:0,
    recovery:0,rejections:0,fallback:0,minReserve:null,triples:{},layouts:{},hazards:{},repeatedLayouts:0,sharedWithPreviousSeed:0}))
  let prior=[]
  for (const [i,seed] of seeds.entries()) {
    const stop=i<4 ? 7200 : 1800
    const next=factory(seed)
    let previous, previousLayout, previousSweep, previousForce, chain=0
    const layouts=[], moves=[]
    for (const bin of bins) {
      if (bin.end<=stop) bin.seconds+=bin.end-bin.start
    }
    for (let row=next();row.time<stop;row=next()) {
      const b=bins.find(bin=>bin.end>row.time)
      const hazards=row.entities.filter(item=>item.hazard)
      const layout=hazards.map(item=>item.type+(item.wide?'*':item.lane)).sort().join('/')||'empty'
      layouts.push(layout)
      if (prior[layouts.length-1]===layout) b.sharedWithPreviousSeed++
      if (layout===previousLayout) b.repeatedLayouts++
      b.layouts[layout]=(b.layouts[layout]??0)+1
      for(const {type} of hazards) b.hazards[type]=(b.hazards[type]??0)+1
      const width=Math.abs(row.lane-(previous?.lane??0))
      moves.push((row.lane-(previous?.lane??0))+'/'+(row.gate?.action??'pass'))
      if (moves.length>=3) {
        const triple=moves.slice(-3).join(' ')
        b.triples[triple]=(b.triples[triple]??0)+1
      }
      const force=width===2 && previous.exits.length===1 && row.exits.length===1 &&
        row.sequence!==undefined && previous.sequence!==undefined
      chain=width===2 ? chain+1 : 0
      b.rows++
      b.turns+=Number(width>0)
      b.swipes+=width
      b.jumps+=Number(row.gate?.action==='jump')
      b.slides+=Number(row.gate?.action==='slide')
      b.mixed+=Number(Boolean(row.alternateGate))
      b.forks+=Number(row.exits.length>1)
      b.sweeps+=Number(width===2)
      b.consecutiveSweeps+=Number(width===2 && !!previousSweep)
      b.mandatoryReversals+=Number(force && !!previousForce)
      b.longestSweepChain=Math.max(b.longestSweepChain,chain)
      b.recovery+=Number(Boolean(row.recovery))
      b.rejections+=row.rejected??0
      b.fallback+=Number(row.fallback || row.pattern==='recovery')
      if (row.decisionReserve!=null) {
        assert.ok(row.decisionReserve>=reactionWindow)
        b.minReserve=Math.min(b.minReserve??Infinity,row.decisionReserve)
      }
      previous=row
      previousLayout=layout
      previousSweep=width===2
      previousForce=force
    }
    prior=layouts
  }
  for (const b of bins) {
    b.uniqueLayouts=Object.keys(b.layouts).length
    b.common=Object.entries(b.layouts).sort((a,b)=>b[1]-a[1]).slice(0,3)
    b.topMovementTriples=Object.entries(b.triples).sort((a,b)=>b[1]-a[1]).slice(0,3)
    b.distinctMovementTriples=Object.keys(b.triples).length
    delete b.triples
    delete b.layouts
    b.rowsPerMinute=round(60*b.rows/b.seconds)
    b.gatesPerMinute=round(60*(b.jumps+b.slides)/b.seconds)
    b.primaryMovesPerMinute=round(60*(b.swipes+b.jumps+b.slides)/b.seconds)
  }
  return bins
}

if (process.argv.includes('--guide')) {
  const results=[]
  for (const [i,duration] of [900,1800,3600,7200,635,635,635,635].entries()) {
    for (const alternative of [false,true]) {
      const seed=seeds[i]
      const delay=alternative ? .46 : .42
      const run=simulateMastery(seed,duration,{wildcard:true,alternative,delay})
      const {ticks,metrics,contact}=run
      results.push({seed,duration,alternative,delay,ticks,metrics,contact,actions:run.trace.actions.length})
      console.error(seed,duration,alternative,run.elapsed,contact?.pattern)
      if (contact) process.exitCode=1
    }
  }
  console.log(JSON.stringify(results,null,2))
} else {
  console.log(JSON.stringify({seeds,extendedSeeds:seeds.slice(0,4),gauntlet:sample(createGauntletCourse),
    wildcard:sample(createWildcardCourse)},null,2))
}
