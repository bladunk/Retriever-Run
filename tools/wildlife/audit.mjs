// Run from the root. Optionally point at a clean, installed baseline checkout.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const source=file=>import(pathToFileURL(resolve(process.argv[2]??'.','src',file+'.js')))
const {fieldSpecies,habitatEncounters}=await source('wildlife-catalog')
const {createEncounterArt}=await source('wildlife-art')

const result={}
for(const id of ['green-teal',...Object.keys(fieldSpecies).filter(key=>key!=='green-teal')]) {
  const animal=fieldSpecies[id]
  const placement=Object.entries(habitatEncounters).flatMap(([key,tiers])=>
    tiers.flatMap((list,index)=>list.includes(id)?[key+'/'+'CURE'[index]]:[]))
  const study={placement}
  for(const compact of [false,true]) {
    const count=['deer','moose','alligator','heron','egret','eagle','pheasant'].includes(id)?1:
      animal.family==='goose'?5:id==='crane'?9:3
    const kind=['deer','pheasant'].includes(id)?'cover':['heron','egret','moose','alligator'].includes(id)?'bank':
      [5,9].includes(count)||id==='eagle'?'open':'water'
    const times=[]
    for(let i=0;i<(id==='green-teal'?200:1);i++) {
      const start=performance.now()
      const art=createEncounterArt(animal,count,compact,kind)
      times.push(performance.now()-start)
      if(!i) {
        let bytes=0
        for(const {geometry,instanceMatrix} of art.root.children) {
          bytes+=instanceMatrix.array.byteLength+(geometry.index?.array.byteLength??0)
          for(const a of Object.values(geometry.attributes)) bytes+=a.array.byteLength
        }
        study[compact?'compact':'full']={bytes,meshes:art.root.children.length}
      }
      art.dispose()
    }
    if(times.length>1) {
      const first=times[0]
      times.sort((a,b)=>a-b)
      study[compact?'compact':'full'].ms={first,p50:times[99],p95:times[189],p99:times[197],max:times.at(-1)}
    }
  }
  result[id]=study
}
console.log(JSON.stringify(result,null,2))
