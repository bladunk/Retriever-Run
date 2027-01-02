import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { birdBody, pinions, sculpture } from './wildlife-plumage.js'

const plumage = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
const round = new T.SphereGeometry(1, 11, 7).toNonIndexed()
const small = new T.SphereGeometry(1, 7, 5).toNonIndexed()
const detail = new T.SphereGeometry(1, 16, 10).toNonIndexed()
const shaft = new T.CylinderGeometry(.60, 1, 1, 7).toNonIndexed()
const shade = new T.Color()

function append(pieces, shape, tint, x,y,z, w,h,d, pitch = 0) {
  const geometry = shape.clone().scale(w,h,d).rotateX(pitch).translate(x,y,z)
  const data = new Float32Array(geometry.attributes.position.count * 3)
  shade.setHex(tint)
  for (let n = 0; n < data.length; n += 3) shade.toArray(data, n)
  geometry.setAttribute('color', new T.BufferAttribute(data, 3))
  pieces.push(geometry)
}

function bake(parts) {
  const geometry = mergeGeometries(parts)
  for (const part of parts) part.dispose()
  return geometry
}

function pheasantBody(compact) {
  const parts = []
  const put = (mesh, color, ...coordinates) => append(parts,mesh,color,...coordinates)
  const mantle = compact ? round : detail
  put(mantle,0x99532e,0,.008,.070,.173,.145,.251,.10)
  put(mantle,0xa4592e,0,-.018,-.106,.156,.135,.163,.16)
  put(round,0x4c3326,0,-.101,.017,.141,.060,.221)
  put(round,0x213d2d,0,.157,-.197,.071,.112,.096,-.43)
  put(small,0xe1ddc5,0,.128,-.170,.076,.025,.077,-.58)
  put(mantle,0x274c3d,0,.232,-.239,.071,.073,.102)
  put(small,0xc1a478,0,.213,-.342,.031,.024,.051,.12)
  for (const side of [-1,1]) {
    put(round,0x997250,side*.125,.063,.082,.063,.077,.239,.18)
    put(small,0xa52e23,side*.065,.235,-.257,.015,.045,.056)
    put(small,0xbdb159,side*.078,.249,-.275,.008,.011,.012)
    put(small,0x151c18,side*.084,.249,-.28,.005,.005,.005)
    for (let i = 0; i < (compact ? 3 : 8); i++) {
      const progress = i / (compact ? 3 : 8)
      put(small,i%2 ? 0xc58a54 : 0x74452a,side*(.145+.013*Math.sin(i)),.006+progress*.049,
        .02+progress*.211,.018,.027,.081-.015*progress,.16)
    }
  }
  const tail = new T.BufferGeometry()
  const positions = [], colors = []
  for (let feather = -2; feather <= 2; feather++) {
    const length = .65 - Math.abs(feather)*.075
    for (let band=0; band<8; band++) {
      const point = (t, side) => [feather*.022*(1+t) + side*.018*(1-t*.91),
        .039 - .164*t + .012*Math.abs(feather),.24+length*t]
      const a = point(band/8,-1), b = point(band/8,1), c = point((band+1)/8,1), d = point((band+1)/8,-1)
      positions.push(...a,...c,...b,...a,...d,...c)
      shade.setHex(band%2 ? 0x674631 : feather%2 ? 0xaf865c : 0xb2966a)
      for (let j=0; j<6; j++) shade.toArray(colors,colors.length)
    }
  }
  tail.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  tail.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  tail.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(positions.length/3*2),2))
  tail.computeVertexNormals()
  parts.push(tail)
  return bake(parts)
}

function mammalArt(animal) {
  const parts = []
  const { family, body, head, wing } = animal
  const low = family === 'alligator'
  const deer = family === 'deer'
  const heavy = family === 'moose'
  const rise = heavy ? .24 : 0
  const face=[], tail=[], ears=[]
  if (low) {
    append(parts, round, body, 0,.112,0,.136,.094,.365)
    append(parts, round, head, 0,.132,-.315,.136,.071,.178)
    append(parts, round, head, 0,.122,-.487,.096,.044,.153)
    append(parts, small, wing, 0,.091,-.485,.096,.024,.146)
    for (const side of [-1,1]) {
      append(parts, small, body, side*.069,.185,-.382,.04,.032,.055)
      append(parts, small, 0xbea048, side*.089,.193,-.401,.018,.012,.016)
      append(parts, small, 0x201d12, side*.096,.194,-.41,.009,.009,.008)
      append(parts, small, wing, side*.038,.163,-.58,.013,.009,.018)
      for(let i=0;i<9;i++)
        append(parts,small,wing,side*.045,.202-i*i*.00075,-.223+i*.058,.024,.018,.038)
    }
    for(let i=0;i<7;i++) {
      append(tail,round,body,0,-i*.009,i*.076,.115-i*.016,.077-i*.01,.129)
      append(tail,small,wing,0,.072-i*.018,i*.076,.035-i*.004,.026,.047)
    }
  } else {
    const y=.43+rise
    append(parts,detail,body,0,y,0,heavy ? .182 : .141,heavy ? .19 : .144,.333)
    append(parts,round,body,0,y+.022,-.194,heavy ? .182 : .135,heavy ? .226 : .174,.16)
    append(parts,round,body,0,y+.006,.195,heavy ? .165 : .144,.158,.139)
    append(parts,round,head,0,y+.122,-.273,heavy ? .115 : .082,.214,.094,-.55)
    if(heavy) {
      append(parts,round,body,0,y+.174,-.147,.142,.112,.169,.24)
      append(parts,small,head,0,y+.063,-.364,.044,.125,.045,-.32)
    }
    append(face,detail,head,0,0,0,.092,.098,.129,.28)
    append(face,round,head,0,-.052,-.118,heavy ? .087 : .058,heavy ? .079 : .046,heavy ? .129 : .081,-.41)
    append(face,small,0x302822,0,-.073,heavy?-.215:-.181,heavy ? .07 : .05,.036,.036)
    append(face,small,deer?0xd9bea6:body,0,-.095,-.097,.05,.023,.066)
    for(const side of [-1,1]) {
      append(face,small,0x251d14,side*.085,.013,-.043,.015,.016,.018)
      append(face,small,0xe9d3b2,side*.097,.018,-.048,.005,.004,.005)
      append(ears,round,head,0,.062,.026,.037,.096,.04,.44)
      append(ears,small,0xc69c82,0,.069,.005,.023,.069,.021,.44)
      append(parts,round,body,side*.102,y-.052,.193,.063,.146,.104,-.34)
      if(heavy) {
        append(face,shaft,0x998168,0,0,0,.029,.207,.026)
        face.at(-1).rotateZ(-side*1.18).translate(side*.148,.093,.018)
        append(face,round,0xa68d6d,side*.262,.151,.024,.107,.033,.123,.36)
        for(let i=0;i<5;i++)
          append(face,small,0xb59c78,side*(.266+.074*Math.sin(i*.72)),.19+i*.008,-.081+i*.047,.018,.076,.021,.31)
      }
    }
    append(tail,round,body,0,-.049,.043,.045,.085,.04,-.7)
    if(deer) append(tail,small,0xf6f0da,0,-.061,.029,.037,.082,.035,-.7)
  }
  const legParts = []
  if (deer) {
    append(legParts, shaft, head, 0,-.070,-.015,.045,.179,.045,-.31)
    append(legParts, small, body, 0,-.154,-.041,.031,.036,.026)
    append(legParts, shaft, 0x847260, 0,-.238,-.008,.023,.17,.021,.34)
    append(legParts, small, 0x423a31, 0,-.322,.006,.030,.025,.041)
  } else if(low) {
    append(legParts,round,body,0,-.036,0,.033,.071,.052,.59)
    append(legParts,small,head,0,-.114,-.028,.044,.021,.072)
  } else {
    append(legParts,shaft,head,0,-.168,-.017,.052,.36,.041,.1)
    append(legParts,small,head,0,-.33,-.034,.04,.043,.04)
    append(legParts,shaft,body,0,-.431,-.014,.032,.226,.03,-.20)
    append(legParts,small,0x302821,0,-.531,-.013,.039,.036,.061)
  }
  return { body: bake(parts), appendage: bake(legParts), legs:true, tail:bake(tail),
    face:low?null:bake(face), ears:low?null:bake(ears) }
}

function birdLegs({family,id}) {
  const long = family==='wader'||family==='crane'
  const feet = sculpture(true)
  const color = long||family==='goose' ? 0x35312c : id==='mallard' ? 0xdf7526 : 0x916447
  const length = long ? .48 : .154
  feet.oval(color,0,-length*.5,0,.014,length*.54,.014)
  feet.oval(color,0,-length,-.026,long ? .013 : .035,.012,.065)
  return feet.finish()
}

const foam = new T.MeshBasicMaterial({color:0xd2e7df,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide})
const shadeMaterial = new T.MeshBasicMaterial({color:0x1f2118,transparent:true,opacity:.32,depthWrite:false})
export function createEncounterArt(animal, count = 9, compact = false, kind) {
  const mammal = ['deer','moose','alligator'].includes(animal.family)
  const shapes = mammal ? mammalArt(animal) : { body:animal.id==='pheasant'?pheasantBody(compact):birdBody(animal,compact), legs:false }
  const root = new T.Group()
  const meshes = []
  function batch(geometry, capacity, material=plumage) {
    const mesh = new T.InstancedMesh(geometry,material,capacity)
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    meshes.push(mesh)
    root.add(mesh)
    return mesh
  }
  const bodyMesh = batch(shapes.body.trunk ?? shapes.body,count)
  const neckMesh = shapes.body.trunk ? batch(shapes.body.head.translate(0,-.04,.19),count) : null
  const henMesh = !compact && count>1 && ['mallard','wood-duck','pintail','canvasback'].includes(animal.id)
    ? batch(birdBody(animal,false,true),1) : null
  const tailMesh = mammal ? batch(shapes.tail,count) : null
  const faceMesh = shapes.face ? batch(shapes.face,count) : null
  const earMesh = shapes.ears ? batch(shapes.ears,count*2) : null
  const legMesh = mammal ? batch(shapes.appendage,count*4) :
    animal.family !== 'raptor' ? batch(birdLegs(animal),count*2) : null
  const shoulders = mammal ? null : pinions(animal,false,compact)
  const tipMesh = mammal ? null : batch(pinions(animal,true,compact).geometry,count*2)
  const wingMesh = shoulders ? batch(shoulders.geometry,count*2) : null
  const wet = kind==='water'||kind==='bank'||animal.id==='alligator'
  const wakeMesh = wet ? batch(new T.RingGeometry(.487,.50,32,1,.68,Math.PI*2-1.36)
    .rotateX(-Math.PI/2).rotateY(-Math.PI/2).scale(.91,1,1.69).translate(0,0,.42),count,foam) : null
  const dropMesh = wet ? batch(new T.OctahedronGeometry(1),count*6,foam) : null
  const shadowMesh = mammal ? batch(new T.CircleGeometry(1,14).rotateX(-Math.PI/2),count,shadeMaterial) : null
  return { root, neckMesh, wakeMesh, dropMesh, shadowMesh, henMesh, tailMesh, faceMesh, earMesh, bodyMesh, legMesh, wingMesh, tipMesh, hinge:shoulders?.hinge, legs:mammal,
    dispose() {
      root.removeFromParent()
      for (const mesh of meshes) {
        mesh.dispose()
        mesh.geometry.dispose()
      }
    },
  }
}
