import assert from 'node:assert/strict'
import test from 'node:test'
import { forestModel, forestProfiles } from '../src/forest-models.js'
import { dressColonies } from '../src/forest-floor.js'
import { segmentLength } from '../src/trail.js'

test('Living Forest stems have shared butt and trunk rings in both forms and budgets', () => {
  const kinds=new Set([...Object.values(forestProfiles).flat(),'tamarack','blackSpruce','bottomlandOak','willowOak'])
  for (const kind of kinds) for (const compact of [true,false]) for (const form of [0,1]) {
    const tree=forestModel(kind,compact,form)
    const {position,normal,uv}=tree.attributes
    assert.equal(tree,forestModel(kind,compact,form))
    assert.ok(tree.index.count/3 <= (compact ? 950 : 1500),kind)
    for (const attr of [position,normal,uv]) assert.ok(attr.array.every(Number.isFinite),kind)
    const edges=new Map()
    const n=compact?8:12
    const idx=tree.index.array
    for (let i=0;i<n*8*6;i+=3) for (let j=0;j<3;j++) {
      const a=idx[i+j], b=idx[i+(j+1)%3]
      const k=Math.min(a,b)+':'+Math.max(a,b)
      edges.set(k,(edges.get(k)??0)+1)
    }
    for (let ring=1;ring<8;ring++) for (let i=0;i<n;i++) {
      const a=ring*n+i,b=ring*n+(i+1)%n
      assert.equal(edges.get(Math.min(a,b)+':'+Math.max(a,b)),2,kind)
    }
    assert.ok(position.getY(0)<-.04)
    assert.ok(uv.array.some(v=>v<0))
  }
})

test('rosettes use each bank sample, avoid deep water and leave lanes clear',()=>{
  function sample(key,index,y) {
    const result=[]
    const earth=(d,x)=>y+.02*Math.sin(d+x)
    dressColonies({key,index,seed:7,earth,waterline:-.55,add:(shape,color,x,h,z,scale)=>{
      assert.equal(color,null)
      assert.equal(h,earth(index*segmentLength-z,x))
      assert.ok(z<0 && z>-segmentLength)
      shape.computeBoundingSphere()
      const b=shape.boundingSphere
      assert.ok(Math.abs(x)-(b.radius+b.center.length())*scale>3.3)
      result.push([x,h,z,scale])
    }})
    return result
  }
  assert.equal(Object.keys(forestProfiles).length,15)
  for(const key of Object.keys(forestProfiles)) {
    const points=sample(key,3,.2)
    assert.ok(points.length>=2 && points.length<=12)
    assert.deepEqual(points,sample(key,3,.2))
    assert.notDeepEqual(points,sample(key,7,.2))
    assert.deepEqual(sample(key,3,-.9),[])
  }
})
