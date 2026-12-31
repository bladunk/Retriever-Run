import { Box3, Matrix4, Vector3 } from 'three'

// Three culls an instanced stand as one sphere. A single visible crown can
// submit both banks, even the trees behind the camera. Retain the planted
// order separately so turns, LOD changes and empty frames are reversible.
const matrix = new Matrix4()
const extent = new Vector3()
const box = new Box3()

export function plantBatch(mesh) {
  const capacity = mesh.instanceMatrix.count
  const source = mesh.userData.planted ??= {
    matrices: new Float32Array(capacity * 16), colors: new Float32Array(capacity * 3),
    visible: new Int32Array(capacity),
    bounds: Array.from({length:capacity}, () => new Box3()),
  }
  source.count = mesh.count
  source.geometry = null
  source.matrices.set(mesh.instanceMatrix.array)
  source.colors.set(mesh.instanceColor.array)
  source.visible.fill(-1)
}

export function showBatch(mesh, frustum, offset, canopy, limit = Infinity) {
  const source = mesh.userData.planted
  if (!source || !mesh.visible) return
  const { geometry } = mesh
  if (source.geometry !== geometry) {
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    // Enclose the maximum local wind displacement before instance rotation
    // and scale, including the squared-height lean of shoreline grasses.
    const h = Math.max(Math.abs(geometry.boundingBox.min.y), Math.abs(geometry.boundingBox.max.y))
    extent.set(canopy ? .03 : .48*h*h, .001, canopy ? .008 : .13*h)
    for (let i = 0; i < source.count; i++) {
      matrix.fromArray(source.matrices, i*16)
      source.bounds[i].copy(geometry.boundingBox).expandByVector(extent).applyMatrix4(matrix)
    }
    source.geometry = geometry
  }
  let changed = false
  let count = 0
  for (let i = 0; i < Math.min(source.count,limit); i++) {
    if (!frustum.intersectsBox(box.copy(source.bounds[i]).translate(offset))) continue
    if (source.visible[count] !== i) {
      source.visible[count] = i
      for (let j=0;j<16;j++) mesh.instanceMatrix.array[count*16+j] = source.matrices[i*16+j]
      for (let j=0;j<3;j++) mesh.instanceColor.array[count*3+j] = source.colors[i*3+j]
      changed = true
    }
    count++
  }
  mesh.count = count
  if (changed) {
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor.needsUpdate = true
  }
}
