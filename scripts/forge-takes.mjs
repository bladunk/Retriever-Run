// Find ordinary, unmodified Wildcard rows with a neutral start for the guide.
import { createWildcardCourse } from '../src/wildcard-course.js'
import { dressWildcard,forms } from '../src/obstacle-forms.js'
import { simulateMastery } from './mastery-survey.mjs'
const choices=[]
for(let seed=1;seed<=14;seed++) {
  const next=dressWildcard(createWildcardCourse(seed),seed)
  const events=[]
  for(let row=next();row.time<530;row=next()) for(const item of row.entities)
    if(item.form) events.push({time:+row.time.toFixed(3),lane:item.lane,id:item.form.id,style:item.formVariant})
  const inputs=simulateMastery(seed,530,{wildcard:true}).trace.actions
  let index=0,lane=0,busy=0
  for(let start=0;start<524;start+=.5){
    while(index<inputs.length && inputs[index]<start*480) {
      const at=inputs[index]/480, key=inputs[index++]%4
      lane+=key===0?-1:key===1?1:0
      busy=Math.max(busy,at+(key<2?.35:1))
    }
    if(lane||busy>start)continue
    const shots=events.filter(e=>e.time>=start+1.05&&e.time<start+5.93)
    if(shots.length) choices.push({seed,start,shots})
  }
}
const left=new Set(forms.map(f=>f.id))
const result=[]
while(left.size) {
  let top=0,best
  for (const shot of choices) {
    const ids = new Set(shot.shots.map(i=>i.id).filter(id=>left.has(id)))
    const score=ids.size + (shot.start>450&&!result.length?.72:0) + shot.shots.length*.013
    if(ids.size&&score>top){top=score;best=shot}
  }
  if(!best)throw Error([...left])
  for(const item of best.shots)left.delete(item.id)
  result.push(best)
}
console.log(JSON.stringify(result.sort((a,b)=>a.start-b.start),null,2))
