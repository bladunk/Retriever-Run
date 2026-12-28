// Compare indexed leaf coverage before alpha testing. An area proxy, not GPU fragment counts.
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {Vector3} from 'three'
const a=new Vector3(), b=new Vector3(), c=new Vector3()
function measure(g) {
  const {position,uv}=g.attributes
  let leaves=0, area=0
  for(let i=0;i<g.index.count;i+=3) {
    const [j,k,l]=g.index.array.subarray(i,i+3)
    if (uv.getX(j)>=0 && uv.getX(j)<.055 && uv.getY(j)>=.90) continue
    a.fromBufferAttribute(position,j)
    b.fromBufferAttribute(position,k)
    c.fromBufferAttribute(position,l)
    area+=b.sub(a).cross(c.sub(a)).length()*.5
    leaves++
  }
  return {tri:g.index.count/3,leaves,area:+area.toFixed(3),
    bytes:g.index.array.byteLength+Object.values(g.attributes).reduce((n,x)=>n+x.array.byteLength,0)}
}
for (const root of [process.argv[2],'.']) {
  const source=name=>import(pathToFileURL(resolve(root,'src',name+'.js')))
  const {forestModel}=await source('forest-models')
  const {cypressModel}=await source('cypress-models')
  for (const kind of ['oak','blackSpruce','cypress','aspen','willow','fir']) {
    for (const compact of kind==='cypress'?[true]:[true,false]) {
      const geometry=kind==='cypress'?cypressModel(0):forestModel(kind,compact,1)
      console.log(JSON.stringify({root,kind,compact,...measure(geometry)}))
    }
  }
}
