import { flywayLight, daylight } from './sunlight.js'
import * as T from 'three'
import { waterProfiles } from './landscape-surfaces.js'
import { seededRandom } from './trail.js'
import { atmosphereBlend, blendProperty, northLevel, snowLevel } from './expedition.js'
import { alpineView } from './alpine-landscape.js'
import { createNorthernHorizon } from './northern-horizon.js'
import { createSouthernHorizon } from './southern-horizon.js'

export const dawnDirection = new T.Vector3(-.58, .22, -.82).normalize()

// Warm ground bounce and suspended moisture. Interpolate like the
// expedition palette so neither the sky nor the running lanes step at signs.
const air = {
  gulf:[.93,.70], cypress:[.55,1], flyway:[.74,.66], timber:[.65,.89], ozark:[.80,.48],
  farm:[.88,.33], platte:[.67,.44], sandhills:[.86,.25], prairie:[.79,.43], dakota:[.36,.54],
  manitoba:[.42,.68], parklands:[.65,.31], boreal:[.29,.48], foothills:[.33,.22], mountain:[.16,.09],
}

const states = [
  ['Autumn sunrise', 0x49728a, 0xcdb69c, 0xffd69e, .0124, .14, 0, 0, .11, 2.05],
  ['Overcast', 0x59676d, 0xa6a69a, 0xd0d0bf, .017, .71, 0, 0, .23, .62],
  ['Morning fog', 0x717c77, 0xaeb0a1, 0xd7ccaa, .027, .45, 0, 0, .11, .76],
  ['Light rain', 0x48595d, 0x8e9c98, 0xb9c8ca, .019, .82, .43, 0, .35, .64],
  ['Heavy rain', 0x38464c, 0x798782, 0xa3bac2, .024, .94, 1, 0, .73, .48],
  ['Windy', 0x536b73, 0xaca087, 0xdcc5a1, .015, .42, 0, 0, 1, 1.0],
  ['Snow', 0x59686d, 0xb6bbba, 0xd4d9d4, .022, .70, 0, 1, .24, .70],
  ['Sleet', 0x47575e, 0x9a9e9a, 0xb9c9d4, .022, .91, .58, .47, .70, .51],
].map(([name, sky, horizon, sun, fog, cloud, rain, snow, wind, light]) => ({
  name, sky: new T.Color(sky), horizon: new T.Color(horizon), sun: new T.Color(sun), fog, cloud, rain, snow, wind, light,
}))
const reviewLights = { dawn: states[0], overcast: states[1], mist: states[2], rain: states[4], snow: states[6] }

// Retain the original survey clock for historical weather studies.
const weatherInterval = 34
const transition = 12

export function weatherAt(time) {
  const index = Math.floor(time / weatherInterval)
  const fraction = (time % weatherInterval) / transition
  const blend = index === 0 ? 1 : T.MathUtils.smoothstep(fraction, 0, 1)
  return { from: states[(Math.max(0, index - 1)) % states.length], to: states[index % states.length], blend }
}

const [dawn, grey, mist, shower, storm, gust, snow, sleet] = states
const clear = { ...dawn, name:'Clear skies', sky:new T.Color(0x397bb5), horizon:new T.Color(0xc3d4d9),
  sun:new T.Color(0xffebc5), light:1.58, cloud:.07, fog:.008 }
const broken = { ...clear, name:'Partly cloudy', cloud:.42, light:1.21, wind:.41, fog:.012 }
const river = { ...mist, name:'River mist', fog:.023, cloud:.53 }
const flurry = { ...snow, name:'Light snow', snow:.36, cloud:.57, wind:.42 }
const summitSnow = { ...snow, name:'High-country snow', snow:.83, wind:.53 }
const thaw = { ...clear, name:'Alpine sunbreak', cloud:.24, wind:.21, light:1.56 }
const spindrift = { ...gust, name:'Drifting snow', cloud:.62, snow:.48, wind:.78 }
const glen = { ...river, name:'Cold river mist', fog:.020, snow:.06 }

// Visual fronts run on their own clock. Sample by cell, never by render
// count or course RNG. Repeated entries are regional weights, not forecasts.
const lowlands = [mist,river,grey,shower,storm,broken]
const riverCountry = [shower,storm,river,broken,shower,clear]
const plains = [clear,broken,gust,gust,grey,shower]
const lakeCountry = [river,grey,broken,gust,shower,clear]
const shield = [flurry,broken,grey,sleet,river,clear]
const divide = [summitSnow,thaw,spindrift,glen,broken,flurry,thaw,summitSnow]
const interval = 27

function front(index,seed) {
  if (index <= 0) return dawn
  const time = index*interval
  const options = time < 75 ? lowlands : time < 150 ? riverCountry : time < 254 ? plains
    : time < 335 ? lakeCountry : time < 405 ? shield : divide
  const hash = Math.imul(seed ^ Math.imul(index,0x9e3779b1),0x85ebca6b)
  const roll = Math.imul(hash ^ (hash >>> 16),0xc2b2ae35) >>> 0
  // Stagger neighbouring cells to avoid long runs of the same plateau.
  const pick = Math.floor(roll / 4294967296 * options.length)
  return options[(pick + index) % options.length]
}

export function routeWeatherAt(time, seed = 7) {
  const index = Math.floor(time / interval)
  const phase = time - index*interval
  const arrival = 2.4 * Math.sin(index*7.79 + (seed & 255))
  const duration = 14 + 3 * Math.cos(index*2.8 + (seed & 127))
  return { from:front(index-1,seed), to:front(index,seed),
    blend:T.MathUtils.smoothstep(phase,3+arrival,3+arrival+duration) }
}

const skyVertex = `
  varying vec3 ray;
  void main() {
    ray = position;
    gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
  }`

import { prepareHorizon, skyline, horizonShader, updateHorizon } from './frontier-sky.js'

const skyFragment = `${horizonShader}
  uniform vec3 zenith;
  uniform vec3 horizon;
  uniform vec3 sunColor;
  uniform float cloud;
  uniform float clock, skyDetail, southernSky, night, sunbreak;
  uniform vec3 dawn;
  varying vec3 ray;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
  }

  vec3 curtain(float across, float height, float offset) {
    float fold = across + .043*sin(across*14.1+clock*.11-offset);
    float base = .175+offset*.078 + .063*sin(fold*4.1+offset*3.2+clock*.047)
      + .024*cos(fold*11.3+offset*1.4-clock*.10);
    float lift = height - base;
    float rim = exp(-abs(lift)*42.);
    float ribs = mix(.66 + .22*sin(fold*58. + offset + clock*.22), .68, smoothstep(.005,.029,fwidth(fold)));
    float curtainBody = smoothstep(-.012,.037,lift) * exp(-max(0.,lift)*(9.+3.*sin(fold*10.)));
    float slow = .49 + .51*noise(vec2(fold*6.4 + offset*4.,clock*.056));
    float open = smoothstep(.01,.21,abs(fold+offset*.44-.93)) * slow;
    vec3 jade = vec3(.050,.355,.216);
    vec3 upper = vec3(.116,.133,.292);
    vec3 fringe = vec3(.160,.068,.125);
    return open * (jade*rim*.73 + mix(jade,upper,smoothstep(.05,.24,lift))*curtainBody*ribs
      + fringe * exp(-abs(lift+.019)*77.)*.37);
  }

  void main() {
    vec3 direction = normalize(ray);
    float height = max(0., direction.y);
    float toward = max(0., dot(direction, dawn));
    float tint = pow(toward, 10.) * (1. - cloud * .76);
    vec3 lowSky = mix(horizon, mix(horizon, sunColor, .39), tint);
    vec3 color = mix(lowSky, zenith, smoothstep(.015, mix(.59,.44,southernSky), height));
    float sunDisc = mix(smoothstep(.99935,.99964,toward), smoothstep(.99970,.99979,toward), southernSky);
    color += sunColor * (pow(toward, 27.) * .34 + sunDisc * 1.85 * (1. - horizonView.w)) * (1. - cloud);
    vec2 p = direction.xz * vec2(4.8, 8.3) / max(.16, height + .13) + vec2(clock * .013, clock * .006);
    float billow = noise(p) * .67 + noise(p * 2.05) * .33;
    if (skyDetail > .5) billow += (noise(p * 4.06) - .5) * .14;
    float cover = smoothstep(.57-cloud*.27, .83-cloud*.19, billow);
    vec3 cloudLight = mix(horizon*.70, mix(horizon, sunColor, .49), smoothstep(.45,.81,billow) * (.42 + tint * .58));
    if (southernSky > .001) {
      float shear = noise(vec2(direction.x*9.5 + height*8.,height*65.) + vec2(clock*.008,0.));
      float cloudBank = smoothstep(.40,.83,billow*.60 + shear*.4) * smoothstep(.018,.10,height);
      float underlit = smoothstep(.41,.84,shear + tint*.25);
      vec3 dawnCloud = mix(zenith*vec3(.78,.85,.91), horizon*vec3(1.18,.99,.85),underlit);
      color = mix(color,dawnCloud,cloudBank*southernSky*.58);
    }
    // Warm translucent rim facing the key and cooler high cloud cores.
    float edge = 4.*cover*(1.-cover);
    cloudLight += sunColor * edge * (.12+.45*tint) * (1.-cloud);
    cloudLight *= mix(vec3(1.),vec3(.79,.89,1.),cover*height);
    color += sunColor * (1. - smoothstep(.02,.24,height)) * tint * .17;
    color = mix(color, cloudLight, cover*smoothstep(.025, .20, height) * .79);
    if (sunbreak > .001) {
      vec2 streak = vec2(direction.x + direction.y * .7, direction.y * 4.);
      float slit = pow(max(0.,1. - abs(streak.x+.10)*1.8),1.6);
      float rays = .48 + noise(vec2(streak.x * 13.,clock * .015)) * .52;
      color += sunColor * smoothstep(.015,.14,height) * (1.-smoothstep(.28,.63,height)) *
        slit * rays * (1.-cover*.53) * sunbreak * .29;
    }
    color = distantLight(direction,color,cloud);
    // Broad forward scattering lives in the sky, behind the terrain. Keep
    // the outline of the mountain plate and the existing Gulf sun disc.
    float halo = pow(toward,18.) * (1.-cloud*.76) * (1.-night);
    color += sunColor * halo * (.22-.12*southernSky) * smoothstep(.0,.09,height);
    color *= mix(vec3(1.),vec3(.80,.92,1.04),smoothstep(.08,.55,height)*(1.-tint));
    if (night > .001) {
      float azimuth = atan(direction.x,-direction.z);
      vec3 twilight = mix(horizon,zenith,smoothstep(.01,.44,height));
      vec2 stars = vec2(azimuth,height)*vec2(210.,190.);
      float spark = step(.992, hash(floor(stars))) * (1.-smoothstep(.045,.20,length(fract(stars)-.5)));
      twilight += vec3(.68,.78,.98)*spark*smoothstep(.10,.32,height)*.22;
      vec3 veil = curtain(azimuth,height,0.);
      if (skyDetail > .5) veil += curtain(azimuth+.14,height,.91)*.48;
      twilight += veil * smoothstep(.047,.19,height) * night;
      color = mix(color,twilight,night);
    }
    gl_FragColor = vec4(color, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

function precipitation(scene, snow) {
  const max = snow ? 220 : 420
  const vertices = snow ? 1 : 2
  const positions = new Float32Array(max * 3 * vertices)
  const seeds = new Float32Array(max * 3)
  const random = seededRandom(snow ? 412812 : 8319)
  for (let i = 0; i < seeds.length; i++) seeds[i] = random()
  const geometry = new T.BufferGeometry()
  const attr = new T.BufferAttribute(positions, 3)
  attr.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', attr)
  const material = snow ? new T.PointsMaterial({ color: 0xd8e4e0, size: .067, transparent: true, opacity: .58, depthWrite: false })
    : new T.LineBasicMaterial({ color: 0xc1d5dc, transparent: true, opacity: .25, depthWrite: false })
  const model = snow ? new T.Points(geometry, material) : new T.LineSegments(geometry, material)
  model.frustumCulled = false
  scene.add(model)
  return (amount, time, wind, budget) => {
    const count = Math.floor(max * amount * budget)
    model.visible = count > 0
    if (!count) return
    material.opacity = snow ? .46 + amount * .12 : .18 + amount * .075
    const modulo = (value) => ((value % 1) + 1) % 1
    for (let i = 0; i < count; i++) {
      const n = i * 3
      const k = n * vertices
      const speed = snow ? .085 : .63
      // Bend only the current fall. Multiplying the entire run clock by
      // changing wind makes all drops race sideways as a front arrives.
      const fall = modulo(seeds[n + 1] - time * speed * (.89 + .22*seeds[n]))
      const x = (seeds[n] - .5) * 19 + (.5-fall)*wind*(snow ? 6 : 3.6)
      const y = fall * 10 - .05
      const z = modulo(seeds[n + 2] - time * (snow ? .089 : .125)) * -26 + 5
      positions[k] = x + (snow ? Math.sin(time * 1.8 + i * .75) * .38 : 0)
      positions[k + 1] = y
      positions[k + 2] = z
      if (!snow) {
        positions[k + 3] = x - wind * .12
        positions[k + 4] = y + .27 + seeds[n + 1] * .16
        positions[k + 5] = z - .072
      }
    }
    geometry.setDrawRange(0, count * vertices)
    attr.needsUpdate = true
  }
}

export function createAtmosphere(scene) {
  prepareHorizon()
  const sky = new T.Mesh(new T.SphereGeometry(146, 32, 16), new T.ShaderMaterial({
    uniforms: { ...skyline, zenith: { value: new T.Color() }, horizon: { value: new T.Color() },
      sunColor: { value: new T.Color() }, dawn: { value: dawnDirection }, cloud: { value: 0 }, clock: { value: 0 },
      skyDetail: { value: 1 }, southernSky:{ value:0 }, night:{ value:0 }, sunbreak:{ value:0 } },
    vertexShader: skyVertex, fragmentShader: skyFragment, side: T.BackSide, depthWrite: false,
  }))
  sky.renderOrder = -50
  sky.frustumCulled = false
  scene.add(sky)
  const fog = new T.FogExp2(0xb7a78a, .015)
  scene.fog = fog
  const fill = new T.HemisphereLight(0xcbddef, 0x89734e, 1.56)
  const sun = new T.DirectionalLight(0xf7cb8e, 1.8)
  sun.position.copy(dawnDirection).multiplyScalar(28)
  const front = new T.DirectionalLight(0xf4e8d7, .84)
  front.position.set(7, 6, 10)
  scene.add(sun, fill, front)
  const horizon = createNorthernHorizon(scene)
  const southernHorizon = createSouthernHorizon(scene)
  const tone = new T.Color()
  const atmosphereWater = new T.Vector4()
  const accent = new T.Color()
  const nightSky = new T.Color(0x0b1b38)
  const nightHorizon = new T.Color(0x486077)
  const peach = new T.Color(0xffc084)
  const bounce = new T.Color()
  const moon = new T.Color(0xdce6ff)
  const rain = precipitation(scene, false)
  const snow = precipitation(scene, true)
  const result = { sun:dawnDirection, name: '', wind: 0, wet: 0, rain: 0, frost: 0, sky: new T.Color(), zenith: new T.Color(),
    light: new T.Color(), waterTint: new T.Color(), waterProfile: new T.Vector4() }
  return {
    update(elapsed, time, budget, distance = 0, lighting = 'route', effect, strength = 0, seed = 7) {
      const override = reviewLights[lighting]
      const { from, to, blend } = override ? { from:override, to:override, blend:0 } : routeWeatherAt(elapsed,seed)
      const lerp = (key) => T.MathUtils.lerp(from[key], to[key], blend)
      const uniforms = sky.material.uniforms
      uniforms.zenith.value.copy(from.sky).lerp(to.sky, blend)
      uniforms.horizon.value.copy(from.horizon).lerp(to.horizon, blend)
      uniforms.sunColor.value.copy(from.sun).lerp(to.sun, blend)
      const region = atmosphereBlend(elapsed)
      const tint = (target, key, influence) => target.lerp(tone.setHex(region.from[key])
        .lerp(accent.setHex(region.to[key]), region.blend), influence)
      const cloud = lerp('cloud')
      tint(uniforms.zenith.value, 'sky', .66 - .34*cloud)
      tint(uniforms.horizon.value, 'horizon', .72 - .34*cloud)
      tint(uniforms.sunColor.value, 'sun', .68 - .42*cloud)
      const night = effect === 'aurora' ? strength : 0
      const sunbreak = effect === 'sunbreak' ? strength : 0
      uniforms.night.value = night
      uniforms.sunbreak.value = sunbreak
      uniforms.zenith.value.lerp(nightSky,night)
      uniforms.horizon.value.lerp(nightHorizon,night)
      uniforms.sunColor.value.lerp(peach,sunbreak*.85).lerp(moon,night)
      const alpine = alpineView(distance)
      const melt = T.MathUtils.lerp(alpine.from.thaw,alpine.to.thaw,alpine.blend)
      const ice = T.MathUtils.lerp(alpine.from.ice,alpine.to.ice,alpine.blend)
      const snowfall = lerp('snow')*(1-.89*night)
      result.frost = Math.min(1, snowLevel(region)*(1-.49*melt) + .18*snowfall + .06*ice)
      southernHorizon(distance, region, uniforms.horizon.value)
      const summit = T.MathUtils.lerp(Number(region.from.kind === 'alpine'), Number(region.to.kind === 'alpine'), region.blend)
      const vista = updateHorizon(region, distance)
      horizon(distance, northLevel(region), result.frost, uniforms.horizon.value, budget, summit, vista, cloud)
      const lightness = T.MathUtils.lerp(daylight[region.from.index], daylight[region.to.index], region.blend)
      uniforms.cloud.value = T.MathUtils.clamp(cloud - lightness * .20 - sunbreak*.49, .05, .99)
      result.waterProfile.fromArray(waterProfiles[region.from.key]).lerp(atmosphereWater.fromArray(waterProfiles[region.to.key]), region.blend)
      uniforms.clock.value = time
      uniforms.skyDetail.value = budget > .53 ? 1 : 0
      fog.color.copy(uniforms.horizon.value)
      result.sky.copy(uniforms.horizon.value)
      result.zenith.copy(uniforms.zenith.value)
      result.light.copy(uniforms.sunColor.value)
      result.waterTint.setHex(region.from.waterTint).lerp(tone.setHex(region.to.waterTint), region.blend)
      result.waterTint.lerp(tone.setHex(0x226b70),melt*.46).lerp(accent.setHex(0x79baca),ice*.34)
      result.cloud = uniforms.cloud.value
      // Broad cloud umbra moving over world metres. Share the same phase
      // with the field shader and sample it at the runner for the key light.
      result.cloudPhase = distance*.032 - time*.17
      result.cloudShade = 4*result.cloud*(1-result.cloud)*(1-night)
      const shadow = (.5+.5*Math.sin(result.cloudPhase))*result.cloudShade
      const humidity = T.MathUtils.clamp((lerp('fog')-.012)*54,0,1)
      result.direct = (.22 + .78*(1-uniforms.cloud.value))*(1-.90*night)
      result.direct *= 1 - .24*shadow
      const begin = air[region.from.key], end = air[region.to.key]
      result.warmth = T.MathUtils.lerp(begin[0],end[0],region.blend)
      const damp = T.MathUtils.lerp(begin[1],end[1],region.blend)
      result.mist = (.015+.095*damp+.105*humidity)*(1-vista*.64)*(1-.8*night)
      fog.density = T.MathUtils.clamp((.58+.13*humidity)*T.MathUtils.lerp(lerp('fog'),blendProperty(region,'fog'),.48)
        *(1-.36*night-.26*sunbreak)*(1.-.20*vista),.0052,.0134)
      sun.color.copy(uniforms.sunColor.value)
      sun.intensity = (lerp('light') + .26 * vista) * 1.39 * (1 + lightness * .21)
      const lightFrom = flywayLight[region.from.index]
      const lightTo = flywayLight[region.to.index]
      const azimuth = T.MathUtils.lerp(lightFrom[0], lightTo[0], region.blend)
      const elevation = T.MathUtils.lerp(lightFrom[1], lightTo[1], region.blend) + lightness * .23
      dawnDirection.set(azimuth, elevation, -.82 - (azimuth + .58) * .29).normalize()
      sun.position.copy(dawnDirection).multiplyScalar(28)
      const shade = (region.from.treesPerSide + (region.to.treesPerSide - region.from.treesPerSide) * region.blend) / 12
      const swamp = T.MathUtils.lerp(Number(region.from.key === 'cypress'), Number(region.to.key === 'cypress'), region.blend)
      const rainFill = lerp('rain') * (1 - result.frost)
      // Let cool skylight carry the shadow side. Keep rain fill and
      // twilight visibility independent of the directional key.
      fill.color.copy(uniforms.zenith.value).lerp(accent.setHex(0xd6e6ff), .81 + .12*night)
      fill.intensity = (1.72 - lerp('cloud') * .14 - shade * .24 - swamp * .11 + rainFill * .11) *
        T.MathUtils.lerp(lightFrom[2], lightTo[2], region.blend)
      fill.groundColor.setHex(region.from.bank).lerp(tone.setHex(region.to.bank), region.blend).multiplyScalar(.72)
      sun.intensity *= 1.17 - shade * .10 + swamp * .33 - rainFill * .08 + T.MathUtils.lerp(lightFrom[3], lightTo[3], region.blend)
      // Twilight affects distant visibility and sky color. Neutral fill and
      // a mild moon contribution preserve the trail and hazard silhouettes.
      fill.intensity *= 1 + .11*night
      // The forward bounce follows the land and weather instead of a
      // permanent neutral headlamp. Preserve fill in rain and twilight.
      front.color.copy(uniforms.horizon.value).lerp(bounce.setHex(0xffeed4),.64).lerp(moon,night)
      front.intensity = .90 - .30*result.direct + shade*.16
      fill.color.lerp(bounce.setHex(0xa9cefa),.20*result.direct)
      sun.intensity *= 1 + .30*result.direct
      sun.intensity = T.MathUtils.lerp(sun.intensity*(1-.19*shadow) + .66*sunbreak,.82,night)
      result.rain = lerp('rain') * (1 - result.frost) * (1-Math.max(night,sunbreak))
      result.wind = lerp('wind')
      result.snow = snowfall
      result.wet = Math.min(1, result.rain + snowfall * .18)
      result.twilight = night
      result.southern = T.MathUtils.lerp(Number(region.from.index < 5), Number(region.to.index < 5), region.blend)
      uniforms.southernSky.value = result.southern
      result.name = night > .6 ? 'Aurora twilight' : sunbreak > .6 ? 'Eastern slopes sunbreak' : blend > .5 ? to.name : from.name
      rain(result.rain, time, result.wind, budget)
      snow(snowfall, time, result.wind, budget)
      return result
    },
  }
}
