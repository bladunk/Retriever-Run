import * as T from 'three'

// Indexed triangles written directly into the worker's existing two batches.
// Layer zero is untextured. In the near batch negative U weights grass tips.
export function plainsBatch() {
  const xyz=[], colors=[], uv=[], indices=[]
  const paint = new T.Color()
  function vertex([x,y,z], tint, light=1, u=0, v=0) {
    xyz.push(x,y,z)
    paint.setHex(tint).multiplyScalar(light).toArray(colors,colors.length)
    uv.push(u,v)
    return xyz.length/3-1
  }
  function quad(a,b,c,d) {
    indices.push(a,b,c,a,c,d)
  }
  // Tapered timbers, round stock tanks and grain bins. Sink the bottom ring
  // into the slope, cap only the visible end.
  function drum([x,y,z],height,radius,top,tint,sides=8,lid=tint) {
    const cap = vertex([x,y+height,z],lid)
    for (let j=0;j<=sides;j++) {
      const a=j*2*Math.PI/sides, dx=Math.sin(a), dz=Math.cos(a)
      const k=vertex([x+dx*radius,y,z+dz*radius],tint,.49)
      vertex([x+dx*top,y+height,z+dz*top],tint,1.05)
      if (j) {
        quad(k-2,k,k+1,k-1)
        indices.push(cap,k-1,k+1)
      }
    }
  }
  function finish(list) {
    if (!indices.length) return
    const mesh=new T.BufferGeometry()
    mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    mesh.setAttribute('fieldLayer',new T.Float32BufferAttribute(new Float32Array(xyz.length/3),1))
    mesh.setIndex(indices)
    mesh.computeVertexNormals()
    list.push(mesh)
  }
  return {vertex,quad,drum,indices,finish}
}
