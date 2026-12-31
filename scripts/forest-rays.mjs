// Compare the moving portrait chase camera against the actual near tree
// triangles. Conservative: even the transparent parts of leaf cards count.
import * as T from 'three'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { createWildcardCourse } from '../src/wildcard-course.js'
import { regionAt } from '../src/expedition.js'
import { distanceAtTime, challengeDirector } from '../src/difficulty.js'
import { centerAt, placeOnTrail, laneWidth } from '../src/trail.js'
import { fitGrove } from '../src/canopy.js'

// The Confluence baseline already fitted the outer-slope mesh. In this
// comparison also test both batches containing roots, banks and set pieces.
const ozark = process.argv.includes('--ozark')
const southern = ozark || process.argv.includes('--southern')
const migration = process.argv.includes('--migration')
const northern = migration || process.argv.includes('--northern')
const heartland = process.argv.includes('--heartland')
// Follow up the fixed 7 cm target separately. On crowned trails that point
// can be below both the litter card and the visible water triangle.
const streams = process.argv.includes('--platte-streams')
const duration = streams ? 210 : northern ? 480 : ozark ? 156 : southern ? 120 : heartland ? 300 : 450
// Generate once per checkout for the six lane/quality passes. Cache only
// in the bounded regional survey. No assets are shared across checkouts.
const packets = new Map()
const material=new T.MeshBasicMaterial({side:T.DoubleSide})
const dt=1/60
const measures=[]
// Cull only against the exact bounds of each group. Group by first
// corner, then include all three corners in the box, including long faces.
const partitions=new WeakMap()
function bankCells(part) {
  if (partitions.has(part)) return partitions.get(part)
  const xyz=part.buffers.position.values
  const cells=new Map()
  for (let i=0;i<part.index.length;i+=3) {
    const j=3*part.index[i]
    const key=Math.floor(xyz[j]/3)+','+Math.floor(xyz[j+2]/5)
    if (!cells.has(key)) cells.set(key,[])
    cells.get(key).push(part.index[i],part.index[i+1],part.index[i+2])
  }
  const groups=Array.from(cells.values(),indices=>{
    // Keep local indices small and let Three compute the exact cell bounds.
    const g=new T.BufferGeometry()
    const coords=new Float32Array(indices.length*3)
    for (const [i,n] of indices.entries()) {
      coords[i*3]=xyz[n*3]
      coords[i*3+1]=xyz[n*3+1]
      coords[i*3+2]=xyz[n*3+2]
    }
    g.setAttribute('position',new T.BufferAttribute(coords,3))
    g.computeBoundingBox()
    g.computeBoundingSphere()
    return g
  })
  partitions.set(part,groups)
  return groups
}
const projection=false
const sides=true
async function audit(root,seed,high,after,lane=0,comfort=true) {
  const load = name=>import(pathToFileURL(resolve(root,'src',name+'.js')))
  const {buildTile}=await load('terrain-geometry')
  const {cypressModel}=await load('cypress-models')
  const {forestModel,forestProfileAt}=await load('forest-models')
  const {cameraLayout,newCameraState,updateFollow}=await load('camera')
  const stream = streams && await load('puddle-art')
  const crossing = streams && stream.createPuddleSurface(material,true)
  const collision = streams && await load('collision')
  const down = streams && new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  const samples = new Map()
  const cache=new Map()
  function grove(index) {
    if(cache.has(index)) return cache.get(index)
    const id = root + ':' + seed + ':' + index
    const packet = packets.get(id) ?? buildTile(index,index<3?0:seed)
    if (heartland || northern) packets.set(id,packet)
    const {trees,territory}=packet
    const variants=forestProfileAt(territory,index)
    const set=[]
    for(let i=0;i<trees.length;i+=7) {
      const n=i/7
      const pos=new T.Vector3().fromArray(trees,i)
      const height=trees[i+3]
      if(Math.abs(pos.x+centerAt(index*30)-centerAt(index*30-pos.z))>20) continue
      const choice=variants[0]===variants[1]?0:trees[i+6]
      const northSlope=northern && (after || migration) && packet.northern && territory!=='manitoba'
      const slope=choice===1 && (territory==='ozark' || northSlope ||
        (after || southern || northern) && ['parklands','timber'].includes(territory))
      const compact=slope || !high || (packet.northern || ['farm','platte','sandhills','prairie','dakota'].includes(territory)) && choice===1
      const shape=territory==='cypress'?cypressModel(choice?2:Math.abs(index)%2)
        :forestModel(variants[choice],compact,Math.abs(index+choice)%2,slope)
      const object=new T.Mesh(shape,material)
      // Wild Frontier lacked the envelope. Untamed and later baselines already fit it.
      const fitted=true
      const width=height*(fitted?.81+n%5*.093:.82+n%5*.109)
      const spread=fitted ? fitGrove(index,pos,height,width,shape) : width
      object.scale.set(spread,height,spread)
      object.rotation.set(.035*Math.sin(i),trees[i+4],.044*Math.cos(n*1.91))
      object.position.copy(pos)
      object.position.x+=centerAt(index*30)
      object.position.z-=index*30
      object.updateMatrixWorld()
      set.push(object)
    }
    if (southern || heartland || northern) for (const part of [packet.detail,packet.solid]) {
      if (!part) continue
      if (northern) {
        for (const geometry of bankCells(part)) {
          const object=new T.Mesh(geometry,material)
          object.position.set(centerAt(index*30),0,-index*30)
          object.updateMatrixWorld()
          set.push(object)
        }
        continue
      }
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position',new T.BufferAttribute(part.buffers.position.values,3))
      geometry.setIndex(new T.BufferAttribute(part.index,1))
      const object = new T.Mesh(geometry,material)
      object.position.set(centerAt(index*30),0,-index*30)
      object.updateMatrixWorld()
      geometry.computeBoundingBox()
      set.push(object)
    }
    cache.set(index,set)
    for (const key of cache.keys()) if(key<index-7)cache.delete(key)
    return set
  }
  const rig=newCameraState(),layout=cameraLayout(390/844)
  let peakYaw=0, peakStep=0, peakAt=0
  const camera=new T.PerspectiveCamera(layout.fov,390/844,.1,190)
  const ray=new T.Raycaster(),target=new T.Vector3()
  const next=createWildcardCourse(seed)
  const rows=[]
  let last=0
  for(let row=next();row.time<duration;row=next()){
    const lead=Math.max(row.gate?row.gate.duration/2-.05:.13,[.13,.29,.45][Math.abs(last-row.lane)])
    for(const item of row.entities) if(item.hazard && item.type!=='goose' && (!ozark || row.time>=114) && (!heartland || row.time>=150) && (!northern || migration || row.time>=295))
      if (!streams || (row.time>=180 && item.type==='stream'))
        rows.push({row,item,lead,clearAt:null,seen:0,blocked:0,clipped:0})
    last=row.lane
  }
  let first=0
  for (let i=0;i<duration*60;i++) {
    const t=i*dt, d=distanceAtTime(t,challengeDirector)
    const heading=rig.heading
    updateFollow(rig,layout,d,lane*laneWidth,dt,comfort)
    if(heading!==null){
      const speed = Math.abs(rig.heading-heading)/dt
      if(speed>peakYaw) { peakYaw=speed;peakAt=t }
      peakStep=Math.max(peakStep,Math.abs(rig.heading-heading))
    }
    camera.position.set(rig.x+centerAt(d),rig.y,rig.z-d)
    camera.lookAt(rig.tx+centerAt(d),rig.ty,rig.tz-d)
    camera.updateMatrixWorld()
    if(i%4!==0) continue
    while(first<rows.length && rows[first].row.time<=t) first++
    for(let k=first;k<rows.length;k++) {
      const r=rows[k], {row,item}=r
      const remaining=row.time-t
      if(remaining>1.32) break
      if(remaining<r.lead) continue
      placeOnTrail(target,item.distance,(item.wide?row.lane:item.lane)*laneWidth,d)
      target.x+=centerAt(d)
      target.z-=d
      target.y=item.type==='branch'?1.48:item.type==='stream'?.07:.58
      if (streams) {
        stream.preparePuddle(crossing,item)
        const pose=collision.hazardFrame({},item,d,d)
        crossing.position.set(pose.x+centerAt(d),pose.y,pose.z-d)
        crossing.rotation.y=pose.angle
        crossing.updateMatrixWorld()
        down.ray.origin.copy(target).setY(2)
        const [hit]=down.intersectObject(crossing,false)
        if (!hit) throw Error('Missing stream surface at row '+row.id)
        target.y=hit.point.y
        const saved=samples.get(row.id) ?? {row:row.id,time:row.time,minY:Infinity,maxY:-Infinity}
        saved.minY=Math.min(saved.minY,target.y)
        saved.maxY=Math.max(saved.maxY,target.y)
        samples.set(row.id,saved)
      }
      r.seen++
      const projected=target.clone().project(camera)
      const clipped=Math.abs(projected.x)>1 || sides && Math.abs(projected.y)>1
      if(projection) {
        if(clipped) r.flagged=true
        ;(r.samples ??= []).push({time:t,x:projected.x,y:projected.y,clipped})
        continue
      }
      if(clipped) {r.clipped++;continue}
      ray.set(camera.position,target.clone().sub(camera.position).normalize())
      ray.far=camera.position.distanceTo(target)
      let blocked=false
      for(let a=Math.floor(d/30)-1;a<=Math.floor(item.distance/30)+1;a++){
        if(ray.intersectObjects(grove(a),false).length) {blocked=true;break}
      }
      if(blocked) r.blocked++
      else r.clearAt ??=remaining
    }
  }
  if (streams) crossing.geometry.dispose()
  if(projection){
    for(const {flagged,row,item,lead,samples} of rows) if(flagged) {
      measures.push({seed,lane,comfort,row:row.id,type:item.type,at:row.time,deadline:row.time-lead,
        exit:row.lane,obstacleLane:item.lane,samples})
    }
    return
  }
  for(const key of new Set(rows.map(r=>regionAt(r.row.time).key))) {
    const subset=rows.filter(r=>regionAt(r.row.time).key===key)
    const sum=f=>subset.reduce((n,r)=>n+f(r),0)
    measures.push({after,high,seed,key,...(streams?{streams:[...samples.values()]}:{}),...(sides?{lane,comfort,peakYaw,peakStep,peakAt}:{}),items:subset.length,rays:sum(r=>r.seen),tree:sum(r=>r.blocked),
      clipped:sum(r=>r.clipped),neverClear:sum(r=>Number(!r.clearAt)),
      minMargin:Math.min(...subset.map(r=>(r.clearAt??0)-r.lead))})
  }
}
for (const high of [false,true]) for (const lane of [-1,0,1]) {
  for (const after of [false,true]) await audit(after?'.':process.argv[2],Number(process.argv[3]),high,after,lane,true)
}
console.log(JSON.stringify(measures))
