import { placeOnTrail, seededRandom } from './trail.js'
import { terrainElevation } from './landforms.js'
import { obstacleMesh } from './obstacle-pack.js'

// Ten-metre sections. Local +X points away from play. Long banks follow
// the same centreline as the existing terrain in short rigid runs.
export const sections = [
  'marsh','jetty','boathouse','snags','roots','hide','shingle','groin',
  'terrace','bluff','talus','cliff','fence','barn','stack','windmill',
  'cutbank','tangle','blowdown','drifts','snowFirs','markers',
].map(id=>({id,name:id,variants:2}))

// Margins, approaches, landmark and opposite bank at the focal row.
const scenes={
  boardwalk:['marsh','jetty','boathouse','jetty'],
  floodplain:['roots','snags','hide','roots'],
  narrows:['shingle','terrace','bluff','terrace'],
  pasture:['fence','stack','barn','fence'],
  ford:['shingle','groin','groin','shingle'],
  breach:['cutbank','marsh','windmill','cutbank'],
  windfall:['tangle','blowdown','blowdown','tangle'],
  snowline:['drifts','markers','snowFirs','drifts'],
  rockslide:['talus','cliff','cliff','talus'],
}
const byName=new Map(sections.map(f=>[f.id,f]))

export function composeBanks(event) {
  const random=seededRandom(event.seed)
  const [edge,inner,landmark,opposite]=scenes[event.id]
  const pieces=[]
  const step=11.3+random()*1.9
  for (const flank of [1,-1]) {
    const side=event.side*flank
    const center=event.focus+(flank===1?0:step*(.19+random()*.38))
    const setback=4.79+random()*.43
    const phase=random()*6.28
    const lo=Math.ceil((event.at-center-10)/step)
    const hi=Math.floor((event.end-center+10)/step)
    let last
    for(let i=lo;i<=hi;i++) {
      const d=center+i*step
      const ramp=i<0 ? (i-lo)/(1-lo) : (hi-i)/(1+hi)
      const crest=i===0
      const level=crest?1:Math.max(.18,Math.min(1,ramp*1.36))
      if(!crest && flank<0 && random()<.22+(1-level)*.31)continue
      const id=crest ? (flank===1 ? landmark : opposite) :
        (event.id==='pasture' ? (flank===1 && Math.abs(i)===2?'stack':edge)
        : random()<level*(flank===1 ? .85 : .51) ? inner : edge)
      const look=(event.variant+i+(flank<0?1:0)+20)%2
      const form=byName.get(id)
      const x=side*(setback+.32*Math.sin(i*.68+phase)+(1-level)*.74)
      const y=Math.max(-.52,Math.min(.27,terrainElevation(d,x)))
      const tall=['cliff','bluff','terrace','snags','blowdown','snowFirs','tangle'].includes(id)
      const rise=tall ? (.54+random()*.59)*(.56+level*.61) : .89+random()*.16
      const scale=step/10*(id==='fence' || id==='jetty' ? 1.012 : .97+random()*.22)
      const variant=last?.id===id ? 1-last.variant : look
      last={id,form,variant,d,x,y,side,rise,scale}
      pieces.push(last)
    }
  }
  return pieces
}

export function makeEncounterBanks(scene,pack,material) {
  const pool=[]
  let event,shown=0,lastVisible,peak=0
  function clear() {
    for(const mesh of pool) mesh.visible=false
    event=undefined
    shown=0
  }
  function queue(plan) {
    if(!plan || event===plan) return
    clear()
    event=plan
    const pieces=composeBanks(plan)
    for(const [i,piece] of pieces.entries()) {
      // Reuse the draw callback and the geometry across the entire hunt.
      if(!pool[i]) {
        const mesh=obstacleMesh(pack,piece.form,piece.variant,material)
        mesh.onBeforeRender=()=>pack.geometry.setDrawRange(mesh.range.start,mesh.range.count)
        mesh.visible=false
        scene.add(mesh)
        pool.push(mesh)
      }
      const mesh=pool[i]
      mesh.range=pack.ranges[piece.id][piece.variant]
      mesh.section=piece
      mesh.scale.set(piece.side,piece.rise,piece.scale)
    }
    shown=pieces.length
  }
  function update(origin) {
    if(!event)return
    for(let i=0;i<shown;i++) {
      const mesh=pool[i], p=mesh.section
      const dz=p.d-origin
      mesh.visible=dz<85 && dz> -19
      if(!mesh.visible)continue
      mesh.rotation.y=placeOnTrail(mesh.position,p.d,p.x,origin)
      mesh.position.y=p.y
    }
    if(origin>=event.at && origin<=event.end){
      lastVisible=event
      peak=Math.max(peak,shown)
    }
    if(origin>event.end+40)clear()
  }
  function reset() {
    clear()
    lastVisible=undefined
    peak=0
  }
  return {reset,queue,update,read:()=>({id:event?.id,entry:event?.entry,serial:event?.serial,
    lastPassage:lastVisible?.id,entrySeconds:lastVisible?.entry,maxSections:peak,
    visible:pool.filter(m=>m.visible).length,slots:pool.length})}
}
