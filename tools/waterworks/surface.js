import * as T from 'three'
import { flowField, spectrum, patch } from './fields.js'

export function defaultReflection(h){
  if(h.high) return 'planar'
  if(h.mobile || h.swamp || h.marsh) return 'probe'
  return 'banks'
}

// The consumer owns the lighting vectors and can update them without recompiling.
// Shadow coordinates are orthographic and linear RGB is used up to display.
export function surface(h, lighting, {bed,mirror,probe,trunks,shoals,contacts}) {
  const {sun,lightTint,haze,shadowTex,lightVP,time,dog}=lighting
  const uniforms={sun,lightTint,haze,shadowTex,lightVP,time,dog}
  const flow=flowField(h,shoals), normal=spectrum(h.mobile?128:256)
  const roots=trunks.sort((a,b)=>Math.abs(a.x-7)-Math.abs(b.x-7)).slice(0,h.mobile?9:20)
  const {left,north,width,length}=patch
  const values={velocity:flow,waves:normal,bedTex:bed.texture,
    origin:new T.Vector2(left,length-north),invSize:new T.Vector2(1/width,-1/length),
    extinction:new T.Vector3(...h.extinction),scatter:new T.Color(h.color),
    breeze:h.wind,current:h.current,air:h.air,roots,contacts,
    mirrorTex:mirror?.texture,mirrorVP:new T.Matrix4(),environment:probe?.texture}
  for(const [key,value] of Object.entries(values)) uniforms[key]={value}
  const defines={ROOTS:probe?roots.length:0}
  if(mirror) defines.PLANAR=1
  if(h.high) defines.FINE=1
  if(h.mobile) defines.COMPACT=1
  if(h.name==='ozark') defines.RIVER=1
  if(h.swamp) defines.SWAMP=1
  return new T.ShaderMaterial({defines,uniforms,vertexShader,fragmentShader})
}

const vertexShader=/* glsl */`
varying vec3 world;
void main(){
  world=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`

const fragmentShader=/* glsl */`
varying vec3 world;
uniform float time,breeze,current,air;
uniform vec3 sun,lightTint,haze,extinction,scatter,dog;
uniform vec2 origin,invSize;
uniform vec4 contacts[8];
uniform mat4 lightVP,mirrorVP;
uniform sampler2D shadowTex,bedTex,velocity,waves;
#ifdef PLANAR
uniform sampler2D mirrorTex;
#else
uniform samplerCube environment;
#endif
#if ROOTS > 0
uniform vec4 roots[ROOTS];
#endif

vec4 waveBand(vec2 p){
  vec2 uv=vec2(.066*p.x,.168*p.y);
  vec4 band=texture2D(waves,uv+time*vec2(.006,-.023))-.5;
  vec2 crossUV=mat2(.81,.58,-.58,.81)*uv;
  vec4 chop=texture2D(waves,crossUV*2.37+time*vec2(.033,.014))-.5;
  band+=chop*.57;
  #ifdef FINE
    band+=.32*(texture2D(waves,uv.yx*4.79-time*.025)-.5);
  #endif
  return band;
}

vec3 reflectedLight(vec3 ray,vec2 slope,float distanceToEye){
  #ifdef PLANAR
    vec4 r=mirrorVP*vec4(world,1.);
    vec2 uv=r.xy/r.w*.5+.5;
    vec2 edge=min(uv,1.-uv);
    vec2 jitter=slope*vec2(.19,.52)*smoothstep(.0,.05,min(edge.x,edge.y));
    vec3 c=texture2D(mirrorTex,uv+jitter).rgb;
    #ifdef FINE
      vec2 d=vec2(.00075,.0015)*min(2.,distanceToEye*.12);
      c=.56*c+.22*(texture2D(mirrorTex,uv+jitter+d).rgb+texture2D(mirrorTex,uv+jitter-d).rgb);
    #endif
    return c;
  #else
    vec3 c=textureCube(environment,vec3(ray.x,max(.012,ray.y),ray.z)).rgb;
    #if ROOTS > 0
      // Locally project flared cypress trunks into the distant canopy probe.
      vec2 axis=normalize(ray.xz+vec2(.00001,0.));
      float shade=0.;
      for(int i=0;i<ROOTS;i++){
        vec2 offset=roots[i].xy-world.xz;
        float run=dot(offset,axis);
        float height=ray.y*run/max(.01,length(ray.xz));
        float width=roots[i].z*(.73+1.38*exp(-max(height,0.)*1.33));
        float lateral=abs(dot(offset,vec2(axis.y,-axis.x)));
        float silhouette=1.-smoothstep(width*.67,width+.12+abs(run)*.019,lateral);
        shade=max(shade,silhouette*step(.0,run)*(1.-smoothstep(7.,22.,run))
          *(1.-smoothstep(roots[i].w*.45,roots[i].w,height)));
      }
      c=mix(c,vec3(.032,.028,.019),.88*shade);
    #endif
    return c;
  #endif
}

// Square-root encoding gives centimetre precision in the shallows.
float depthAt(vec2 uv){float d=texture2D(bedTex,uv).a; return d*d*8.;}
void main(){
  vec2 point=world.xz;
  vec2 uv=(point-origin)*invSize;
  vec2 edge=min(uv,1.-uv);
  float inPatch=smoothstep(0.,.046,min(edge.x,edge.y));
  float depth=mix(6.,max(0.,depthAt(uv)),inPatch);
  vec3 eye=cameraPosition-world;
  float dist=length(eye);
  eye/=dist;
  float detail=1.-smoothstep(9.,47.,dist);
  vec4 field=texture2D(velocity,uv);
  vec2 flow=(field.rg*2.-1.)*current;
  float wake=field.a*inPatch;
  // Cross-fade two short, overlapping advections before stretching is visible.
  float phase=fract(time*.47);
  vec4 w=waveBand(point-flow*(phase-.5)/.47);
  #ifdef COMPACT
    w=waveBand(point-vec2(0.,current*.53)*time);
  #else
    w=mix(w,waveBand(point-flow*(fract(phase+.5)-.5)/.47),abs(phase*2.-1.));
  #endif
  float swell=sin(dot(point,vec2(.84,1.81))+w.b*.72-time*1.74);
  vec2 slope=(w.rg*vec2(.127,.208)+vec2(.009,.018)*swell)
    *breeze*(.34+.66*detail)*(1.+wake*1.5);
  float spray=0.;
  if(distance(point,dog.xz)<11.){
    for(int i=0;i<8;i++){
      vec4 tap=contacts[i];
      vec2 delta=point-tap.xy;
      float radius=length(delta);
      float band=radius-.06-tap.z*1.27;
      float ring=tap.w*exp(-band*band*57.);
      slope+=delta/max(radius,.001)*ring*sin(band*56.)*.17;
      spray+=ring*max(0.,cos(band*59.))*.27;
    }
  }
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  vec3 ray=reflect(-eye,n);
  float mu=clamp(dot(eye,n),0.,1.);
  float fresnel=.021+.91*pow(1.-mu,5.);
  vec3 reflected=reflectedLight(ray,slope,dist);
  // Trace into the bed atlas with Snell's law. Reject offsets into land.
  vec3 through=refract(-eye,n,.7519);
  vec2 path=through.xz/max(.45,-through.y);
  vec2 hit=uv+invSize*path*min(depth,4.);
  #ifndef COMPACT
    hit=uv+invSize*path*clamp(.42*depth+.58*depthAt(hit),0.,4.);
  #endif
  float valid=smoothstep(.0,.08,depthAt(hit))*inPatch;
  hit=mix(uv,hit,valid);
  vec3 bed=texture2D(bedTex,hit).rgb;
  float pathLength=mix(depth,max(.0,depthAt(hit)),valid)/max(.45,-through.y);
  float silt=.68+.56*field.b+.43*wake;
  vec3 transmission=exp(-extinction*pathLength*silt)*inPatch;
  vec3 q=(lightVP*vec4(world,1.)).xyz*.5+.5;
  float lit=step(q.z-.00054,texture2D(shadowTex,q.xy).r);
  if(max(abs(q.x-.5),abs(q.y-.5))>.49) lit=1.;
  vec3 volume=scatter*(.45+.64*lit)*(.72+.48*field.b);
  #ifdef RIVER
    float caustic=pow(max(0.,1.-abs(w.b-.06)*6.),3.);
    bed*=1.+caustic*lit*.38*detail;
  #endif
  vec2 shadow=(world.xz-dog.xz)*vec2(1.85,.84);
  vec3 below=mix(volume,bed,transmission)*(1.-.84*exp(-dot(shadow,shadow)));
  #ifdef SWAMP
    reflected*=vec3(.76,.77,.71);
  #endif
  vec3 color=mix(below,reflected,min(.84,fresnel+.071*detail));
  #ifdef SWAMP
    color=mix(color,reflected,.17);
  #endif
  float sunCos=max(.0,dot(ray,sun));
  float gleam=pow(sunCos,mix(180.,930.,detail))*2.7+pow(sunCos,63.)*.083;
  color+=lightTint*lit*gleam*(.28+.72*detail);
  float lace=smoothstep(.025,.12,depth)*(1.-smoothstep(.12,.24,depth));
  float bubbles=smoothstep(.16,.44,w.b+w.a*.51);
  float foam=(lace*(.09+current*.36)+wake*min(1.,current*1.86))*bubbles*detail+spray;
  color=mix(color,vec3(.78,.82,.77)*(.41+.52*lit),clamp(foam,0.,.85));
  color=mix(color,haze,1.-exp(-dist*air*.39));
  color=max(color-.006,vec3(0.));
  gl_FragColor=vec4((color*(2.51*color+.03))/(color*(2.43*color+.59)+.14),1.);
  #include <colorspace_fragment>
}`
