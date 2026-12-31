import { receiveSunlight } from './field-light.js'
import * as T from 'three'
import { rainTracks } from './trail-water.js'
import { fieldAtlasShader } from './field-atlas-shader.js'
import { landscapeMap, landscapeReady } from './landscape-atlas.js'
import { gulfMap, gulfProperties, gulfReady, gulfScans } from './gulf-surfaces.js'
import botanyUrl from './assets/environment/untamed-botany.webp?url'
import dirtColorUrl from './assets/mud-color.webp?url'
import dirtSurfaceUrl from './assets/mud-surface.webp?url'
import woodColorUrl from './assets/wood-color.webp?url'
import woodSurfaceUrl from './assets/wood-surface.webp?url'

const loader = new T.TextureLoader()
export function createFieldMaterial() {
  const fallbackColor = new T.DataTexture(new Uint8Array([160, 142, 119, 255]), 1, 1)
  const fallbackPbr = new T.DataTexture(new Uint8Array([127, 127, 191, 255]), 1, 1)
  fallbackColor.colorSpace = T.SRGBColorSpace
  fallbackColor.needsUpdate = fallbackPbr.needsUpdate = true
  const fieldMaterial = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 })
  const empty = new T.DataTexture(new Uint8Array(4),1,1)
  empty.needsUpdate = true
  const botany = { value:empty }
  loader.load(botanyUrl, loaded => {
    loaded.colorSpace = T.SRGBColorSpace
    botany.value = loaded
    empty.dispose()
  }, undefined, () => {}) // Failure leaves only the base vegetation.
  const uniforms = {
    botany,
    fieldEarth: { value: fallbackColor }, fieldWood: { value: fallbackColor },
    fieldEarthPbr: { value: fallbackPbr }, fieldWoodPbr: { value: fallbackPbr },
    landscapeMap, landscapeReady, gulfMap, gulfProperties, gulfReady, fieldDetail: { value: 1 }, fieldWet: { value: 0 }, fieldFrost: { value: 0 },
  }

  for (const [key, url, space] of [
    ['fieldEarth', dirtColorUrl, T.SRGBColorSpace], ['fieldWood', woodColorUrl, T.SRGBColorSpace],
    ['fieldEarthPbr', dirtSurfaceUrl, T.NoColorSpace], ['fieldWoodPbr', woodSurfaceUrl, T.NoColorSpace],
  ]) {
    const map = loader.load(url, loaded => {
      const previous = uniforms[key].value
      uniforms[key].value = loaded
      if (!Object.values(uniforms).some(uniform => uniform.value === previous)) previous.dispose()
    })
    map.colorSpace = space
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = 4
  }

  function applyFieldShader(shader, useGulf) {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = 'attribute float fieldLayer, landStyle; attribute vec2 regionalSurface; varying vec2 vRegionalSurface; varying float vFieldLayer, vSnowFace, vLandStyle; varying vec2 vFieldUv;\n'
      + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFieldLayer = fieldLayer; vRegionalSurface = regionalSurface; vLandStyle = landStyle; vFieldUv = uv; vSnowFace = normalize(mat3(modelMatrix)*normal).y;')
    shader.fragmentShader = `
      uniform sampler2D botany, fieldEarth, fieldWood, fieldEarthPbr, fieldWoodPbr;
      uniform float fieldDetail, fieldWet, fieldFrost;
      varying float vFieldLayer, vSnowFace, vLandStyle;
      varying vec2 vFieldUv, vRegionalSurface;
      ${fieldAtlasShader}
      ${useGulf ? gulfScans : ''}
    ` + shader.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        bool onGround = vFieldLayer > .5 && vFieldLayer < 7.5;
        if (vFieldLayer > 7.5) {
          vec4 leaves = texture2D(botany,vFieldUv);
          if (leaves.a < .32) discard;
          diffuseColor.rgb *= leaves.rgb * (vFieldLayer>8.5 ? .91 : 1.33);
        }
        bool onWood = vFieldLayer > 1.5;
        bool onCrossCut = vFieldLayer > 2.5 && vFieldLayer < 3.5;
        bool onMetal = vFieldLayer > 4.5 && vFieldLayer < 5.5;
        bool onMasonry = vFieldLayer > 5.5;
        bool onBark = vFieldLayer > 3.5 && vFieldLayer < 4.5;
        vec4 fieldPbr = vec4(.5, .5, .85, 1.);
        ${useGulf ? 'float coastal = gulfReady * (1. - smoothstep(.04, .80, vRegionalSurface.x));' : ''}
        if (onGround${useGulf ? ' && (onWood || coastal < .999)' : ''}) {
          vec2 surfaceUV = vFieldUv;
          if (!onWood) surfaceUV += vec2(sin(vFieldUv.y*.78), sin(vFieldUv.x*1.2 + vFieldUv.y*.39))*.09;
          vec3 grain = onWood ? texture2D(fieldWood, surfaceUV).rgb : texture2D(fieldEarth, surfaceUV).rgb;
          float inheritMud = (onWood || landscapeReady < .5) ? 1. : .35;
          diffuseColor.rgb *= mix(vec3(.91), grain * (onWood ? 2.75 : 2.65), (onWood ? .53 : .81) * inheritMud);
          if (fieldDetail > .0) {
            fieldPbr = onWood ? texture2D(fieldWoodPbr, surfaceUV) : texture2D(fieldEarthPbr, surfaceUV);
            diffuseColor.rgb *= mix(.73, 1., fieldPbr.a);
          }
          if (!onWood) {
            float sand = max(0., 1. - abs(vLandStyle - 1.));
            float stone = max(0., 1. - abs(vLandStyle - 2.));
            float litter = max(0., 1. - abs(vLandStyle - 3.));
            float patternScale = 1. - smoothstep(.10, .32, length(fwidth(surfaceUV)));
            // Break up scan repeats at the scale of an actual trail patch.
            // Gravel and alpine scree use the sampled grain instead of diagonal bands.
            float bankDrift = sin(surfaceUV.x * 4.3 + sin(surfaceUV.y * 2.7) + grain.g * 2.4);
            float pockets = cos(surfaceUV.y * 5.8 + bankDrift * 2.3 + grain.r);
            float ripples = (grain.g - grain.r) * 2.3 * (.62 + .38 * pockets);
            float pebbles = smoothstep(.22, .67, grain.g + .08 * pockets);
            float shale = pebbles * (.57 + .25 * bankDrift) - .34;
            float leaves = smoothstep(.44,.82, sin(surfaceUV.x * 76. + grain.r * 18.) * cos(surfaceUV.y * 104.));
            diffuseColor.rgb *= mix(vec3(1.), vec3(1.24, 1.17, 1.02) * (1. + ripples * .094 * patternScale), sand * .82);
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * (1.15 + shale * .31 * patternScale), stone * .74);
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.42,1.07,.72),
              litter * (.16 + leaves * .64 * patternScale));
            float silt = sin(vFieldUv.y * 1.07 + sin(vFieldUv.x * 3.17)) *
              sin(vFieldUv.x * 4.71 + vFieldUv.y * .38);
            float tracks = abs(abs(vFieldUv.x + .037 * sin(vFieldUv.y * .78)) - .42);
            float rut = (1. - smoothstep(.09,.21,tracks)) * (.28 + .30*smoothstep(-.5,.58,silt));
            float fringe = vRegionalSurface.y + silt*.18 + (grain.g-.5)*.36 + pockets*.14;
            float bank = smoothstep(.17,.91,fringe);
            float delta = max(0., 1.-abs(vRegionalSurface.x-2.));
            float fieldRows = .5 + .5 * sin(vFieldUv.x*6.6 + sin(vFieldUv.y*.21)*1.6 + vFieldUv.y*.30);
            float seedBed = smoothstep(2.35,3.76,abs(vFieldUv.x))* (1.-smoothstep(.28,.70,length(fwidth(surfaceUV))));
            diffuseColor.rgb *= 1. + delta*seedBed*(.34*fieldRows - .19);
            float tracksCountry = max(0., 1. - abs(vRegionalSurface.x - 5.) * .82);
            float headland = smoothstep(2.44,3.76,abs(vFieldUv.x)+silt*.31);
            float furrows = sin(vFieldUv.x*13.62+vFieldUv.y*.57+sin(vFieldUv.y*.16)*1.22);
            float residue = .83 + .32*smoothstep(-.63,.64,furrows)*patternScale;
            vec3 oatSoil = mix(vec3(1.20,1.12,.86),vec3(1.35,1.27,1.07),.5+.5*silt);
            diffuseColor.rgb *= mix(vec3(1.),oatSoil*residue,headland*tracksCountry);
            float sandhills = max(0.,1.-abs(vRegionalSurface.x-7.));
            float pasture = smoothstep(-.73,.78,sin(vFieldUv.x*.38+vFieldUv.y*.112) +
              .49*sin(vFieldUv.y*.75-vFieldUv.x*.31));
            diffuseColor.rgb *= mix(vec3(1.),mix(vec3(.78,.85,.64),vec3(1.34,1.22,.89),pasture),
              sandhills*smoothstep(1.07,4.7,abs(vFieldUv.x)));
            // Interrupted margins and windrows, independent of safe lane centres.
            float forestFloor = max(litter, 1.-smoothstep(.0,1.15,abs(vRegionalSurface.x-12.)));
            float margin = smoothstep(.02,.81,fringe+grain.r*.21);
            float duff = smoothstep(.33,.77,grain.g+.23*bankDrift+.18*pockets);
            diffuseColor.rgb *= mix(vec3(1.),mix(vec3(.69,.74,.52),vec3(1.22,1.06,.74),duff),margin*forestFloor);
            // Broken compacted centre, dark wet shoulder and islands of
            // returning sod. Physical lane edges remain fixed.
            float verge = smoothstep(.08,.76,fringe+.17*bankDrift);
            float wash = smoothstep(.35,.94,grain.g+.28*bankDrift+.17*pockets);
            float north = smoothstep(10.8,14.,vRegionalSurface.x);
            vec3 sod = mix(vec3(.51,.64,.34),vec3(.46,.61,.57),north);
            float shade = smoothstep(-.82,.65, .62*sin(vFieldUv.y*.43+bankDrift*.79)+.46*pockets);
            diffuseColor.rgb *= mix(vec3(1.),sod,verge*(.75-.54*wash));
            // Leave high-frequency relief to the measured surface. A repeating
            // transverse sine used to read as a succession of speed bumps.
            diffuseColor.rgb *= .91+.11*shade+.075*wash;
            fieldPbr.b -= .23*(1.-wash)*verge;
            float frost = smoothstep(13.,14.,vRegionalSurface.x);
            diffuseColor.rgb *= mix(vec3(1.),mix(vec3(.68,.78,.87),vec3(1.08,1.11,1.1),duff),
              frost * (.35+.65*margin));
            float damp = max(rut * (.07 + tracksCountry * .98), bank * (.30 + .22 * silt));
            damp = min(.82, damp + fieldWet * .15 * smoothstep(.10,.74,silt) * smoothstep(.62,1.54,abs(vFieldUv.x)));
            diffuseColor.rgb *= mix(vec3(1.15,1.13,1.10), vec3(.56,.66,.67), damp);
            fieldPbr.b -= .34 * damp;
            if (fieldDetail > .0) {
              vec3 grains = texture2D(fieldEarth, vec2(.79 * vFieldUv.x + .34 * vFieldUv.y,
                .64 * vFieldUv.y - .31 * vFieldUv.x) * .52).rgb;
              diffuseColor.rgb *= mix(.86, 1.09, smoothstep(.13,.46,grains.g));
            }
            if (fieldFrost > .05) {
              float iceDust = smoothstep(.24,.56,grain.g * .9 + silt * .13) * fieldFrost;
              diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.52,.61,.66), iceDust * (.34-.23*frost));
            }
          }
          if (landscapeReady > .5 && !onCrossCut) {
            vec2 scanUV = surfaceUV;
            float slot = floor(vRegionalSurface.x);
            if (onWood) {
              slot = onMasonry ? 18. : onMetal ? 17. : onBark ? 15. : 16.;
              scanUV *= onBark ? vec2(1.15,.69) : onMetal ? vec2(2.2,1.) : vec2(1.,.89);
            } else {
              // Relief and residue break up the longitudinal repetition on a trail.
              float drift = sin(surfaceUV.y * .47 + 1.5 * sin(surfaceUV.x * .86));
              scanUV = vec2(surfaceUV.x * 1.07 + .13 * drift, surfaceUV.y * .91 + .09 * drift + .062 * sin(surfaceUV.x * 2.7));
            }
            vec2 dx = dFdx(scanUV), dy = dFdy(scanUV);
            float footprint = max(length(dx), length(dy));
            float amount = 1. - smoothstep(.075, .265, footprint);
            if (amount > .005) {
              vec3 scan = scannedSurface(slot,scanUV,dx,dy);
              float regionalBlend = smoothstep(0., 1., fract(vRegionalSurface.x));
              if (!onWood && regionalBlend > .004 && slot < 14.)
                scan = mix(scan,scannedSurface(slot+1.,scanUV,dx,dy),regionalBlend);
              float detailShade = dot(scan, vec3(.25,.60,.15));
              vec3 reliefTone = mix(vec3(.43), vec3(1.96), scan);
              if (!onWood) {
                // Interlock two physical footprints at breaks in the dirt.
                // Both coordinates stay fixed as the floating origin advances.
                vec2 bankUV = vec2(scanUV.y,-scanUV.x)*.39 + vec2(.32,.18);
                vec3 broad = scannedSurface(slot,bankUV,vec2(dx.y,-dx.x)*.39,vec2(dy.y,-dy.x)*.39);
                if (regionalBlend > .004 && slot < 14.)
                  broad = mix(broad,scannedSurface(slot+1.,bankUV,vec2(dx.y,-dx.x)*.39,
                    vec2(dy.y,-dy.x)*.39),regionalBlend);
                float shoulder = smoothstep(.02,.79,vRegionalSurface.y+broad.g*.57-.19);
                // Interleave gravel bars and smaller fragments. Reuse both
                // existing scan footprints and their distance fade.
                float limestone = max(0.,1.-abs(vRegionalSurface.x-4.));
                float bar = smoothstep(.32,.64,broad.g+.22*shoulder+.17*(grain.r-.4));
                float gravel = limestone * bar * (.31+.69*shoulder);
                reliefTone = mix(reliefTone,vec3(1.72,1.63,1.47)*(.56+1.04*detailShade),gravel);
                float cover = smoothstep(.36,.63,broad.g+.34*(grain.g-.5));
                float bed = smoothstep(.23,.77,detailShade+.31*(cover-.5));
                vec3 mineral = mix(vec3(.61,.53,.45),vec3(1.42,1.36,1.23),bed);
                float grass = smoothstep(.0,.88,shoulder*cover);
                float ice = smoothstep(12.6,14.,vRegionalSurface.x);
                vec3 pasture = mix(vec3(.73,.94,.53),vec3(.75,.87,.97),ice);
                // Keep alpine snow soft at a grazing angle. Mud and loose
                // gravel tolerate higher microcontrast on the shoulder.
                float rough = (.55 + .31*shoulder)*(1.-.91*ice);
                reliefTone *= mix(vec3(1.),mineral,rough) * mix(vec3(1.),pasture,grass);
                reliefTone *= 1. + (.24*cover + .13*bed - .17)*rough;
              }
              diffuseColor.rgb *= mix(vec3(1.), reliefTone * (onMetal ? 1.13 : 1.07), amount * (onWood ? .79 : .91));
              fieldPbr.b += amount * (onMetal ? -.27 : .37 * (detailShade - .51));
              if (onMetal) fieldPbr.rg = mix(vec2(.5), fieldPbr.rg,.2);
              if (!onWood) {
                float woody = max(max(1.-abs(vRegionalSurface.x - 3.), 1.-abs(vRegionalSurface.x - 11.)),
                  1.-abs(vRegionalSurface.x - 12.));
                float leafLayer = max(0.,woody)*smoothstep(.49,.79,detailShade) * (.36 + vRegionalSurface.y * .64);
                diffuseColor.rgb *= mix(vec3(1.), vec3(1.37,1.17,.78), leafLayer*amount);
                float roadside = smoothstep(.26,.98,vRegionalSurface.y);
                float bleed = smoothstep(.60,.72, detailShade) * .42 * roadside;
                diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.86,1.08,.69), bleed * amount);
              }
            }
          }
          if (onCrossCut) {
            vec2 split = surfaceUV - vec2(.46,.53);
            float rings = length(split) + .008*sin(split.x*18.) + .012*sin(split.y*13.);
            float cut = smoothstep(-.1,.64,sin(rings*130. + grain.r*1.7));
            diffuseColor.rgb *= mix(vec3(.74,.64,.52),vec3(1.34,1.17,.96),cut);
          }
          // The Ozark folded face uses metre-scaled UVs. Vary the bedding
          // interval and erode joints with the existing terrain grain.
          if (vFieldLayer > 6.5 && vFieldLayer < 7.5) {
            vec2 rock = vFieldUv;
            vec3 weather = texture2D(fieldEarth,rock*vec2(2.4,.46)).rgb;
            float erode = weather.g*.53 + grain.r*.48;
            float level = rock.y*2.16 + sin(rock.y*2.1+rock.x*.24)*.38 + erode;
            float seam = abs(fract(level)-.5);
            float joint = abs(fract(rock.x*1.34+erode*.64+sin(rock.x*2.31)*.32)-.5);
            float wear = smoothstep(.14,.47,weather.r+grain.g*.24);
            float split = 1.-smoothstep(.01,.088,min(seam,joint*2.4));
            float detail = 1.-smoothstep(.15,.62,fwidth(level));
            diffuseColor.rgb *= (.54+.97*wear)*(1.-split*detail*(.48-.45*wear));
          }
          diffuseColor.rgb *= 1. - fieldWet * (onWood ? .16 : .23);
          if (fieldFrost > .03 && onWood && !onCrossCut) {
            float dust = smoothstep(.52,.98,vSnowFace) * fieldFrost;
            float scatter = .30+.28*sin(vFieldUv.x*28. + grain.r*3.4)*sin(vFieldUv.y*23. + grain.g*9.4);
            diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.57,.66,.70),dust*scatter);
          }
        }
        ${useGulf ? `if (onGround && !onWood && coastal > .001) {
          vec2 trackUV = vFieldUv * vec2(.79, .96);
          vec2 bedUV = vec2(trackUV.x * .78 + trackUV.y * .26, trackUV.y * .87 - trackUV.x * .23);
          vec2 dx = dFdx(trackUV), dy = dFdy(trackUV);
          vec2 bx = dFdx(bedUV), by = dFdy(bedUV);
          float grain = sin(vFieldUv.y*1.31 + sin(vFieldUv.x*4. + vFieldUv.y*.73)*1.17);
          float edge = smoothstep(.02,.95,vRegionalSurface.y + grain*.20);
          float center = abs(vFieldUv.x + .051*sin(vFieldUv.y*.40));
          float rutBreak = sin(vFieldUv.y*.71 + grain*.38) * sin(vFieldUv.y*1.71 + vFieldUv.x*.7);
          float wheel = (1. - smoothstep(.085,.26,abs(center-.58+rutBreak*.08))) * (.22 + .37*smoothstep(-.55,.67,rutBreak));
          float moisture = max(wheel*.32, smoothstep(.15,.92,edge)*.74);
          vec3 legacy = diffuseColor.rgb;
          vec3 grit = gulfScan(0.,0.,bedUV,bx,by);
          vec3 clay = gulfScan(1.,0.,trackUV,dx,dy);
          vec3 sand = gulfScan(2.,0.,bedUV,bx,by);
          vec3 settled = mix(grit * vec3(1.22,1.10,.94),clay * vec3(.93,.91,.85),moisture);
          settled = mix(settled,sand * vec3(1.04,.96,.81),edge*.84);
          float sod = smoothstep(.30,.98,edge + sand.g*.38 - .15);
          settled *= mix(vec3(1.),vec3(.60,.72,.49),sod*.77);
          settled *= (1. - .16*fieldWet) * (1. - .13*wheel);
          diffuseColor.rgb = mix(diffuseColor.rgb,settled * clamp(.69 + dot(legacy, vec3(.22,.60,.18)) * 2.4, .79, 1.12), coastal);
          if (fieldDetail > .0) {
            vec3 pbr = gulfScan(0.,1.,bedUV,bx,by);
            if (fieldDetail > 1.) pbr = mix(pbr,gulfScan(1.,1.,trackUV,dx,dy),moisture);
            pbr = mix(pbr,gulfScan(2.,1.,bedUV,bx,by),edge*.84);
            pbr.b -= .18 * moisture;
            fieldPbr.rgb = mix(fieldPbr.rgb, pbr, .70 * coastal);
          }
        }` : ''}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        ${rainTracks}
        if (onGround) {
          roughnessFactor = mix(clamp(fieldPbr.b * .83 + .21 - fieldWet * .36, .28, 1.), .49, standing);
          // Low skips the normal map. The wet Ozark gravel banks then
          // reflect the sun as a single flat mirror at grazing angles.
          if (!onWood && fieldDetail < .5) {
            float gravel = max(0., 1. - abs(vRegionalSurface.x - 4.));
            float bank = smoothstep(.78, 1.5, abs(vFieldUv.x));
            float wetBank = gravel * smoothstep(.06,.32,fieldWet) * bank;
            roughnessFactor = max(roughnessFactor, wetBank * .79);
          }
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (onGround && fieldDetail > .0) {
          vec3 dp1 = dFdx(-vViewPosition), dp2 = dFdy(-vViewPosition);
          vec2 d1 = dFdx(vFieldUv), d2 = dFdy(vFieldUv);
          vec3 p2 = cross(dp2, normal), p1 = cross(normal, dp1);
          vec3 t = p2 * d1.x + p1 * d2.x;
          vec3 b = p2 * d1.y + p1 * d2.y;
          float gain = inversesqrt(max(1.e-8, max(dot(t,t), dot(b,b))));
          vec2 xy = (fieldPbr.rg * 2. - 1.) * (fieldDetail > 1. ? .79 : .50);
          normal = normalize(normal + (t * xy.x + b * xy.y) * gain);
        }`)
    receiveSunlight(shader)
  }

  // Keep the expensive coastal variant on the ground tiles that use it.
  // Props, timber and later territories retain the regular field program.
  const gulfTerrain = fieldMaterial.clone()
  gulfTerrain.customProgramCacheKey = () => 'field-gulf-ground'
  gulfTerrain.onBeforeCompile = shader => applyFieldShader(shader, true)
  fieldMaterial.onBeforeCompile = shader => applyFieldShader(shader, false)
  return { material: fieldMaterial, gulfTerrain, uniforms }
}

export const fieldMaterials = createFieldMaterial()
