import * as T from 'three'
import { forms } from './obstacle-forms.js'

// Index ranges live in registry order, three cuts per form. All meshes
// share one vertex/index allocation and the existing field shader.
export function unpackObstacles(buffer, registry=forms) {
  const count = registry.reduce((sum,f)=>sum+f.variants,0)
  const table = new Uint32Array(buffer,0,4+count)
  const [magic,vertices,indices,entries] = table
  if (magic!==0x31465252 || entries!==count || !vertices ||
      buffer.byteLength!==table.byteLength+vertices*24+indices*4)
    throw new Error('Obstacle pack header')
  let offset = table.byteLength
  const geometry = new T.BufferGeometry()
  function read(name,Type,size,normalized=false) {
    const values = new Type(buffer,offset,vertices*size)
    offset += values.byteLength
    geometry.setAttribute(name,new T.BufferAttribute(values,size,normalized))
  }
  read('position',Float32Array,3)
  read('uv',Int16Array,2)
  read('normal',Int8Array,3,true)
  read('color',Uint8Array,3,true)
  read('fieldLayer',Uint8Array,1)
  offset += vertices // alignment byte per vertex
  const uv = geometry.attributes.uv
  const scaled = Float32Array.from(uv.array,v=>v/2048)
  geometry.setAttribute('uv',new T.BufferAttribute(scaled,2))
  geometry.setIndex(new T.BufferAttribute(new Uint32Array(buffer,offset,indices),1))
  geometry.computeBoundingSphere()
  geometry.name='Regional obstacle library'
  const ranges = {}
  let start=0, n=4
  for (const form of registry) {
    ranges[form.id] = Array.from({length:form.variants},()=>{
      const size=table[n++]
      if (!size || size%3) throw new Error('Obstacle range')
      const range={start,count:size}
      start+=size
      return range
    })
  }
  if (start!==indices) throw new Error('Obstacle index count')
  return {geometry,ranges}
}

export function obstacleMesh(pack,form,variant,material) {
  const range=pack.ranges[form.id][variant]
  const mesh=new T.Mesh(pack.geometry,material)
  mesh.name=form.name
  // WebGLRenderer reads the range after onBeforeRender for each mesh.
  // Restore it after the draw for context recovery and debug passes.
  mesh.onBeforeRender=()=>pack.geometry.setDrawRange(range.start,range.count)
  mesh.onAfterRender=()=>pack.geometry.setDrawRange(0,Infinity)
  return mesh
}
