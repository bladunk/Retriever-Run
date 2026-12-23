// Find neutral starts common to both revisions and within the local seek limit.
import { simulateMastery } from './mastery-survey.mjs'
const choices={opening:[],middle:[],advanced:[],endless:[]}
for (const seed of [1,2,7,9,11,17,22,24,27,34,36,2530698129]){
  const tracks=[1,2].map(revision=>{
    const rows=[]
    const actions=simulateMastery(seed,490,{wildcard:true,revision,observeRow:r=>rows.push(r)}).trace.actions
    return {rows,actions,index:0,lane:0,busy:0}
  })
  for(let start=1;start<479;start+=.5) {
    for(const t of tracks)while(t.index<t.actions.length && t.actions[t.index]<480*start){
      const slot=t.actions[t.index++],key=slot%4
      t.lane+=key===0?-1:key===1?1:0
      t.busy=Math.max(t.busy,Math.floor(slot/4)/120+(key<2 ? .38 : 1))
    }
    const tag=start>=450?'endless':start>=365?'advanced':start>=110&&start<200?'middle':start>9&&start<56?'opening':null
    if(!tag||tracks.some(t=>t.lane||t.busy>start||t.rows.some(r=>Math.abs(r.time-start)<.27||(r.end>r.at+15&&r.time<start&&r.time>start-1.8))))continue
    const shots=tracks.map(t=>t.rows.filter(r=>r.time>=start&&r.time<=start+6))
    if(shots.some(rows=>!rows.length))continue
    const score=shots.reduce((n,rows)=>n+new Set(rows.map(r=>r.gate?.action??'run')).size+rows.length*.3,0)+
      (tag==='opening'&&shots[1].some(r=>r.gate?.action==='jump')?4:0)+
      ((tag==='advanced'||tag==='endless')&&shots[1].some(r=>r.recovery)?3:0)+
      (shots[0].some((r,i)=>r.gate&&i&&Math.abs(r.lane-shots[0][i-1].lane)===2)?1:0)
    choices[tag].push({seed,start,score})
  }
}
for(const [k,items] of Object.entries(choices)) {
  choices[k]=items.sort((a,b)=>b.score-a.score).slice(0,6)
  console.error(k,choices[k].map(i=>i.seed+'/'+i.start))
}
console.log(JSON.stringify(choices))
