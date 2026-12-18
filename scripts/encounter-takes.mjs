// Find unedited six-row passages with a neutral seek point on the guided line.
import { createWildcardCourse } from '../src/wildcard-course.js'
import { dressWildcard } from '../src/obstacle-forms.js'
import { wildernessCourse, encounters } from '../src/wilderness-encounters.js'
import { primaryDuration } from '../src/difficulty.js'
import { simulateMastery } from './mastery-survey.mjs'
const preferred=['gulf','timber','ozark','farm','platte','prairie','boreal','mountain','mountain']
const choices=Object.fromEntries(encounters.map(e=>[e.id,[]]))
for(let seed=1;seed<=36;seed++) {
  const next=wildernessCourse(dressWildcard(createWildcardCourse(seed),seed),seed)
  const rows=[]
  for(let r=next();r.time<primaryDuration+42;r=next()) rows.push(r)
  const inputs=simulateMastery(seed,primaryDuration+42,{wildcard:true}).trace.actions
  let index=0,lane=0,busy=0
  // The production diagnostics seek portal clamps the distance after
  // primaryDuration + 32. Leave headroom for the Endless speed ramp.
  for(let start=1;start<=primaryDuration+30;start+=.5) {
    while(index<inputs.length&&inputs[index]<start*480){
      const at=inputs[index]/480,key=inputs[index++]%4
      lane+=key===0?-1:key===1?1:0
      busy=Math.max(busy,at+(key<2?.35:1))
    }
    if(lane||busy>start)continue
    const first=rows.find(r=>r.time>start)
    if(!first||first.time-start<.27) continue
    const event=rows.find(r=>r.time>start-.65&&r.time<start+2.3&&r.encounter?.first===r.id)?.encounter
    if(!event||event.exit>start+8.65||event.focusTime-start<1.2)continue
    const group=rows.filter(r=>r.encounter===event)
    const i=encounters.findIndex(e=>e.id===event.id)
    const score=(event.region===preferred[i]?6:0)+(i===8&&start>450?8:0)+(i===7&&start<450?4:0)+
      (event.id==='pasture'&&group.some(r=>r.entities.some(e=>e.type==='tractor'))?5:0)+
      new Set(group.map(r=>r.gate?.action)).size+.22*group.length-Math.abs(event.entry-start-.68)
    choices[event.id].push({...event,artSeed:event.seed,seed,start,score,actions:group.map(r=>r.gate?.action??'run')})
  }
}
for(const [id,list] of Object.entries(choices)){
  list.sort((a,b)=>b.score-a.score)
  const seeds=new Set()
  choices[id]=list.filter(t=>{if(seeds.has(t.seed))return false;seeds.add(t.seed);return true}).slice(0,6)
  console.error(id,choices[id].map(t=>t.seed+'/'+t.start).join(' '))
}
console.log(JSON.stringify(choices,null,2))
