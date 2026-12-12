import { centerAt, segmentLength, slopeAt } from './trail.js'

// Cache the maximum low-crown reach by height in the actual template.
// Construction scales each instance once. There is no vertex animation,
// camera-dependent clipping, extra shader variant or per-frame scan.
const envelopes = new WeakMap()
export function fitGrove(index, root, height, width, geometry) {
  const start = index*segmentLength
  const at = start-root.z
  const offset = Math.abs(root.x+centerAt(start)-centerAt(at))
  if (offset>22) return width
  let bounds = envelopes.get(geometry)
  if (!bounds) {
    const p = geometry.attributes.position
    bounds = new Float32Array(21)
    for (let i=0;i<p.count;i++) {
      const level = Math.max(0,Math.min(20,Math.floor(p.getY(i)*20)))
      bounds[level] = Math.max(bounds[level],Math.hypot(p.getX(i),p.getZ(i)))
    }
    for (let i=1;i<bounds.length;i++) bounds[i]=Math.max(bounds[i-1],bounds[i])
    envelopes.set(geometry,bounds)
  }
  const level = Math.max(0,Math.min(20, Math.ceil((5.32-root.y)/height*20)))
  const reach = bounds[level] + .019 // wind
  const room = (offset-4.72)/Math.hypot(1,slopeAt(at))-.37
  return Math.min(width,Math.max(.22*height,room/reach))
}
