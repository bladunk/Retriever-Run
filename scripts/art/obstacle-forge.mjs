// Offline authoring in metres. +Z faces the approaching dog. The bark,
// end grain, board, metal and stone layers are the existing field scans.
import * as T from 'three'
import { writeFileSync } from 'node:fs'
import { forms } from '../../src/obstacle-forms.js'
import { seededRandom } from '../../src/trail.js'
import { lowTimber } from '../../src/low-timber.js'
import { fallenTimberModel, fallenTimbers } from '../../src/fallen-timber.js'
import { timberProfile } from '../../src/trail-timber.js'

const banks=process.argv.includes('--banks')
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
    positions.push(banks?Math.max(-.38,vertex.x):vertex.x,banks?vertex.y:Math.max(-.028,vertex.y),vertex.z)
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
    const shrink=(Math.abs(p.getY(i))>.42?.83:1)*corners[(a+9)%9]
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
  // The base log hangs 10 cm above the local trail plane. Extend only
  // the underside into the soil, preserving the silhouette at jump height.
  const lodgedWood=timberProfile('drift').geometry.clone()
  const p=lodgedWood.attributes.position
  for(let i=0;i<p.count;i++) {
    const y=p.getY(i)
    if(y<.23)p.setY(i,y-(.23-y)*.92)
  }
  lodgedWood.computeVertexNormals()
  append(lodgedWood,fir?0x644635:0xbd9664)
  for(let i=0;i<13;i++) {
    const x=i*.131-.78, z=-x*.2
    if(fir) {
      spray(x,.37+jitter(.13),z+.12,.23,.16,needles,19,.036)
      if((i+style)%4===0) slab(x,.472,z+.12,.43+jitter(.31),.082,.247,snow,0,jitter(.088))
      if(i%2===1) spray(x,.38,z+.04,.32,.22,needles,21,.063)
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
  // Fracture lines across neighbouring ledges share the same dip.
  const dip=[.071,-.056,.029][style]
  const stone=[0x938272,0xc6ad84,0xa59581,0x786656]
  slab(0,.14,0,1.98,.316,.72,stone[3],6,dip)
  for (const [x,w] of [[-.59,.765],[.23,1.16],[.78,.393]]) {
    const h=.462+dip*x+jitter(.083)
    slab(x,h*.49,0,w,h,.635,pick(stone),6,dip)
    slab(x-.042,h-.024,.031,w*1.08,.118,.68,pick(stone),6,dip)
  }
  for(let i=0;i<13;i++) {
    const x=jitter(1.82), h=.057+random()**2*.16
    slab(x,h*.42,.28+jitter(.115),h*1.76,h,h*1.34,pick(stone),6,jitter(.077))
    if(i%4===0) spray(x,.027,.335,.18,.224,sage,8)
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
    const broken=style===2&&i>0&&i<3
    board(x,.585-(broken?.075:0),.092,.102,(broken?.58:.79)+jitter(.11),.05,
      pick([0x963b25,0xab5132,0x983727]),jitter(.055)+(style===1?.092:0))
  } else {
    board(0,.59,.083,1.69,.118,.069,0x79563b,(style===1?1:-1)*.26)
    for (const x of [-.58,.58]) board(x,.58,.115,.117,.73,.046,0xa77a55,jitter(.1))
    board(-.76,.82,.142,.26,.07,.027,iron,0,5)
    if(style===0)board(0,.59,-.089,1.69,.083,.058,0x9a7643,.26)
    if(style===1)board(.69,.66,.108,.097,.34,.043,iron,0,5)
  }
}

function stump(id) {
  if(id==='cairn') {
    const stones=[0x9f9a8e,0x776b62,0x61584f,0xc6b79d]
    for (let i=0;i<6;i++) {
      const w=.675-i*.074+jitter(.098)
      slab(.018*i-.055+jitter(.054),.099+.185*i,jitter(.072),w,.211,w*(.76+random()*.22),pick(stones),6,jitter(.049))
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
    if(style===2) {
      // Iron-bound piling with a rusted tie ring.
      for(const y of [.53,.99]) {
        const hoop=new T.CylinderGeometry(y>.9?.241:.274,y>.9?.247:.278,.101,14)
        hoop.translate(.022,y,0)
        append(hoop,0x563c2d,5)
      }
      const ring=new T.TorusGeometry(.101,.026,5,14)
      ring.translate(.013,.857,.272)
      append(ring,0x945735,5)
    } else for (let i=0;i<4;i++) {
      const rope=new T.TorusGeometry(.253-i*.005,.031,5,18)
      rope.rotateX(Math.PI/2).rotateZ(.05*(style-1)).translate(.02,.73+i*.063,0)
      append(rope,i===2?0x806543:0xc3a46b,2)
    }
    if(style!==2)stave([[.17,.78,.16,.036],[.31,.64,.23,.032],[.25,.39,.29,.029]],0xb58e54,2)
  } else {
    const lean=[-.076,.092,-.054][style]
    board(0,.56,0,.39,1.17,.397,0x806345,lean)
    if(style===1) {
      board(-.049,.94,.218,.687,.163,.07,0x976735,.093)
      for(const x of [-.15,.04])board(x,.94,.26,.057,.062,.018,iron,0,5)
    } else if(style===2) {
      for(const sign of [-1,1])stave([[0,.68,.13,.068],[sign*.162,.843,.154,.077],
        [sign*.312,1.003,.149,.039]],0x82522f,4,6,.073,cut)
    } else board(.031,.86,.212,.33,.2,.034,0xd7ae53,-.083,5)
    for(let i=0;i<4;i++) board(0,.49+i*.061,.005,.421,.031,.42,iron,jitter(.13),5)
    slab(-.094,.086,.109,.44,.204,.35,clay)
  }
  for(const side of [-1,1]) spray(side*.21,.028,.1,.18,.28,id==='post'?straw:sage,16)
}

function wagon() {
  board(0,.64,0,1.27,.29,1.93,[0x964528,0x425e4f,0x774524][style])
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
    const y=.968+j*.396, x=.282*side+jitter(.043), z=j===0?0:.32
    board(x,y,z,.554,.383,j===0?1.81:1.12,pick(straw),jitter(.05))
    for(const dx of [-.147,.147]) board(x+dx,y,.901,.022,.397,.026,0x796140,0)
    for(let k=0;k<5;k++) spray(x+jitter(.386),y-.157,.907,.117,.129,straw,10,.016)
  }
  // Distinguish a slatted rack, open bales and a canvas rain cover.
  if(style===0) {
    for(const x of [-.574,.574])board(x,1.332,.951,.087,1.315,.085,bark)
    for(let j=0;j<3;j++)board(0,.92+j*.31,.963,1.27,.128,.061,0x78512c)
  }
  if(style===2) {
    board(0,2.365,.315,1.18,.068,1.168,0x586142,.011,0)
    for(let j=-5;j<=5;j++){
      const x=j*.105
      const drop=.31+.12*Math.cos(j*.81)
      board(x,2.38-drop*.5,.921,.114,drop,.039,j%2?0x536044:0x445339,jitter(.028),0)
    }
    for(const sign of [-1,1]) {
      board(.576*sign,2.17,.31,.038,.41,1.18,0x4f5945,jitter(.06),0)
      board(.405*sign,1.592,.963,.058,1.62,.021,0x9a5035,sign*.064,0)
    }
  }
  board(0,.66,.997,1.32,.19,.085,0xab4927)
  for (const x of [-.52,.52]) board(x,.66,1.054,.129,.074,.036,0xeddcb7,0,5)
}

function overhead(id) {
  const fir=id==='fir', willow=id==='willow'
  append(lowTimber().geometry,fir?0x55453a:undefined)
  // The bottom of the slide aperture and the trunk stay unobstructed.
  const sites=[[-.84,-.49,-.26,.36,.52],[-.78,-.6,-.14,.19,.32,.68],[-.68,-.27,.14,.38,.67]][style]
  for(const site of sites) {
    const x=site+jitter(.069), y=1.45+.11*x*x
    const reach=.24+random()*.46, bend=jitter(.36)
    stave([[x,y,.025,.065],[x+bend*.5,y+.14,.098,.045],[x+bend,y+reach,.061,.021]],bark,4,5)
    const tip=x+bend
    if(fir) {
      for(let j=0;j<3;j++) spray(tip,y+reach*(.51+.22*j),.105,.365-.045*j,-.208,needles,21,.052)
      slab(tip,y+reach*.88,.126,.428,.064,.318,snow,0,jitter(.055))
    } else if (willow) {
      spray(tip,y+reach,.11,.315,-.21,sage,31,.062)
      for(let i=-2;i<=2;i++) spray(tip+i*.082,y+reach-.07,.21,.107,-reach-.043,sage,10,.028)
    } else {
      const moss=[0x859175,0x6a7156,0xa6ae8b,0x5a6449]
      spray(tip,y+reach,.08,.322,.109,[0x314526,0x324730,0x496434],25,.061)
      for(let i=-2;i<=2;i++){
        const u=tip+i*.066, v=y+reach-.012
        const drop=reach+random()*.142
        stave([[u,v,.116,.029],[u-.031,v-drop*.46,.192,.025],[u-.014,v-drop,.184,.008]],pick(moss),0,4)
        spray(u,v,.164,.109,-drop,moss,19,.015)
      }
    }
  }
  for(let i=0;i<4;i++) spray(.62+jitter(.13),2.33+i*.134,0,.414,.24,fir?needles:sage,23,.064)
}

function fan(iced) {
  const {side,lift,rake}=fallenTimbers[style]
  append(fallenTimberModel(style),iced?0x726559:undefined)
  for(let i=-5;i<=5;i++) {
    const x=(i*.14+jitter(.047))*side
    const y=.36+(lift-.62)*Math.sqrt(1-(i/5.15)**2)+jitter(.225)
    const z=.51-y*rake
    stave([[-.37*side,.51,.626,.076],[x*.77,y*.72,.49,.061],[x,y,z,.025]],iced?0x65513d:bark,4,6)
    if (iced) {
      if((i+style)%3)slab(x,y,z,.309+jitter(.139),.099,.28,0xbeced5,0,jitter(.097))
      for(let j=-1;j<=1;j++) {
        const tx=x+j*.062+jitter(.043)
        stave([[x,y,z,.043],[tx,y-.14,z+.098,.031],[tx,y-.22-random()*.23,z+.115,.006]],
          j===0?0x9fbec9:snow,0,5)
      }
    } else {
      for (let j=0;j<3;j++) if(random()>.29) spray(x,y-.202*j,z+.057+j*.094,.263,.16+jitter(.32),sage,19,.061)
    }
  }
  if (iced) for(let j=0;j<5;j++) slab((-.30+j*.18)*side,.71-.078*j,.64+j*.214,.31+jitter(.165),.076,.44,snow,0,jitter(.084))
}

const recipes={
  wrack:()=>lodged(false), knees, shelf, planks:boardwalk, spruce:()=>lodged(true),
  gate:()=>fence(false), slats:()=>fence(true), snag:()=>stump('snag'), pile:()=>stump('pile'),
  post:()=>stump('post'), cairn:()=>stump('cairn'), hay:wagon, moss:()=>overhead('moss'),
  willow:()=>overhead('willow'), fir:()=>overhead('fir'), crown:()=>fan(false), ice:()=>fan(true),
}

const registry=banks ? (await import('../../src/encounter-banks.js')).sections : forms
const design=banks ? (await import('./wilderness-banks.mjs')).buildSection : null
for(const form of registry) for(style=0;style<form.variants;style++) {
  random=seededRandom(0x6f47ab ^ Math.imul(counts.length+1,45763))
  const start=indices.length
  if (banks) design(form.id,style,{T,append,board,stave,spray,slab,random,pick,jitter,straw,sage,needles,snow,iron,cut,bark})
  else recipes[form.id]()
  counts.push(indices.length-start)
}
const n=layers.length
const buffers=[new Uint32Array([0x31465252,n,indices.length,counts.length,...counts]),
  new Float32Array(positions),new Int16Array(uvs),new Int8Array(normals),new Uint8Array(colors),
  new Uint8Array(layers),new Uint8Array(n),new Uint32Array(indices)]
const binary=Buffer.concat(buffers.map(a=>Buffer.from(a.buffer)))
writeFileSync(new URL(banks?'../../src/assets/encounter-banks.bin':'../../src/assets/obstacle-forge.bin',import.meta.url),binary)
console.log({bytes:binary.length,entries:counts.length,vertices:n,maxTriangles:Math.max(...counts)/3})
