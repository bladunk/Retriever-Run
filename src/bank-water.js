import * as T from 'three'
import { expeditionRegions } from './expedition.js'
import { waves } from './wave-stamp.js'
import { strips, stripLength } from './bank-field.js'
import { horizonShader } from './frontier-sky.js'
import { fieldAtlasShader } from './field-atlas-shader.js'
import { pages, wrap, period, density, width } from './sunlight.js'
import { canopyUniforms } from './field-light.js'

// Only the off-trail surface receives these optics. High Water, washouts
// and fords keep their original shader and signed depth codes.
// 84 vec4s on WebGL 2 (minimum 224 fragment vectors). Indexed only
// for nearby banks. The frame shares this table across all tile draws.
const roots = new Float32Array(pages*strips*8)

export function installBank(index, packet) {
  const offset = wrap(index,pages)*strips*8
  if (packet) roots.set(packet,offset)
  else roots.fill(0,offset,offset+strips*8)
}

export function bankSurface(base) {
  return new T.ShaderMaterial({
    name:'Waterworks banks', fog:true,
    uniforms:{ ...base.uniforms, ...canopyUniforms, waves:{value:waves}, bankRoots:{value:roots} },
    vertexShader:`
      attribute float marshDepth, marshCanopy;
      attribute vec3 bankSoil;
      varying vec3 point, bed;
      varying vec4 channel;
      #include <fog_pars_vertex>
      void main() {
        point=(modelMatrix*vec4(position,1.)).xyz;
        bed=bankSoil;
        channel=vec4(uv,marshDepth,marshCanopy);
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`${horizonShader}
      ${fieldAtlasShader}
      #include <fog_pars_fragment>
      uniform sampler2D waves, canopyMap;
      uniform vec4 bankRoots[${strips*pages*2}];
      uniform vec2 worldOrigin, fieldOrigin;
      uniform vec3 waterSky, waterHorizon, waterSun, waterLight, waterTint;
      uniform vec4 waterProfile, openLight;
      uniform float waterClock, waterDetail, waterWeather, waterWind, bankRain, bankCloud, waterFrost, twilight;
      uniform float gulfEnd, alpineStart;
      uniform vec2 swampRange, platteRange;
      varying vec3 point, bed;
      varying vec4 channel;

      // Trace the short reflected ray against real stems in four adjacent
      // strips. Intersections fade before the strip leaves the search.
      vec2 woodland(vec2 p, vec3 ray, float rough) {
        vec2 dir=normalize(ray.xz+vec2(.00001,0.));
        float side=step(0.,channel.w);
        float metres=-p.y;
        float first=floor(metres/${stripLength}.);
        vec2 veil=vec2(0.);
        for (int i=0;i<4;i++) {
          float row=first+float(i);
          vec4 tree=bankRoots[int(2.*mod(row,${strips*pages}.)+side)];
          vec2 offset=vec2(tree.x-p.x,metres-row*${stripLength}.-tree.y);
          float run=dot(offset,dir);
          float high=run*ray.y/max(.13,length(ray.xz))-tree.z;
          float lateral=abs(dot(offset,vec2(dir.y,-dir.x)));
          float valid=step(.1,tree.w)*smoothstep(-.15,.22,run)*(1.-smoothstep(9.,14.,run));
          valid*=smoothstep(-.45,.16,high)*(1.-smoothstep(.76,1.,high/max(.1,tree.w)));
          float trunk=tree.w*(.024+.046*(1.-smoothstep(.0,1.6,high)));
          float r=max(.001,tree.w)*(.10+.19*smoothstep(.22,.6,high/max(.1,tree.w)));
          float feather=.09+max(run,0.)*.023+rough*.08;
          veil=max(veil,valid*vec2(1.-smoothstep(trunk*.5,trunk+feather,lateral),
            (1.-smoothstep(.44*r,r+feather,lateral))*smoothstep(.24,.56,high/max(.1,tree.w))));
        }
        return veil;
      }

      void main() {
        float depth=channel.z;
        if (depth<=0.) discard;
        vec2 p=point.xz+worldOrigin;
        vec3 eye=normalize(cameraPosition-point);
        float dist=length(cameraPosition-point);
        float nearWater=1.-smoothstep(17.,48.,dist);
        float focus=nearWater*(1.-smoothstep(.12,.52,length(fwidth(p))));
        float d=-p.y;
        float gulf=1.-smoothstep(gulfEnd-11.,gulfEnd+16.,d);
        float swamp=smoothstep(swampRange.x-18.,swampRange.x+29.,d)*(1.-smoothstep(swampRange.y-29.,swampRange.y+18.,d));
        float timber=smoothstep(${expeditionRegions[3].fadeFrom},${expeditionRegions[3].fadeTo},d)*
          (1.-smoothstep(${expeditionRegions[4].fadeFrom},${expeditionRegions[4].fadeTo},d));
        float bottomland=timber+swamp;
        float ozark=smoothstep(${expeditionRegions[4].fadeFrom},${expeditionRegions[4].fadeTo},d)*
          (1.-smoothstep(${expeditionRegions[5].fadeFrom},${expeditionRegions[5].fadeTo},d));
        float delta=smoothstep(swampRange.y-29.,swampRange.y+18.,d)*
          (1.-smoothstep(${expeditionRegions[3].fadeFrom},${expeditionRegions[3].fadeTo},d));
        float braid=smoothstep(platteRange.x-36.,platteRange.x+36.,d)*(1.-smoothstep(platteRange.y-36.,platteRange.y+36.,d));
        float alpine=smoothstep(alpineStart-35.,alpineStart+42.,d);
        float glacier=smoothstep(${expeditionRegions[14].fadeFrom},${expeditionRegions[14].fadeTo},d);
        float current=channel.y, silt=waterProfile.x;
        // Two phases conceal a flow-field reset. The low tier retains
        // directional movement without advecting a second wave layer.
        vec2 uv=p*vec2(.076,.142);
        vec2 wind=vec2(.009,-.021)*waterClock + vec2(.0,.08*waterWind);
        vec4 w=texture2D(waves,uv+wind)-.5;
        if(waterDetail>.5 && dist<48.) {
          float phase=fract(waterClock*.42);
          vec2 velocity=channel.xy*vec2(.26,.51);
          vec2 fine=uv*1.83+wind*.7;
          vec4 swells=texture2D(waves,fine-velocity*(phase-.5));
          swells=mix(swells,texture2D(waves,fine-velocity*(fract(phase+.5)-.5)),abs(2.*phase-1.));
          w+=(swells-.5)*focus*.78;
          if(waterDetail>1.5)
            w+=(texture2D(waves,uv.yx*4.31-wind*.91)-.5)*.40*focus;
        }
        float chop=(.043+.062*waterProfile.w+.04*waterWind+.025*waterWeather)*(1.-.44*swamp);
        vec2 slope=w.xy*chop*(.42+.58*nearWater);
        vec3 n=normalize(vec3(slope.x,1.,slope.y));
        vec3 ray=reflect(-eye,n);
        float mu=clamp(dot(eye,n),.0,1.);
        float grazing=pow(1.-mu,4.);
        vec2 field=fieldOrigin+vec2(point.x,-point.z);
        vec2 shadowUV=field*vec2(${density/width},${1/period})+vec2(.5,0.);
        float cover=texture2D(canopyMap,shadowUV).r*nearWater*(1.-smoothstep(29.,35.,abs(field.x)));
        float sun=openLight.x*(1.-.85*cover);
        vec3 through=refract(-eye,n,.752);
        float path=depth/max(.46,-through.y);
        // Soil sampled on the actual submerged mesh. Only the material
        // detail moves with refraction, never the shoreline or lane lip.
        vec2 bottom=p+through.xz*min(.64,path);
        vec2 grain=bottom*.77;
        vec2 dx=dFdx(grain),dy=dFdy(grain);
        vec3 gravel=mix(bed,vec3(.28,.22,.14),.19+.33*braid);
        gravel=mix(gravel,vec3(.14,.155,.145),alpine*.6);
        if(waterDetail>.5 && landscapeReady>.5 && path<1.6 && focus>.01){
          vec3 sand=scannedSurface(19.,grain,dx,dy);
          gravel*=mix(vec3(1.),.5+1.43*sand,focus*(1.-smoothstep(.85,1.6,path)));
        }
        float bar=texture2D(waves,bottom*.036).b;
        gravel*=.75+.45*bar;
        float beam=pow(max(0.,1.-abs(w.z-.04)*5.),3.);
        gravel*=.58+.54*sun+.40*beam*current*sun*focus;
        vec3 extinction=mix(vec3(2.9,1.28,.91),vec3(3.2,4.5,6.6),silt)*(.69+bar*.58);
        vec3 transmission=exp(-extinction*path);
        vec3 basin=mix(waterTint,vec3(.014,.105,.114),alpine*.67);
        basin=mix(basin,mix(vec3(.007,.311,.347),waterTint,.33)*(.69+.58*bar),glacier);
        basin=mix(basin,vec3(.047,.044,.023),swamp*.80);
        basin=mix(basin,vec3(.080,.101,.069),gulf*.63);
        vec3 below=mix(basin*(.55+sun*.55),gravel,transmission);
        vec3 sky=mix(waterHorizon,waterSky,smoothstep(.01,.57,ray.y));
        vec3 mirror=sky*(.45+.31*waterProfile.z);
        if(waterDetail>.5 || alpine+gulf>.01)
          mirror=mix(mirror,distantLight(ray,mirror,bankCloud),(.68+.3*alpine)*(1.-twilight));
        // Broken dark band of reflected spruce at the base of the
        // glacial wall. Keep the photographic snowline above it.
        float timberline=1.-smoothstep(.033,.104,ray.y+.027*w.x+.018*bar);
        mirror=mix(mirror,vec3(.016,.082,.09),glacier*timberline*.72);
        float trees=min(1.,abs(channel.w));
        vec2 veil=vec2(0.);
        if(waterDetail>.5 && dist<36.)
          veil=woodland(p,ray,abs(w.z))*(1.-smoothstep(18.,36.,dist));
        vec3 branch=vec3(.027,.034,.018)*(.75+.58*sun);
        mirror=mix(mirror,branch,clamp(.31*trees+.84*veil.y+.91*veil.x,0.,.96));
        // Horizon art is an open sky. Under a forest the reflected ray
        // mostly sees wooded banks. Leave long, broken pools of skylight.
        if (bottomland>.001) {
          float aperture=smoothstep(.35,.92,bar+.19*ray.y-.34*cover-.29*trees);
          float canopy=clamp(.92-.49*aperture+.11*cover+.16*veil.x,0.,.985);
          vec3 pool=mix(vec3(.043,.058,.032),vec3(.011,.026,.018),swamp);
          float breakUp=smoothstep(.38,.57,bar+.19*w.y);
          vec3 bankLight=pool*(.62+.67*breakUp)*(1.-.72*veil.x);
          mirror=mix(mirror,bankLight,bottomland*canopy);
          below=mix(below,below*vec3(.44,.61,.49),bottomland);
          sun*=1.-bottomland*(.63+.32*cover);
        }
        if (ozark>.001) {
          // Low rays pick up bank colour and streaks of reflected stone.
          // Shared wave normals bend this approximation under real stems.
          float seam=smoothstep(.36,.59,bar+.46*w.x+.24*ray.y+.24*w.z);
          vec3 bank=mix(vec3(.023,.051,.035),vec3(.20,.19,.14),seam);
          mirror=mix(mirror,bank*(.69+.36*sun),ozark*(.84-.36*veil.x));
          vec3 pool=vec3(.018,.094,.088)*(.67+.46*sun+.23*w.z);
          vec3 shallows=gravel*vec3(1.31,1.28,1.13);
          below=mix(below,mix(pool,shallows,exp(-path*vec3(4.8,2.7,2.1))),ozark);
        }
        // A turbid backwater still carries a glancing strip of open sky.
        vec3 siltLight=vec3(.165,.116,.058)*(.58+.62*sun);
        mirror=mix(mirror,siltLight,delta*(.70-.34*grazing));
        below=mix(below,siltLight,delta*(1.-exp(-2.6*path))*.78);
        float strand=smoothstep(.014,.10+.05*bar,depth);
        float amount=(.065+.78*grazing+.12*waterProfile.z+.14*swamp)*strand*(1.-.28*ozark);
        vec3 color=mix(below,mirror,min(.86,amount*(1.-.18*glacier)));
        float glint=clamp(dot(ray,waterSun),0.,1.);
        color+=waterLight*sun*strand*(pow(glint,65.)*(.08+.27*gulf)+pow(glint,390.)*(.14+.79*focus+gulf*.71));
        // Fine broken riffles across the shallow, fast part of the pool.
        float riffle=(ozark+alpine-.81*glacier)*focus*current*(1.-smoothstep(.16,.52,depth));
        color+=waterLight*riffle*smoothstep(.15,.36,w.y-w.z*.59)*.36;
        float lace=smoothstep(.025,.11,depth)*(1.-smoothstep(.11,.25,depth));
        color+=waterLight*lace*focus*current*smoothstep(.12,.41,w.z+w.y*.27)*(.34+ozark*.86);
        color*=mix(.72,1.,strand);
      if (waterDetail > .5 && bankRain > .01) {
        vec2 grid = p * 1.8;
        vec2 cell = floor(grid);
        float seed = fract(dot(cell, vec2(.754877,.56984)));
        vec2 center = .28 + .44 * vec2(seed, fract(seed * 3.73));
        float age = fract(waterClock * 1.81 + seed);
        float ring = 1. - smoothstep(.013, .041, abs(length(fract(grid) - center) - (.025 + age * .20)));
        float rainFocus = focus;
        color += ring * rainFocus * (1. - age) * bankRain * vec3(.038,.048,.047);
      }
        if (waterFrost>.01) {
          float frozen=(1.-smoothstep(.42,.65,depth+.15*(bar-.5)+.13*sin(p.y*.37+p.x*.22)))*waterFrost*(1.-.86*glacier);
          color=mix(color,mix(vec3(.27,.39,.44),vec3(.53,.62,.68),bar),frozen);
        }
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  })
}
