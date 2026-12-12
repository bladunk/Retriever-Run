// Additional Forge-style motif screen on the action windows that matter in Endless.
// Select the closest advertised exit (ties retain the designated exit) to test
// whether avoiding extra movements degenerates into another predictable line.
import {createGauntletCourse} from '../src/gauntlet-course.js'
import {createUntamedCourse} from '../src/untamed-course.js'
import assert from 'node:assert/strict'

const bands=[450,510,900,1800,3600,7200]
const seeds=[0,1,7,13,17,2530698129]
const metrics=[]
for (const [course,make] of [['Gauntlet',createGauntletCourse],['Untamed',createUntamedCourse]]) {
  const counts=bands.slice(1).map((to,i)=>({from:bands[i],to,total:0,swipes:[0,0,0],triples:new Map(),chains:0,longestSweeps:0}))
  for(const seed of seeds) {
    const next=make(seed)
    let previous=0, band=0, sweeps=0
    const recent=[]
    for(let row=next();row.time<bands.at(-1);row=next()) {
      if(row.time<450) { previous=row.lane; continue }
      if(row.time>=bands[band+1]) { band++; recent.length=0;sweeps=0 }
      const group=counts[band]
      assert.ok(row.exits.length)
      const nearest=row.exits.reduce((a,b)=>Math.abs(b-previous)<Math.abs(a-previous)?b:a,row.lane)
      const shift=nearest-previous
      const move=shift+'/'+(row.gate?.action??'pass')
      group.total++
      group.swipes[Math.abs(shift)]++
      previous=nearest
      sweeps=Math.abs(shift)===2 ? sweeps+1 : 0
      group.longestSweeps=Math.max(group.longestSweeps,sweeps)
      recent.push(move)
      if(recent.length===3) {
        const id=recent.join(' ')
        group.chains++
        group.triples.set(id,(group.triples.get(id)??0)+1)
        recent.shift()
      }
    }
  }
  for(const {triples,...count} of counts) {
    const top=[...triples].sort((a,b)=>b[1]-a[1]).slice(0,5)
    metrics.push({course,...count,distinct:triples.size,top})
  }
}
console.log(JSON.stringify({seeds,metrics},null,2))
