// Offline authoring in metres. +Z faces the approaching dog. The bark,
// end grain, board, metal and stone layers are the existing field scans.
import * as T from 'three'
import { writeFileSync } from 'node:fs'
import { forms } from '../../src/obstacle-forms.js'
import { seededRandom } from '../../src/trail.js'
import { lowTimber } from '../../src/low-timber.js'
import { fallenTimberModel, fallenTimbers } from '../../src/fallen-timber.js'
import { timberProfile } from '../../src/trail-timber.js'

const positions=[], normals=[], uvs=[], colors=[], layers=[], indices=[], counts=[]
const color=new T.Color(), rotation=new T.Euler(), vertex=new T.Vector3(), normal=new T.Vector3()
const tau=2*Math.PI
let random, style
const jitter = span => (random()-.5)*span
const pick = choices => choices[Math.floor(random()*choices.length)]
const bark=0x71503b, cut=0xdba362, clay=0x806046, snow=0xe2eced, iron=0x514037
const sage=[0x889151,0x526930,0xb8af54,0x6f793e]
const straw=[0xae793e,0xffcc69,0xc28d37,0xe8b24f]
const needles=[0x244332,0x3b654c,0x386055,0x5b7859]

function append(g,tint,layer=0) {
  const p=g.attributes.position, n=g.attributes.normal, uv=g.attributes.uv
  const first=positions.length/3
  const phase=random()*.91
  for (let i=0;i<p.count;i++) {
    vertex.fromBufferAttribute(p,i)
    normal.fromBufferAttribute(n,i)
    if (tint===undefined) color.fromBufferAttribute(g.attributes.color,i)
    else color.setHex(tint)
    // Ground occlusion, varied grain and weathered upward faces.
    const light=.66+.34*Math.min(1,Math.max(0,vertex.y)*3.5)+normal.y*.095+jitter(.126)
    color.multiplyScalar(light)
    const finish=g.attributes.fieldLayer?.getX(i)??layer
    positions.push(vertex.x,Math.max(-.028,vertex.y),vertex.z)
    normals.push(...normal.toArray().map(v=>Math.round(v*127)))
    colors.push(...color.toArray().map(v=>Math.min(255,Math.round(v*255))))
    uvs.push(Math.round(2048*(uv.getX(i)+(finish===3?0:phase))),Math.round(2048*uv.getY(i)))
    layers.push(finish)
  }
  for (const i of g.index.array) indices.push(first+i)
}

// Irregular bevelled cross sections. Individual split ends, coarse
// growth ridges, pinched necks and a flared foot use the same rail.
function stave(path,tint,layer=4,sides=7,split=0,cap=tint) {
  const vertices=[],tex=[],faces=[], grain=Array.from({length:sides},()=>1+jitter(.19))
  const axis = new T.Vector3(), u=new T.Vector3(), v=new T.Vector3()
  const a=new T.Vector3(), b=new T.Vector3(), pt=new T.Vector3()
  const end=path.length-1, stride=sides+1
  for (let j=0;j<=end;j++) {
    a.fromArray(path[Math.max(0,j-1)])
    b.fromArray(path[Math.min(end,j+1)])
    axis.subVectors(b,a).normalize()
    if (!j) v.set(0,Math.abs(axis.y)>.85?0:1,Math.abs(axis.y)>.85?1:0)
    u.crossVectors(v,axis).normalize()
    v.crossVectors(axis,u).normalize()
    const tip=Array.from({length:sides},()=>split*random()**2)
    for(let k=0;k<=sides;k++) {
      const angle=k*tau/sides, r=path[j][3]*grain[k%sides]
      pt.fromArray(path[j]).addScaledVector(u,r*Math.cos(angle)).addScaledVector(v,r*Math.sin(angle))
      if (j===end) pt.addScaledVector(axis,tip[k%sides])
      vertices.push(...pt.toArray())
      tex.push(k/sides,j/end*1.5)
      const i=j*stride+k
      if (k&&j) faces.push(i-stride-1,i-stride,i-1,i-1,i-stride,i)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
  g.setIndex(faces)
  g.computeVertexNormals()
  append(g,tint,layer)
  for(const j of [0,end]) {
    const offset=j*stride*3
    const face=new T.BufferGeometry()
    const ring=vertices.slice(offset,offset+sides*3)
    const uv=[],tri=[]
    for(let i=0;i<sides;i++) {
      uv.push(.5+.46*Math.cos(i*tau/sides),.5+.46*Math.sin(i*tau/sides))
      if (i>=2) tri.push(...(j ? [0,i-1,i] : [0,i,i-1]))
    }
    face.setAttribute('position',new T.Float32BufferAttribute(ring,3))
    face.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    face.setIndex(tri)
    face.computeVertexNormals()
    append(face,j?cap:tint,layer===4?3:layer)
  }
}

function board(x,y,z,w,h,d,tint,angle=0,layer=2,pitch=0) {
  const g=new T.BoxGeometry(w,h,d,3,1,1)
  const pos=g.attributes.position
  const notch=jitter(.065)
  for(let i=0;i<pos.count;i++) {
    pos.setX(i,pos.getX(i)+notch*pos.getY(i))
    pos.setY(i,pos.getY(i)+.008*Math.sin(pos.getX(i)*6))
  }
  g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(rotation.set(pitch,0,angle)))
  g.translate(x,y,z)
  append(g,tint,layer)
}

// Cracked sedimentary slabs with separate foot, shoulder and crown.
function slab(x,y,z,w,h,d,tint,layer=6,tilt=0) {
  const g=new T.CylinderGeometry(1,1,1,9,3)
  const p=g.attributes.position
  const corners=Array.from({length:9},()=>1+jitter(.25))
  for(let i=0;i<p.count;i++) {
    const a=Math.round(Math.atan2(p.getX(i),p.getZ(i))*9/tau)
    const shrink=(Math.abs(p.getY(i))>.42?.78:1)*corners[(a+9)%9]
    p.setXYZ(i,p.getX(i)*w*shrink*.5,p.getY(i)*h+p.getX(i)*tilt,p.getZ(i)*d*shrink*.5)
  }
  g.computeVertexNormals()
  g.translate(x,y,z)
  append(g,tint,layer)
}

// Double-sided folded blades, leaves, reed plumes or thin hanging fronds.
function spray(x,y,z,r,h,palette,count=14,blade=.024) {
  const g=new T.BufferGeometry(), ps=[],uv=[],ix=[],shades=[]
  for(let i=0;i<count;i++) {
    const t=i*tau/count+jitter(.4), length=r*(.46+.54*random())
    const a=Math.cos(t), b=Math.sin(t), dy=h*(.36+.64*random())
    const vx=a*length, vz=b*length, w=blade*(.62+random()*.64)
    const base=i*4
    ps.push(x,y,z, x+vx*.5-b*w,y+dy*.56+.026,z+vz*.5+a*w,
      x+vx,y+dy,z+vz, x+vx*.5+b*w,y+dy*.49,z+vz*.5-a*w)
    uv.push(0,0,0,.5,.5,1,1,.5)
    ix.push(base,base+1,base+2,base,base+2,base+3,base,base+2,base+1,base,base+3,base+2)
    color.setHex(pick(palette))
    for(let n=0;n<4;n++) shades.push(...color.clone().multiplyScalar(.64+n*.16).toArray())
  }
  g.setAttribute('position',new T.Float32BufferAttribute(ps,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(shades,3))
  g.setIndex(ix)
  // A blade shades toward its open sky on both sides.
  g.setAttribute('normal',new T.Float32BufferAttribute(ps.map((_,i)=>[0,.8,.6][i%3]),3))
  append(g)
}

// Tidal wood traps rafts of broken cane. The spruce uses the same
// diagonally lodged timber hull beneath layers of snapped green sprays.
function lodged(fir) {
  append(timberProfile('drift').geometry,fir?0x644635:0xbd9664)
  for(let i=0;i<13;i++) {
    const x=i*.131-.78, z=-x*.2
    if(fir) {
      spray(x,.37+jitter(.13),z+.12,.23,.16,needles,19,.036)
      if((i+style)%3===0) slab(x,.53,z+.12,.37,.094,.27,snow,0,.025)
    } else {
      const y=.19+random()*.22
      stave([[x-.21,y,z+.16,.025],[x,y+.09,z+.27,.032],[x+.19,y+.14,z+.12,.012]],pick(straw),2,5)
      spray(x,.23,z+.18,.24,.27,straw,13,.016)
    }
  }
}

function knees() {
  append(timberProfile('root').geometry)
  for(let i=0;i<7;i++) {
    const x=(i-3)*.225+jitter(.056)
    const h=.18+(.33+random()*.16)*(1-Math.abs(x))*(.65+.35*((i+style)%2))
    const z=.045+jitter(.19)
    stave([[x,-.03,z,.184],[x,.103,z,.125],[x+jitter(.065),h*.82,z,.07],
      [x+jitter(.076),h,z,.031]],pick([bark,0x996541,0x755441]),4,8,.024,0xb39870)
    if(i%2) spray(x,.035,z+.13,.18,.23,sage)
  }
}

function shelf() {
  for(let i=0;i<4;i++) {
    const x=(i-1.5)*.46
    const h=.56-.12*Math.abs(x)+jitter(.093)
    const tilt=jitter(.063)
    for(let j=0;j<3;j++) {
      slab(x+jitter(.045),h*(j+.5)/3,jitter(.062),.72-j*.039,h*.39,.68-j*.037,
        pick([0x938272,0xc6ad84,0xa59581,0x786656]),6,tilt)
    }
    slab(x+.056,.048,.31,.31,.115,.17,clay)
    if ((i+style)%2) spray(x-.09,.022,.26,.21,.20,sage,8)
  }
}

function boardwalk() {
  for (const z of [-.19,.17]) board(0,.16,z,1.92,.31,.15,0x705442,.024)
  for (let i=0;i<8;i++) {
    const x=(i-3.5)*.236
    const rise=.34+.17*(1-Math.abs(x)) + jitter(.07)
    const pitch=(i===style+2?.63:jitter(.36))
    board(x,rise,0,.22,.12,.63+jitter(.11),pick([0x997657,0xa28d6b,0x806550]),jitter(.26),2,pitch)
    board(x,rise+.065-.19*Math.sin(pitch),.19,.037,.016,.037,iron,0,5)
    if((i+style)%3===1) spray(x,.032,.24,.19,.28,sage)
  }
}

function fence(snowy) {
  for(const sign of [-1,1]) {
    stave([[sign*.85,-.025,0,.106],[sign*.86,.82,.016,.101],[sign*.85,1.13,.016,.087]],bark,4,8,.102,cut)
    spray(sign*.85,.012,.057,.22,.28,snowy?needles:straw)
  }
  const tilt=(style-1)*.043
  for (const y of [.38,.81]) {
    board(0,y,0,1.97,.15,.128,snowy?0x93442d:0xa2805f,tilt)
    if (snowy) board(0,y+.085,0,1.95,.025,.129,snow,tilt,0)
    for (const x of [-.83,.83]) board(x,y+tilt*x,.102,.067,.073,.041,iron,0,5)
  }
  if(snowy) for(let i=-4;i<=4;i++) {
    const x=i*.17
    board(x,.585,.092,.102,.79+jitter(.11),.05,pick([0x963b25,0xab5132,0x983727]),jitter(.055))
  } else {
    board(0,.59,.083,1.69,.118,.069,0x79563b,(style===1?1:-1)*.26)
    for (const x of [-.58,.58]) board(x,.58,.115,.117,.73,.046,0xa77a55,jitter(.1))
    board(-.76,.82,.142,.26,.07,.027,iron,0,5)
  }
}

function stump(id) {
  if(id==='cairn') {
    const stones=[0x9f9a8e,0x776b62,0x61584f,0xc6b79d]
    for (let i=0;i<6;i++) {
      const w=.66-i*.064
      slab(.018*i-.055+jitter(.054),.11+.198*i,0,w,.232,w*.83,pick(stones),6,jitter(.024))
    }
    slab(.21,.05,.16,.3,.116,.235,stones[0])
    return
  }
  if(id==='snag') {
    stave([[0,-.02,0,.36],[-.03,.38,0,.267],[0,.85,0,.222],[.056,1.01,0,.20]],0x382d27,4,12,.21,cut)
    for(let i=-2;i<=2;i++) {
      const p=i*.082
      stave([[p,.42,.15,.061],[p,.86,.18,.058],[p+.06,1.03+random()*.21,.154,.014]],i%2?0xa66f40:0x4b3929,4,5,.09,cut)
    }
    for (const side of [-1,1]) stave([[0,.46,0,.16],[side*.18,.12,.11,.12],[side*.38,.01,.22,.036]],0x433627)
  } else if(id==='pile') {
    stave([[0,-.03,0,.313],[-.018,.57,0,.256],[.044,1.15,0,.22]],0x72533b,4,11,.06,cut)
    for (let i=0;i<4;i++) {
      const rope=new T.TorusGeometry(.253-i*.005,.031,5,18)
      rope.rotateX(Math.PI/2).rotateZ(.05*(style-1)).translate(.02,.73+i*.063,0)
      append(rope,i===2?0x806543:0xc3a46b,2)
    }
    stave([[.17,.78,.16,.036],[.31,.64,.23,.032],[.25,.39,.29,.029]],0xb58e54,2)
  } else {
    board(0,.56,0,.39,1.17,.397,0x806345,-.076)
    board(.031,.86,.212,.33,.2,.034,style===1?0xa3502c:0xd7ae53,-.083,5)
    for(let i=0;i<4;i++) board(0,.49+i*.061,.005,.421,.031,.42,iron,jitter(.13),5)
    slab(-.094,.086,.109,.44,.204,.35,clay)
  }
  for(const side of [-1,1]) spray(side*.21,.028,.1,.18,.28,id==='post'?straw:sage,16)
}

function wagon() {
  board(0,.64,0,1.27,.29,1.93,0x964528)
  for(const sign of [-1,1]) {
    const x=sign*.747
    const tyre=new T.TorusGeometry(.395,.125,7,18)
    tyre.rotateY(Math.PI/2).translate(x,.51,.37)
    append(tyre,0x302a23)
    const hub=new T.CylinderGeometry(.28,.28,.21,16)
    hub.rotateZ(1.57).translate(x,.51,.37)
    append(hub,0xa1452a,5)
    for(let i=0;i<14;i++) board(x,.51+.494*Math.cos(i*tau/14),.37+.494*Math.sin(i*tau/14),
      .34,.052,.101,0x29231e,sign*.082,0,i*tau/14)
  }
  for(let j=0;j<4;j++) for(const side of [-1,1]) {
    const y=.968+j*.396, x=.282*side, z=j===0?0:.32
    board(x,y,z,.554,.383,j===0?1.81:1.12,pick(straw),jitter(.05))
    for(const dx of [-.147,.147]) board(x+dx,y,.901,.022,.397,.026,0x796140,0)
    for(let k=0;k<4;k++) spray(x+jitter(.3),y-.18,.876,.135,.106,straw,10,.014)
  }
  board(0,.66,.997,1.32,.19,.085,0xab4927)
  for (const x of [-.52,.52]) board(x,.66,1.054,.129,.074,.036,0xeddcb7,0,5)
}

function overhead(id) {
  const fir=id==='fir', willow=id==='willow'
  append(lowTimber().geometry,fir?0x55453a:undefined)
  // The bottom of the slide aperture and the trunk stay unobstructed.
  for(let i=0;i<8;i++) {
    const x=-.92+i*.24
    const y=1.53+.14*x*x
    const reach=.38+random()*.37
    stave([[x,y,.04,.058],[x+.095,y+.14,.13,.042],[x+.025,y+reach,.064,.012]],bark,4,5)
    if(fir) {
      for(let j=0;j<3;j++) spray(x+.065,y+reach*(.5+.20*j),.14,.245-.044*j,-.14,needles,14,.041)
      slab(x+.063,y+reach*.8,.126,.376,.112,.318,snow,0,jitter(.055))
    } else if (willow) {
      spray(x+.062,y+reach,.11,.238,-.43,sage,27,.035)
      spray(x+.036,y+.23,.14,.183,-.127,sage,11,.027)
    } else {
      const moss=[0x859175,0x6a7156,0xa6ae8b,0x5a6449]
      spray(x+.02,y+.19,.13,.164,-.238,moss,18,.021)
      spray(x+.02,y+reach,.087,.121,-.411,moss,15,.017)
    }
  }
  for(let i=0;i<4;i++) spray(.55,2.39+i*.134,0,.407,.22,fir?needles:sage,16,.053)
}

function fan(iced) {
  const {side,lift,rake}=fallenTimbers[style]
  append(fallenTimberModel(style),iced?0x726559:undefined)
  for(let i=-5;i<=5;i++) {
    const x=i*.14*side
    const y=.36+(lift-.62)*Math.sqrt(1-(i/5.15)**2)
    const z=.51-y*rake
    stave([[-.37*side,.51,.626,.076],[x*.77,y*.72,.49,.061],[x,y,z,.025]],iced?0x65513d:bark,4,6)
    if (iced) {
      slab(x,y,z,.38,.21,.32,0xbeced5,0,jitter(.059))
      for(let j=-1;j<=1;j++) {
        const tx=x+j*.062
        stave([[tx,y,z+.09,.055],[tx,y-.14,z+.098,.042],[tx,y-.22-random()*.23,z+.115,.006]],
          j===0?0x9fbec9:snow,0,5)
      }
    } else {
      for (let j=0;j<3;j++) spray(x,y-.22*j,z+.13+j*.13,.30,.295,sage,19,.072)
    }
  }
  if (iced) for(let j=0;j<6;j++) slab((-.30+j*.19)*side,.77-.078*j,.67+j*.227,.384,.123,.513,snow,0,.037)
}

const recipes={
  wrack:()=>lodged(false), knees, shelf, planks:boardwalk, spruce:()=>lodged(true),
  gate:()=>fence(false), slats:()=>fence(true), snag:()=>stump('snag'), pile:()=>stump('pile'),
  post:()=>stump('post'), cairn:()=>stump('cairn'), hay:wagon, moss:()=>overhead('moss'),
  willow:()=>overhead('willow'), fir:()=>overhead('fir'), crown:()=>fan(false), ice:()=>fan(true),
}

for(const form of forms) for(style=0;style<form.variants;style++) {
  random=seededRandom(0x6f47ab ^ Math.imul(counts.length+1,45763))
  const start=indices.length
  recipes[form.id]()
  counts.push(indices.length-start)
}
const n=layers.length
const buffers=[new Uint32Array([0x31465252,n,indices.length,counts.length,...counts]),
  new Float32Array(positions),new Int16Array(uvs),new Int8Array(normals),new Uint8Array(colors),
  new Uint8Array(layers),new Uint8Array(n),new Uint32Array(indices)]
const binary=Buffer.concat(buffers.map(a=>Buffer.from(a.buffer)))
writeFileSync(new URL('../../src/assets/obstacle-forge.bin',import.meta.url),binary)
console.log({bytes:binary.length,entries:counts.length,vertices:n,maxTriangles:Math.max(...counts)/3})
