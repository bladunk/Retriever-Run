// node scripts/untamed-review.mjs <verified candidate directory>
// Inventory and recompute comparison statistics from checked-in raw evidence.
import {readFileSync,writeFileSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const root='docs/production/evidence/untamed'
const read=name=>JSON.parse(readFileSync(resolve(root,name)))
const prior=read('rollback/content-manifest.json')
const current=read(resolve(process.argv[2],'content-manifest.json'))
const assets=prior.assets
const known=new Set(assets.map(a=>a.sha256))
const total=(items,key='bytes')=>items.reduce((v,item)=>v+item[key],0)
const group=(asset)=>asset.group
let inventory=['# Untamed package','',
  'Matching content hashes allow verified offline assets to be reused. These are file bytes before transport compression. Browser cache indexes, temporary staging and filesystem overhead are additional. A clean installation needs the required column, shell metadata and temporary space to verify assets. The film is separate.','',
  '| Group | Files | Total bytes | Required | Changed files in bytes | Credits |','|---|---:|---:|---:|---:|---|']
for (const [id,{label}] of Object.entries(current.groups)) {
  const entries=current.assets.filter(a=>group(a)===id)
  inventory.push('| '+[label,entries.length,total(entries),total(entries.filter(a=>a.required)),
    total(entries.filter(a=>!known.has(a.sha256))),[...new Set(entries.map(a=>a.license))].join(', ')].join(' | ')+' |')
}
const added=current.assets.filter(a=>!known.has(a.sha256))
const meta=['content-manifest.json','offline-sw.js'].map(f=>statSync(resolve(process.argv[2],f)).size).reduce((a,b)=>a+b)
inventory.push('', 'All groups contain '+total(current.assets)+' bytes. Metadata adds '+meta+
  ' bytes. Full site size is '+(total(current.assets)+meta)+' bytes. Required assets total '+total(current.assets.filter(a=>a.required))+
  ' bytes. Changed assets total '+total(added)+' bytes across '+added.length+' files, including '+total(added.filter(a=>a.required))+' required bytes.',
  '', 'The only new source image is untamed-botany.webp. It is 2048 × 2048, with 16 cells in one sRGB sampler. Estimated decoded RGBA8 storage is 16 MiB before mipmaps and about 21.33 MiB with all levels. Peak decoded memory, driver compression and browser eviction need device measurements. The runtime can draw the existing base plants if the image fails to decode. The installer still requires its verified bytes.',
  '', '[All file sizes, dependencies, SHA-256 and credit IDs](candidate-manifest.json) · [Source ledger](../../ASSET_LICENSES.md)')
for(const film of assets.filter(a=>a.group==='cinematic'))assert.equal(current.assets.find(a=>a.id===film.id).sha256,film.sha256)
writeFileSync(root+'/inventory.md',inventory.join('\n')+'\n')
writeFileSync(root+'/candidate-manifest.json',JSON.stringify(current)+'\n')
const {sweeps,guides}=read('diversity.json')
const lines=['# Course comparison','','Each time includes 450 seconds of unmodified migration. Only Endless rows are counted. Seeds 0 through 23. Positions follow the generator’s designated exit, including choices. Forced sweeps require single exits on both sides. Repeat counts ignore direction and compare the pair of swipe count and vertical action to the preceding row. The minimum is the generator’s modeled decision reserve in seconds.','',
'| Minutes | Route | Rows | Hold | One lane | Two lanes | Forced sweep | Longest sweep streak | Jump | Slide | Lateral only | Choice | Recovery | Repeat | Min |',
'|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
for(const mins of [15,30,60,120])for(const edition of ['old','current']){
  const a=sweeps.filter(d=>d.old.until===mins*60).map(d=>d[edition])
  const sum=k=>a.reduce((t,row)=>t+(row[k]??row.moves[k]??0),0)
  lines.push('| '+[mins,edition==='old'?'Gauntlet':'Untamed',...['total','changes0','changes1','changes2','exclusive'].map(sum),
    Math.max(...a.map(r=>r.longest)),...['jump','slide','lateralOnly','choices','recovery','repeated'].map(sum),Math.min(...a.map(r=>r.min)).toFixed(3)].join(' | ')+' |')
}
lines.push('','## Guided 120 Hz collision tests','','The agent knows the course. Delay is measured after physical clearance plus the guide’s release margin. Timing offsets are relative to centered vertical inputs. Alternative chooses the last legal exit, which can be a retrieve line. These are control tolerances, not human difficulty ratings.','','| Delay | Gate offset | Line | Completed |','|---|---|---|---|')
for(const delay of [.42,.48,.65]){
  const a=guides.filter(run=>run.delay===delay)
  lines.push('| '+[delay,a[0].timing,a[0].alternative?'alternative':'designated',a.filter(run=>!run.contact).length+' / '+a.length].join(' | ')+' |')
}
writeFileSync(root+'/course.md',lines.join('\n')+'\n')
const rays=read('sightlines.json')
const visibility=['# Moving sightline audit','',
'The camera follows the trail at 60 Hz with comfort enabled and the runner centered. The first visible sample is measured on a 15 Hz grid from 1.32 s before each hazard row until the estimated action deadline. The estimate uses the greater of the modeled lane setup time (130, 290 or 450 ms) and half the gate duration less 50 ms of grace. Targets use the row’s centerline for a wide crossing, the actual lane otherwise. Camera rays test actual near tree triangles within 20 m of the trail center. Alpha cutouts count as solid. Wind, dynamic birds, other obstacles, atmospheric contrast, handset display latency and the time needed to interpret a silhouette are outside the test. A negative margin denotes no clear sample.','',
'Seeds 7 and 2530698129. The before and after builds use identical timing and camera layout. We recompute the following values from [raw samples](sightlines.json) for each model detail.','',
'| Territory | Detail | Targets | Rays | Hit tree before | Hit tree after | Clipped after | Never clear before | Never clear after | Min clear lead beyond deadline after (s) |',
'|---|---|---:|---:|---:|---:|---:|---:|---:|---:|']
for(const key of new Set(rays.map(r=>r.key)))for(const high of [false,true]){
  const all=rays.filter(r=>r.high===high&&r.key===key)
  const sum=(k,after=true)=>all.filter(r=>r.after===after).reduce((t,r)=>t+r[k],0)
  assert.equal(sum('rays'),sum('rays',false))
  assert.equal(sum('neverClear'),0,key)
  visibility.push('| '+[key,high?'High':'Low',sum('items'),sum('rays'),sum('tree',false),sum('tree'),sum('clipped'),sum('neverClear',false),sum('neverClear'),Math.min(...all.filter(r=>r.after).map(r=>r.minMargin)).toFixed(3)].join(' | ')+' |')
}
writeFileSync(root+'/visibility.md',visibility.join('\n')+'\n')
