import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const size = 64
const opacity = new Uint8Array(size * size * 4)
for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    const dx = (x + .5) * 2 / size - 1
    const dy = (y + .5) * 2 / size - 1
    const contact = Math.max(0, 1 - (dx * 1.12) ** 2 - (dy * .96) ** 2) ** 3.2
    const penumbra = Math.max(0, 1 - ((dx - .20) * 1.35) ** 2 - (dy * 1.13) ** 2) ** 2.5
    const i = (y * size + x) * 4
    opacity.set([16, 20, 14, Math.round(contact * 172 + penumbra * 61)], i)
  }
}
const shadowMap = new T.DataTexture(opacity, size, size)
shadowMap.magFilter = T.LinearFilter
shadowMap.minFilter = T.LinearFilter
shadowMap.needsUpdate = true

const plane = new T.PlaneGeometry(1, 1)
const timberMaterial = new T.MeshBasicMaterial({ map: shadowMap, transparent: true,
  opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
let leaningStamp

export function contactShadow(kind = 'dog') {
  if (kind === 'dog') return new T.Mesh(plane, dogMaterial())
  if (kind === 'leaning-tree') {
    if (!leaningStamp) {
      const patches = [[-3.16, 1.75, 1.19], [3.66, 1.54, 1.57]]
      const pieces = patches.map(([x, width, depth]) => plane.clone()
        .rotateX(-Math.PI / 2).scale(width, 1, depth).translate(x, .029, 0))
      leaningStamp = mergeGeometries(pieces)
      for (const part of pieces) part.dispose()
    }
    return new T.Mesh(leaningStamp, timberMaterial)
  }
  // Single stamps use the same quad as the dog. Scaling in mesh space
  // preserves the footprint while avoiding a resident buffer per hazard.
  const [x, width, depth] = kind === 'rock' ? [.09, 2.38, 2.08]
    : kind === 'branch' ? [.91, 1.48, 1.28]
    : kind === 'snowmobile' ? [0, 1.65, 3.05]
      : kind === 'tractor' ? [0, 2.42, 2.80] : [0, 2.26, 1.19]
  const stamp = new T.Mesh(plane, timberMaterial)
  stamp.position.set(x, .029, 0)
  stamp.rotation.x = -Math.PI / 2
  stamp.scale.set(width, depth, 1)
  return stamp
}

// One translucent draw for the projected body and the much shorter range
// contact at the feet. Keep the original stamp for portraits and idle poses.
function dogMaterial() {
  const material = timberMaterial.clone()
  const dogCast = new T.Vector4()
  const gait = new T.Vector3()
  material.userData.shadow = { dogCast, gait }
  material.onBeforeCompile = shader => {
    shader.uniforms.dogCast = { value:dogCast }
    shader.uniforms.gait = { value:gait }
    shader.fragmentShader = `
      uniform vec4 dogCast;
      uniform vec3 gait;
      float softPatch(vec2 p,vec2 extent) {
        vec2 r = p / extent;
        return 1. - smoothstep(.06,1.,dot(r,r));
      }
    ` + shader.fragmentShader.replace('#include <map_fragment>', `
      if (gait.z < .5) {
        #include <map_fragment>
      } else {
        vec2 p = (vMapUv-.5)*vec2(4.,-5.);
        vec2 q = (p-dogCast.xy)/(1.+dogCast.z*.15);
        float torso = softPatch(q,vec2(.48,1.22-gait.x*.14));
        float muzzle = softPatch(q-dogCast.xy*.16+vec2(0.,.75),vec2(.39,.48));
        vec2 feet = vec2(abs(p.x)-.16,abs(p.y)-.52+gait.x*.16);
        float pawContact = softPatch(feet,vec2(.235,.42))*.43
          + softPatch(p,vec2(.62+gait.y*.16,1.13))*.40;
        float hips = softPatch(q-vec2(0.,.46),vec2(.45,.55));
        float body = max(hips,max(torso,muzzle))*(.21+.31*dogCast.w)/(1.+.72*dogCast.z);
        diffuseColor = vec4(.012,.018,.025,max(body,pawContact*(1.-smoothstep(0.,.46,dogCast.z))));
      }
    `)
  }
  return material
}

export function projectDog(shadow,pose) {
  const { height, heading, landing, sliding } = pose
  const { dogCast, gait } = shadow.material.userData.shadow
  const active = !pose.idle && !pose.kennel && !!pose.sun
  const drive = pose.idle || pose.airborne ? 0 : Math.sin(pose.stride-1.1)*(1-sliding)
  shadow.position.set(pose.x,pose.ground+.045,pose.z+(active ? 0 : .14))
  shadow.rotation.set(-Math.PI/2,heading,0)
  gait.set(drive,landing,Number(active))
  if (!active) {
    shadow.scale.set(1.82 + height*.38 + landing*.22,3.54 + height*.36 - .36*drive,1)
    shadow.material.opacity = .86/(1 + height*1.21)
    return
  }
  const dx = -pose.sun.x, dz = -pose.sun.z
  const length = Math.min(1.01,.61-.29*sliding+.53*height) * (.64+.36*pose.direct)
  const c = Math.cos(heading), s = Math.sin(heading)
  dogCast.set((c*dx-s*dz)*length,(s*dx+c*dz)*length,height,pose.direct*(1-pose.cover))
  shadow.scale.set(4,5,1)
  shadow.material.opacity = 1
}
