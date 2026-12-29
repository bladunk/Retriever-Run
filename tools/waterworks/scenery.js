// Isolated adaptation of tools/horizon/light.js at 9019171. No production shader hooks.
import * as T from 'three'

const vertexShader = /*glsl*/`
varying vec3 p,n,tint;
varying vec2 st;
uniform float time;
void main(){
  st=uv;
  tint=vec3(1.);
  #ifdef USE_COLOR
    tint=color;
  #endif
  mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
    m*=instanceMatrix;
    tint*=instanceColor;
  #endif
  p=(m*vec4(position,1.)).xyz;
  n=normalize(mat3(m)*(normal/vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz))));
  #ifdef REED
    p.x+=.083*sin(time*2.1+p.z*1.2+p.x*.7)*max(0.,position.y);
  #endif
  #ifdef LEAF
    p.x+=.068*sin(time*2.+p.z*.93+p.x*.47)*(1.-fract(st.y*2.));
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`

const fragmentShader = /*glsl*/`
varying vec3 p,n,tint;
varying vec2 st;
uniform vec3 sun,sky,lightTint,haze,dog;
uniform float time,water,air,texel;
uniform sampler2D shadowTex,sprays,grain,soil,soilN,sand,sandN,rock,rockN,bark,barkN;
uniform mat4 lightVP;
uniform bool reflected,bedPass;
float noise2d(vec2 x){ return texture2D(grain,x/256.).r; }
float cloud(vec2 uv) {
  return noise2d(uv)*.51+noise2d(uv*2.07)*.26+noise2d(uv*4.17)*.14+noise2d(uv*9.9)*.09;
}
vec3 skyColor(vec3 dir){
  float glow=max(dot(sun,dir),0.);
  float y=max(dir.y,0.);
  vec3 c=mix(haze*1.08,sky,smoothstep(.0,.48,y));
  vec2 at=dir.xz/(y+.044)*1.8;
  float k=cloud(at+time*.024);
  c=mix(c,mix(haze*.88,lightTint*1.83,smoothstep(.5,.76,k)),smoothstep(.49,.66,k)*smoothstep(.01,.17,y));
  #ifdef MARSH
    c*=mix(.75,1.,smoothstep(0.,.4,y));
    float strip=.008+.027*cloud(dir.xz*28.);
    c=mix(vec3(.083,.067,.047),c,smoothstep(strip-.008,strip+.003,dir.y));
  #endif
  return c+lightTint*(pow(glow,12.)*.46+pow(glow,160.)*.73+smoothstep(.99980,.99988,glow)*7.);
}
float shadow(vec3 q) {
  if(max(abs(q.x-.5),abs(q.y-.5))>.496) return 1.;
  return step(q.z-.00024,texture2D(shadowTex,q.xy).x);
}
float visibility(vec3 q) {
  vec2 d=vec2(texel*.75,0.);
  return .25*(shadow(q+d.xyy)+shadow(q-d.xyy)+shadow(q+d.yxy)+shadow(q-d.yxy));
}
vec3 shade(vec3 dir){
  float dist=length(cameraPosition-p);
  float facing=max(dot(sun,dir),0.);
  #ifdef SKY
    return skyColor(dir);
  #endif
  if(reflected && p.y<water) discard;
  vec3 N=normalize(n);
  vec3 albedo=tint;
  float gloss=.04;
  float rough=.78;
  float ao=1.;
  float fill=.0;
  #ifdef LEAF
    vec4 leaf=texture2D(sprays,st);
    if(leaf.a<.32) discard;
    albedo*=leaf.rgb*1.64;
    fill=.46+pow(facing,4.)*.78;
    ao=.78;
  #endif
  #ifdef GROUND
    vec2 uv=p.xz;
    float grainy=cloud(uv*.78);
    float d=abs(st.x);
    vec4 dirt=texture2D(sand,uv/2.48);
    vec4 duff=texture2D(soil,uv/3.15);
    float mask=smoothstep(1.78,3.85,d+2.5*(grainy-.5)+1.4*(duff.a-dirt.a));
    vec4 mat=mix(texture2D(sandN,uv/2.48),texture2D(soilN,uv/3.15),mask);
    albedo=mix(dirt.rgb*vec3(1.27,1.23,1.21),duff.rgb,mask);
    float edge=smoothstep(2.5,4.9,d+grainy*1.7);
    albedo*=mix(vec3(1.),vec3(.58,.92,.32),edge);
    float loam=1.-smoothstep(water-.06,water+.27,p.y+.14*(grainy-.5));
    albedo=mix(albedo,dirt.rgb*vec3(1.22,1.19,1.08),loam*.88);
    float wet=1.-smoothstep(water,water+.29,p.y+grainy*.23-.09);
    float rut=1.-smoothstep(.04,.35,abs(d-1.22+(grainy-.5)*.81));
    albedo*=(.45+grainy)*(1.-.43*wet-.23*rut);
    #if defined(OZARK) || defined(ROCKIES)
      vec3 scree=texture2D(rock,uv/.41).rgb;
      albedo=mix(albedo,vec3(.81,.86,.88)*(scree*.92+dirt.rgb*.36),loam);
    #endif
    gloss+=wet*.22;
    N=normalize(N+vec3(mat.r-.5,0.,.5-mat.g)*1.87);
    rough=mix(mat.a,.16,wet);
    ao=mat.b;
    vec2 delta=p.xz-dog.xz;
    ao*=1.-.77*exp(-dot(delta*vec2(2.,.89),delta*vec2(2.,.89)));
    vec2 drop=delta+sun.xz*.68/sun.y;
    ao*=1.-.54*exp(-dot(drop*vec2(2.,.83),drop*vec2(2.,.83)));
  #endif
  #if defined(STONE) || defined(RIDGE) || defined(BLUFF)
    vec2 uv=vec2(p.x+p.z*.62,p.y+p.z*.45)/2.7;
    #ifdef BLUFF
      uv=vec2(p.z,p.y)/3.6;
      albedo=vec3(.84,.84,.76)*(.64+.46*noise2d(vec2(p.y*1.55,p.z*.07)));
    #endif
    #ifdef RIDGE
      uv*=.29;
      albedo=vec3(.34,.41,.53);
    #endif
    #ifdef STONE
      uv=vec2(p.x-p.y*.32,p.z+p.y*.82)/1.3;
    #endif
    vec4 mat=texture2D(rockN,uv);
    albedo*=texture2D(rock,uv).rgb*3.48;
    #ifdef STONE
      albedo*=vec3(.51,.55,.62);
    #endif
    albedo*=.75+.5*noise2d(p.xy*.9);
    N=normalize(N+vec3(mat.rg-.5,0.)*1.6);
    ao=mat.b;
    rough=mat.a;
    #ifdef RIDGE
      #ifdef ROCKIES
        float snow=smoothstep(.42,.67,N.y+(p.y-32.)*.019+mat.r*.21);
        albedo=mix(albedo,vec3(1.15,1.26,1.34),snow*smoothstep(9.,34.,p.y));
      #else
        albedo*=vec3(.48,.78,.22);
      #endif
    #endif
  #endif
  #ifdef WOOD
    vec4 mat=texture2D(barkN,st);
    albedo*=texture2D(bark,st).rgb;
    N=normalize(N+vec3(mat.rg-.5,0.)*1.67);
    ao=mat.b;
  #endif
  vec3 uvw=(lightVP*vec4(p+N*.069,1.)).xyz*.5+.5;
  float lit=visibility(uvw);
  vec3 H=normalize(sun-dir);
  float spec=pow(max(0.,dot(N,H)),mix(118.,5.,rough))*gloss*(1.-rough)*4.;
  float nl=max(0.,dot(N,sun));
  vec3 litColor=albedo*(vec3(.29,.36,.48)*(.6+.35*N.y)*ao+lit*lightTint*(nl+fill)*2.18)+spec*lit*lightTint;
  #if defined(REED)
    litColor=albedo*(vec3(.24,.27,.34)+lit*lightTint*(.58+abs(N.z)*.46+pow(facing,4.)*.84));
  #endif
  #if defined(STONE) || defined(WOOD)
    float damp=1.-smoothstep(water-.04,water+.26,p.y+.12*noise2d(p.xz*6.));
    litColor*=1.-damp*.46;
    litColor+=damp*lit*lightTint*.79*pow(max(dot(N,H),0.),84.);
  #endif
  if(bedPass) return litColor;
  float fog=1.-exp(-air*dist*exp(-max(0.,p.y)*.013));
  #ifdef CYPRESS
    // Leave contrast on the nearest trunks. Push extinction into the distance.
    fog*=mix(.24,.88,smoothstep(4.,64.,dist));
  #endif
  #ifdef PAD
    float rr=length(st-.5);
    float vein=pow(.5+.5*cos(atan(st.y-.5,st.x-.5)*21.+rr*3.),14.);
    litColor=tint*(.25+.52*lit)*(.65+rr*1.3+vein*.24)+.009;
  #endif
  vec3 mist=haze*(.91+.36*pow(facing,5.));
  #ifdef MARSH
    fog*=.7;
  #endif
  return mix(litColor,mist,fog)+lightTint*pow(facing,78.)*.14;
}
void main(){
  vec3 c=shade(normalize(p-cameraPosition));
  if(!reflected && !bedPass){
    c=max(vec3(0.),c-.013);
    c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
  }
  gl_FragColor=vec4(c,bedPass?sqrt(clamp((water-p.y)*.125,0.,1.)):1.);
  #include <colorspace_fragment>
}`

export async function materials(h,depth){
  const loader=new T.TextureLoader()
  const assets={soil:'forest_ground_04',sand:'gravelly_sand',rock:'rock_face_03',bark:'bark_willow_02'}
  const uniforms={}
  async function load(key,name,color=false){
    const tex=await loader.loadAsync((h.tier==='mobile'?'../horizon/compact/':'../horizon/maps/')+name+'.webp')
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    if(key==='sprays') tex.flipY=false
    if(color) tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=h.high?4:1
    uniforms[key]={value:tex}
  }
  await Promise.all([load('sprays','sprays',true),...Object.entries(assets).flatMap(([key,name])=>
    [load(key,name,true),load(key+'N',name+'-surface')])])
  const values=new Uint8Array(65536)
  let state=7
  for(let i=0;i<values.length;i++) values[i]=(state=(Math.imul(state,1664525)+1013904223)>>>0)>>>24
  const grain=new T.DataTexture(values,256,256,T.RedFormat)
  grain.magFilter=grain.minFilter=T.LinearFilter
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.needsUpdate=true
  const sun=new T.Vector3(...h.light).normalize()
  for(const [key,value] of Object.entries({sun,grain,sky:new T.Color(h.zenith),lightTint:new T.Color(h.sun),
    haze:new T.Color(h.mist),air:h.air,water:h.water,time:0,shadowTex:depth.depthTexture,texel:1/h.shadow,
    lightVP:new T.Matrix4(),dog:new T.Vector3(),reflected:false,bedPass:false}))
    uniforms[key]={value}
  function make(kind,vertexColors){
    const defines={[kind]:1,[h.name.toUpperCase()]:1,[h.tier.toUpperCase()]:1}
    return new T.ShaderMaterial({uniforms,defines,vertexShader,fragmentShader,vertexColors,side:T.DoubleSide})
  }
  return {make,uniforms,sun}
}
