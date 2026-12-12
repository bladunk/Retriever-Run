import * as T from 'three'
import { alpineView } from './alpine-landscape.js'

// One atlas shared by the celestial sphere and the water. Keep the analytic
// sky and ridge mesh available while decoding or if the plate is unavailable.
export const skyline = {
  horizonMap: { value: null },
  horizonView: { value: new T.Vector4() },
}
let requested = false
let readyAt
export function prepareHorizon() {
  if (requested || typeof document === 'undefined') return
  requested = true
  new T.TextureLoader().load(new URL('./assets/environment/frontier-horizons.webp', import.meta.url).href, texture => {
    texture.colorSpace = T.SRGBColorSpace
    readyAt = performance.now()
    skyline.horizonMap.value = texture
  }, undefined, () => { requested = false })
}

// Southern light, open flyway, eastern slopes and the continental divide.
// Offset and projection are continuous, including through each Endless band.
const plates = [0, .31, .16, .42, .62, .8, 1, 1, .91, .76, .89, 1, 1.18, 2, 3]
export function updateHorizon(region, distance) {
  const { from, to, blend } = alpineView(distance)
  const plate = T.MathUtils.lerp(plates[region.from.index], plates[region.to.index], region.blend)
  const passage = T.MathUtils.smoothstep(plate, 1, 2)
  const turn = T.MathUtils.lerp(from.angle, to.angle, blend)
  const relief = T.MathUtils.lerp(from.ridge, to.ridge, blend)
  const view = skyline.horizonView.value
  view.set(plate, .043 * Math.sin(distance * .00081) + turn,
    1.04 + relief * .41, skyline.horizonMap.value ? Math.min(1, (performance.now() - readyAt) / 480) : 0)
  return view.w * passage
}

export const horizonShader = `
  uniform sampler2D horizonMap;
  uniform vec4 horizonView;

  vec3 plateSample(float index, vec2 uv) {
    // Inset vertically to avoid filtering across adjacent plates.
    return texture2D(horizonMap, vec2(uv.x, (3.-index+.01+.98*uv.y)*.25)).rgb;
  }

  vec3 distantLight(vec3 dir, vec3 sky, float overcast) {
    float highland = smoothstep(1.,2.,horizonView.x);
    // Use a gently compressed azimuth at the margins. The trail can turn
    // far enough for a world-axis projection to expose a cut edge.
    vec2 forward = normalize(-vec2(viewMatrix[0][2],viewMatrix[2][2]));
    float side = dot(dir.xz, vec2(-forward.y, forward.x));
    float angle = atan(side, dot(dir.xz,forward));
    float centre = horizonView.y + .15*forward.x;
    float bearing = .44*tanh((angle*.95+centre)/.44);
    vec2 uv = vec2(.5 + bearing,
      .02 + max(0.,dir.y) * 1.91 / horizonView.z);
    float mask = smoothstep(.0,.065,uv.y)*(1.-smoothstep(.85,1.,uv.y)) *
      (1.-smoothstep(.60,1.45,abs(angle))) * horizonView.w;
    float first = floor(horizonView.x);
    uv = clamp(uv,vec2(.003),vec2(.997));
    vec3 art = plateSample(first,uv);
    float amount = fract(horizonView.x);
    if (amount > .001) art = mix(art,plateSample(min(3.,first+1.),uv),amount);
    // Preserve the snowline in bad weather, and let sky color drive haze.
    float luma = dot(art,vec3(.2126,.7152,.0722));
    art = mix(art,vec3(.84,.96,1.04)*luma, overcast*.65);
    float light = mix(.81,.98,highland) - overcast * mix(.57,.19,highland);
    return mix(sky,art,mask*light);
  }
`
