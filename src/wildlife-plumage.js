import * as T from 'three'

const ivory = 0xf3efe1, ink = 0x25262a, slate = 0x4c5055
const speculum = { mallard:0x41489c, 'wood-duck':0x32477d, pintail:0x246052,
  'green-teal':0x117450, 'blue-teal':0x1c735b, shoveler:0x1d6153, gadwall:ivory }
const bills = { mallard:0xe0af34, 'wood-duck':0xd2472e, 'snow-goose':0xd88375,
  'ross-goose':0xda847a, 'white-fronted-goose':0xd07958, redhead:0x799198, scaup:0x8194a2,
  wigeon:0x85979e, pintail:slate, 'common-merganser':0xc44632, heron:0xcb913c, egret:0xebad3a, eagle:0xd59c25 }

// Stations run from bill to tail. Shared ring normals keep cheek, keel and
// flank round without merging dozens of cloned spheres on the approach.
export function sculpture(compact) {
  const points=[], colors=[], indices=[]
  const tint=new T.Color()
  function vertex(x,y,z,color,gain=1) {
    tint.setHex(color).multiplyScalar(gain).toArray(colors,colors.length)
    return points.push(x,y,z)/3-1
  }
  function loft(rows,segments=compact?6:10) {
    const start=points.length/3
    for(const [z,y,w,h,color,x=0] of rows) {
      for(let i=0;i<segments;i++) {
        const a=i*Math.PI*2/segments
        const j=vertex(x+w*Math.cos(a),y+h*Math.sin(a),z,color,.92+.13*Math.sin(a))
        if(j<start+segments) continue
        const k=i===segments-1?j-i:j+1
        indices.push(j-segments,k-segments,j,j,k-segments,k)
      }
    }
  }
  function oval(color,x,y,z,w,h,d,slope=0) {
    const profile=compact||w<.028 ? [[-1,.04],[0,1],[1,.04]] : [[-1,.03],[-.52,.85],[0,1],[.52,.85],[1,.03]]
    loft(profile.map(([t,r])=>
      [z+d*t,y+slope*t,r*w,r*h,color,x]),compact||w<.028?4:6)
  }
  function panel(a,b,c,d,color,gain=1) {
    const n=vertex(...a,color,gain)
    vertex(...b,color,gain*.96)
    vertex(...c,color,gain*.83)
    vertex(...d,color,gain*.91)
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  function finish() {
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    return geometry
  }
  return {loft,oval,panel,finish}
}

export function birdBody(animal,compact,hen=false) {
  const {family,id}=animal
  const crane=id==='crane', wader=family==='wader'
  const eagle=id==='eagle', diver=family.includes('diver')
  const canada=id==='canada-goose'||id==='cackling-goose'
  const snow=id==='snow-goose'||id==='ross-goose'
  const wood=id==='wood-duck', pin=id==='pintail', canvas=id==='canvasback'
  const body=hen?0x997451:animal.body
  const bib=hen?0xa28461:id==='mallard'||wood?0x743d2b:pin||id==='shoveler'?ivory:
    diver?0x292a2e:canada?0xb8a991:body
  const back=hen?0x624a37:speculum[id]?0x5c5147:snow||id==='egret'?ivory:canvas?0xb7b8b7:pin?0x6d6861:animal.wing
  const width=pin||wader||crane ? .125 : diver ? .177 : .154
  const {loft,oval,panel,finish}=sculpture(compact)
  loft([[-.3,.016,.013,.02,bib],[-.263,0,.094,.096,bib],[-.173,-.007,width*.92,.138,bib],
    [-.094,-.008,width,.144,bib],[-.071,-.008,width,.143,body],[.08,.004,width,.134,body],
    [.21,.018,width*.81,.098,body],[.31,.03,.072,.051,canada||eagle?ivory:back],[.36,.047,.005,.003,back]])
  // Layered scapulars stay against the back when the flight feathers open.
  for(const s of [-1,1]) {
    if (!compact) oval(hen?0x74563c:wood?0xc7a67c:body,s*width*.73,.039,.078,width*.36,.073,.203,.016)
    oval(back,s*width*.54,.084,.09,width*.48,.049,.206,-.03)
    if(!compact) {
      for(let i=0;i<5;i++) oval(hen?0x523a28:back,s*(width*.825-.009*i),.107-.004*i,.013+.044*i,.024,.008,.074,-.018)
      if(speculum[id]) oval(speculum[id],s*width*.89,.062,.178,.024,.026,.119,-.014)
      if(id==='green-teal'||wood) oval(ivory,s*width,.022,-.068,.009,.063,.013)
      if(hen||wood||id==='blue-teal') for(let i=0;i<7;i++)
        oval(hen?0x543724:wood?ivory:0x583d2b,s*width*(.94-.05*(i%2)),.007-.025*(i%2),-.145+.031*i,.009,.008,.012)
    }
  }
  for(let i=-3;i<=3;i++) {
    const z=pin&&!i ? .626 : .416-.012*Math.abs(i)
    const tail=eagle||snow||id==='mallard'&&Math.abs(i)>1?ivory:pin||canada||id==='mallard'?ink:back
    panel([i*.02-.022,.036,.21],[i*.02+.022,.036,.21],[i*.031+.013,.055,z],[i*.031-.013,.055,z],tail,1-.04*Math.abs(i))
  }
  // The neck rotates around the shoulder for feeding and landing. The
  // low-detail version and the hazard keep a single rigid central mesh.
  const trunk=compact||hen?null:finish()
  if(trunk) return { trunk, head:birdHead(animal,compact,hen,sculpture(compact)) }
  return birdHead(animal,compact,hen,{loft,oval,finish})
}

function birdHead(animal,compact,hen,{loft,oval,finish}) {
  const {family,id,neck,bill,body}=animal
  const goose=family==='goose', crane=id==='crane', wader=family==='wader'
  const canada=id==='canada-goose'||id==='cackling-goose'
  const eagle=id==='eagle', wood=id==='wood-duck', pin=id==='pintail', canvas=id==='canvasback'
  const head=hen?0xa88360:crane?0xb4b0a6:animal.head
  const bib=hen?0xa28461:id==='mallard'||wood?0x743d2b:body
  const reach=crane ? .56 : goose ? .39*neck:wader ? .205 : eagle ? .147 : .145*neck
  const y=wader ? .172 : crane ? .094 : goose ? .105 : eagle ? .088 : .119
  const z=-.19-reach
  const r=crane||wader ? .054 : goose ? .067 : eagle ? .083 : .088
  const throat=canada?head:pin?ivory:wader||crane?body:bib
  if(wader) {
    loft([[-.398,.174,.034,.034,body],[-.269,.153,.039,.041,body],[-.211,.11,.04,.053,body]])
    oval(body,0,.083,-.241,.051,.068,.08,.035)
    oval(body,0,.039,-.198,.066,.064,.107,-.008)
  } else {
    const thin=crane ? .032 : goose ? .045 : pin ? .049 : .071
    loft([[z-.016,y,.039,.042,head],[z+reach*.24,y-.017,thin,thin,crane?body:head],
      [z+reach*.47,y-.037,thin,thin,id==='mallard'?ivory:throat],
      [z+reach*.57,y-.04,thin*1.04,thin*1.05,id==='mallard'?ivory:throat],
      [-.227,.054,crane ? .042 : .072,crane ? .045 : .079,throat],[-.14,.019,.091,.092,throat]])
  }
  const dark=hen?0x56422f:head
  loft([[z-.114,y-.015,.024,.022,head],[z-.081,y,.69*r,canvas ? .039 : r*.74,head],
    [z-.026,y+.008,r,r,head],[z+.022,y+.008,r,r*.98,head],[z+.081,y,.68*r,r*.68,head],
    [z+.108,y-.009,.006,.01,head]])
  const billTint=hen?0xaa7343:bills[id]??ink
  const length=(crane ? .17 : wader ? .162 : goose ? .112 : .136)*bill
  const w=crane||wader||family==='merganser' ? .019 : goose ? .032 : .041
  const h=goose||eagle ? .036 : wader||crane ? .021 : .019
  const tip=z-.078-length
  loft([[tip,y-(eagle ? .065 : .036),.003,.004,ink],
    [tip+length*.13,y-.032,family==='spoon' ? .069 : wader||crane||eagle ? .009 : w*.86,h*.44,billTint],
    [z-.117,y-.021,w*.92,h*.74,billTint],[z-.076,y-.012,w,h,billTint]])
  if(wood||family==='crest-diver'||family==='merganser')
    oval(id==='hooded-merganser'?ivory:dark,0,y+.049,z+.061,.074,.053,.124,-.039)
  if(crane) oval(0xb33125,0,y+.057,z-.023,.04,.013,.054)
  if(id==='wigeon') oval(ivory,0,y+r,z-.006,.035,.014,.078)
  for(const s of [-1,1]) {
    if(canada) oval(ivory,s*.054,y-.026,z+.018,.02,.032,.062,.022)
    if(id==='green-teal'||id==='wigeon') oval(0x115443,s*r*.92,y+.019,z+.017,.016,.024,.079,-.022)
    if(id==='blue-teal'||id==='goldeneye'||id==='white-fronted-goose')
      oval(ivory,s*r*.73,y+.003,z-.075,.014,.049,.017)
    if(id==='bufflehead') oval(ivory,s*.063,y+.026,z+.051,.022,.052,.054)
    if(wood||id==='heron') {
      oval(wood?ivory:ink,s*r*.85,y+.036,z+.057,.013,.009,.12,-.018)
      if(wood) oval(ivory,s*.079,y-.025,z+.017,.012,.009,.066,.018)
    }
    if(pin) oval(ivory,s*.058,y-.047,z+.066,.012,.015,.073,-.04)
    if(hen) oval(0x543b28,s*r*.94,y+.017,z+.013,.009,.012,.083,.006)
    if(!compact) {
      const iris=wood||canvas?0xd13922:eagle||wader||id==='goldeneye'?0xf4c145:ink
      oval(iris,s*r,y+.019,z-.034,.009,.013,.013)
      oval(0x121518,s*(r+.006),y+.019,z-.035,.005,.008,.008)
      oval(ivory,s*(r+.011),y+.022,z-.038,.002,.002,.002)
      oval(ink,s*w*.93,y-.018,z-.121,.003,.004,.009)
    }
  }
  return finish()
}

export function pinions({family,wing,id,body},outer,compact) {
  const broad=['crane','wader','raptor','goose'].includes(family)
  const fan=family==='raptor'||family==='wader'||family==='crane'
  const span=fan ? .954 : broad ? .782 : family==='pheasant' ? .525 : family==='teal' ? .71 : .665
  const hinge=span*.54
  const count=compact?5:9
  const {panel,finish}=sculpture(compact)
  const snow=id==='snow-goose'||id==='ross-goose'
  const cover=snow?ivory:id==='blue-teal'||id==='shoveler'?0x82afcf:speculum[id]?0x796f65:broad?body:wing
  const primary=snow||id==='crane'||id==='heron'?ink:id==='egret'?ivory:0x423f3d
  const patch=speculum[id]
  // A cambered leading edge and overlapping feather vanes share the wrist.
  function point(t,v,extension=0) {
    const chord=(fan ? .39 : broad ? .337 : .28)*(1-.72*Math.pow(t,4))
    return [t*span-(outer?hinge:0)+extension,.036*Math.sin(t*3)+.035*Math.sin(v*Math.PI)-v*v*.035,
      -.12-.093*Math.sin(t*3.6)+v*chord]
  }
  for(let i=0;i<count;i++) {
    const a=outer ? .54 : .0
    const step=(outer ? .46 : .58)/count
    const t=a+i*step, u=t+step
    const shade=1-.13*(i%2)
    const band=(v,w,color)=>panel(point(t,v),point(u,v),point(u,w),point(t,w),color,shade)
    band(0,.42,outer&&snow?primary:cover)
    band(.42,.54,patch&&!outer?ivory:outer?primary:cover)
    const mirror=patch&&!outer&&i>0
    band(.54,.82,mirror?patch:primary)
    const reach=outer?(fan ? .135 : .054)*Math.sin((t-.54)*3.42):.012
    const edge=outer&&fan?1.12+.12*Math.sin(i*.62):1
    panel(point(t,.81),point(u,.81),point(u-.002,edge,reach),point(t+.002,edge+.023,reach),
      mirror?ivory:primary,shade)
  }
  return {geometry:finish(),hinge}
}
