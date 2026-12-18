import { regionAt, migrationDuration, territorySeconds } from './expedition.js'
import { fallenVariant } from './fallen-timber.js'
import { forms } from './obstacle-forms.js'
import { seededRandom } from './trail.js'

// Matching happens on the already solved course. No reroll of an obstacle,
// route, pickup or encounter seed if no suitable chain of rows is available.
const templates = [
  // Setting, eligible territories, focal solids, supporting Forge cuts
  ['boardwalk','gulf cypress manitoba','log','planks pile wrack knees moss'],
  ['floodplain','cypress timber flyway','root fallen','knees pile moss crown'],
  ['narrows','ozark','rock log','shelf cairn snag willow'],
  ['pasture','farm flyway sandhills dakota prairie','tractor fence','hay gate post'],
  ['ford','platte gulf ozark parklands foothills mountain','stream','wrack pile shelf cairn willow'],
  ['breach','prairie dakota manitoba sandhills platte','stream washout puddle','gate wrack post willow planks'],
  ['windfall','boreal foothills mountain parklands','drift fallen','spruce ice snag fir crown'],
  ['snowline','boreal foothills mountain','snowmobile branch','slats ice fir spruce'],
  ['rockslide','foothills mountain','rock','shelf cairn ice'],
]
export const encounters = templates.map(([id,areas,anchors,dress])=>({
  id, regions:areas.split(' '), anchors:anchors.split(' '),
  forms:dress.split(' ').map(name=>forms.find(f=>f.id===name)),
}))
const eligible = new Map()
for (const family of encounters) for (const region of family.regions) {
  if (!eligible.has(region)) eligible.set(region,[])
  eligible.get(region).push(family)
}

const lookahead = 6

// Keep up to five extra rows. Generate just one new row on each refill,
// even in late Endless. Skipping rows in practice walks the same schedule.
export function wildernessCourse(next,seed) {
  const random=seededRandom(seed^0x9bae63d1)
  const ahead=[]
  let zone=-1, earliest=0, restUntil=0, previous, prior, serial=0
  function select(first) {
    const block=Math.floor(first.time/territorySeconds)
    const base=block*territorySeconds
    if (block!==zone) {
      zone=block
      // The first roll of the LCG varies slowly for adjacent daily seeds.
      random()
      earliest=random()<(first.time < migrationDuration ? .55 : .50) ? base+4+random()*9 : Infinity
    }
    if (first.time<earliest || first.time<restUntil || first.time>base+19) return
    const region=regionAt(first.time).key
    const choices=eligible.get(region)
    let best, high=0
    for (const family of choices) {
      if (family.id===previous) continue
      // Anchor in the interior. Leave a row on each side for the approach
      // and runout. Prefer a fork or a lighter step near the far bank.
      for (let i=1;i<=3;i++) {
        const focal=ahead[i]
        if (!focal.entities.some(e=>e.hazard&&family.anchors.includes(e.type))) continue
        for(let end=i+1;end<lookahead;end++) {
          const last=ahead[end]
          const seconds=last.time-first.time
          if(seconds<3.8 || seconds>7.25 || last.time>base+27) continue
          const score=random()*2+(family.id===prior?0:1)+(family.id==='narrows'?1.4:0)+(last.recovery?2:last.exits.length>1?1:0)
            + (family.id==='pasture' && focal.entities.some(e=>e.type==='tractor') ? 2 : 0)
          if(score>high){best={family,focal,last,end};high=score}
        }
      }
    }
    if(!best)return
    const {family,focal,last,end}=best
    const event={id:family.id,region,serial:++serial,first:first.id,last:last.id,entry:first.time,
      exit:last.time,at:first.at,end:last.end??last.at,focus:focal.at,focusTime:focal.time,
      side:random()<.5?-1:1,variant:Math.floor(random()*3),seed:Math.floor(random()*4294967296)}
    for(let i=0;i<=end;i++) {
      const row=ahead[i]
      row.encounter=event
      for (const entity of row.entities) {
        if(!entity.hazard || entity.wide || entity.form) continue
        // Retain Forge's selected cuts and anti-repetition. Where the
        // anchor still has its original look, emphasize its local identity.
        if(row!==focal) continue
        const form=family.forms.find(f=>f.solid===entity.type && f.regions.includes(region))
        if(!form)continue
        entity.form=form
        entity.formVariant=entity.type==='fallen' ? fallenVariant(entity.distance,entity.lane) : event.variant
      }
    }
    prior=previous
    previous=family.id
    restUntil=last.time+24
    earliest=Infinity
  }
  function take() {
    while(ahead.length<lookahead) ahead.push(next())
    select(ahead[0])
    return ahead.shift()
  }
  take.statistics=next.statistics
  return take
}
