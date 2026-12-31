import * as T from 'three'
import { centerAt } from './trail.js'
import { width, rows, pages, stride, density, period, wrap, receiveTrees, coatCover } from './sunlight.js'

const bytes = new Uint8Array(stride * pages)
const texture = new T.DataTexture(bytes,width,rows*pages,T.RedFormat)
texture.wrapT = T.RepeatWrapping
texture.minFilter = texture.magFilter = T.LinearFilter
texture.needsUpdate = true
const uniforms = {
  canopyMap: { value:texture },
  fieldOrigin: { value:new T.Vector2() },
  openLight: { value:new T.Vector4() },
  cloudCover: { value:new T.Vector2() },
  airLight: { value:new T.Color() },
}

export const canopyUniforms = { canopyMap:uniforms.canopyMap, fieldOrigin:uniforms.fieldOrigin, openLight:uniforms.openLight }

export function installSunlight(index, slot, seedAt) {
  receiveTrees(bytes,index,slot,seedAt)
  texture.needsUpdate = true
}

export function moveSunlight(distance, weather, detail) {
  uniforms.fieldOrigin.value.set(centerAt(distance),wrap(distance,period))
  uniforms.openLight.value.set(weather.direct ?? 0, weather.mist ?? 0, detail, weather.warmth ?? 0)
  uniforms.cloudCover.value.set(weather.cloudPhase ?? 0,weather.cloudShade ?? 0)
  if (weather.sky) uniforms.airLight.value.copy(weather.sky)
}

export function shadeAt(distance,x,z) {
  return coatCover(bytes,centerAt(distance)+x,distance-z)
}

// Single forward pass. No clock or screen-space noise in the shadow test.
// Oblique slopes pick up a little extra bounce. Keep very distant ridges
// out of the seven-page ring, and limit contrast on vertical hazard faces.
export function receiveSunlight(shader) {
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader = 'uniform vec2 fieldOrigin; varying vec3 sunCoord;\n' +
    shader.vertexShader.replace('#include <project_vertex>', `
      #include <project_vertex>
      vec4 receiver = vec4(transformed,1.);
      #ifdef USE_INSTANCING
        receiver = instanceMatrix * receiver;
      #endif
      receiver = modelMatrix * receiver;
      sunCoord = vec3(fieldOrigin + vec2(receiver.x,-receiver.z),receiver.y);
    `)
  shader.fragmentShader = `
    uniform sampler2D canopyMap;
    uniform vec4 openLight;
    uniform vec3 airLight;
    uniform vec2 cloudCover;
    uniform vec2 fieldOrigin;
    varying vec3 sunCoord;
  ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
    vec2 fieldUV = sunCoord.xy * vec2(${density/width},${1/period}) + vec2(.5,0.);
    float shadow = texture2D(canopyMap,fieldUV).r;
    if (openLight.z > .5 && onGround && !onWood) {
      // Feather the ground sample. Distant detail fades before the ring wraps.
      vec2 texel = vec2(${1/width},${1/(rows*pages)});
      vec2 pen = texel * vec2(.66,.5175);
      float blur = texture2D(canopyMap,fieldUV+pen).r + texture2D(canopyMap,fieldUV-pen).r;
      shadow = mix(shadow,blur*.5,openLight.z>1.5 ? .32 : .48);
    }
    float across = 1. - smoothstep(29.,35.,abs(sunCoord.x));
    float nearTrail = across * (1. - smoothstep(32.,78.,vViewPosition.z));
    float canopy = shadow * nearTrail * (1. - smoothstep(1.8,6.,sunCoord.z));
    float facingSky = smoothstep(.1,.85,vSnowFace);
    vec3 reflected = mix(vec3(.92,1.,1.14),vec3(1.18,1.,.79),openLight.w);
    vec3 sunPool = reflected * vec3(.26,.16,.08)*openLight.x*facingSky;
    vec3 shelter = vec3(.72,.61,.44) * (.4+.60*openLight.x);
    outgoingLight *= vec3(1.) + sunPool - canopy*(shelter+sunPool)*(.58+.42*facingSky);
    if (openLight.z > .5 && cloudCover.y > .05) {
      // Local receiver Z restores continuous distance across the mask wrap.
      float front = cloudCover.x + .032*(sunCoord.y-fieldOrigin.y) + .041*sunCoord.x;
      float shade = smoothstep(-.64,.79,sin(front)+.23*cos(front*2.31));
      outgoingLight *= 1. - .12*cloudCover.y*shade*facingSky;
    }
    float lowMist = (1.-smoothstep(.35,4.,sunCoord.z))*smoothstep(16.,73.,vViewPosition.z);
    outgoingLight += airLight * (lowMist * openLight.y);
    // Floor the diffuse bounce in dense cover. Prevent a dark patch
    // from erasing the approach to a branch or a water lip.
    outgoingLight += diffuseColor.rgb * (canopy * .088) * vec3(.82,.98,1.15);
    #include <opaque_fragment>
  `)
}
