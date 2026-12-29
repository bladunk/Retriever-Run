// Opaque, rooted silhouettes in the existing terrain batches. Positions use
// the terrain grid's bank coordinates until the final bend transform.
import * as T from 'three'
import { centerAt, headingAt, seededRandom, segmentLength } from './trail.js'
import { innerOffset } from './terrain-grid.js'

export function tidalOpening(d) {
  // Coming out of the first stands, the banks fall away to a wide sound.
  return T.MathUtils.smoothstep(d,135,185)*(1-T.MathUtils.smoothstep(d,226,289))
}

export function southernReach({key,index,seed,earth,landmark,sign,trees,details,solids}) {
  if (!['gulf','cypress','flyway','timber'].includes(key)) return
  const start = index*segmentLength
  const origin = centerAt(start)
  const random = seededRandom(Math.imul(index+451,0x328abd7)^seed)
  const between = (a,b) => a+random()*(b-a)
  const water = -.55
  const coast = key==='gulf', swamp = key==='cypress', delta = key==='flyway'
  const tint = new T.Color()
  const near = batch(), far = batch()
  function batch() {
    const xyz=[], normals=[], colors=[], uv=[], layers=[], indices=[]
    function vertex(p, rgb, light=1, sway=0) {
      xyz.push(...p)
      tint.setHex(rgb).multiplyScalar(light).toArray(colors,colors.length)
      uv.push(-sway,0)
      normals.push(0,.88,.47)
      layers.push(0)
      return layers.length-1
    }
    function finish(list) {
      if (!indices.length) return
      const g=new T.BufferGeometry()
      for (const [name,values,size] of [['position',xyz,3],['normal',normals,3],['color',colors,3],['uv',uv,2],['fieldLayer',layers,1]])
        g.setAttribute(name,new T.Float32BufferAttribute(values,size))
      g.setIndex(indices)
      list.push(g)
    }
    return {vertex,indices,finish}
  }

  function point(at,x,y) {
    const a = headingAt(at), inner = innerOffset(x)
    return [centerAt(at)-origin+x+(Math.cos(a)-1)*inner,y,start-at-Math.sin(a)*inner]
  }
  function clear(at,x) {
    return !(landmark && Math.abs(at-landmark.distance)<5 && Math.abs(x-landmark.x)<4 ||
      sign && Math.abs(at-sign.distance)<4 && Math.sign(x)===Math.sign(sign.width))
  }
  // Independent blades with darker bases and sunlit tips. Bundles follow
  // elevation contours, with a low skirt at the lip and gaps over deep water.
  function tuft(at,x,h,count,reach,color) {
    const batch = reach>12 ? far : near
    for (let i=0;i<count;i++) {
      const q = between(-1,1), dx = q*Math.min(.78,reach*.083)
      const d = at + between(-.64,.64)
      const y = earth(d,x+dx)
      if (y<water-.27 || Math.abs(x+dx)<3.18) continue
      const [u,v,w] = point(d,x+dx,y-.048)
      const size=h*between(.64,1.28)*(1-.31*Math.abs(q))
      const width=between(.04,.095)*Math.max(.65,size)*(reach>10 ? 2.3 : 1)
      const k = batch.vertex([u-width,v,w],color,.23)
      batch.vertex([u+width,v,w],color,.34)
      batch.vertex([u+size*(.13+q*.46),v+size,w+q*.19],color,between(1.05,1.83),size)
      batch.indices.push(k,k+1,k+2)
    }
  }

  // Tapered polygonal limbs, buttresses and old pilings. Tube frames
  // follow the segment axis so slanting wood doesn't flatten into a card.
  function limb(batch,a,b,r,t,color,n=5) {
    const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
    const tangent=new T.Vector3(Math.abs(axis.y)>.9 ? 1 : 0,Math.abs(axis.y)>.9 ? 0 : 1,0).cross(axis).normalize()
    const bitangent=new T.Vector3().crossVectors(axis,tangent)
    let first
    for(let i=0;i<n;i++) {
      const angle=i*2*Math.PI/n
      const v=tangent.clone().multiplyScalar(Math.cos(angle)).addScaledVector(bitangent,Math.sin(angle))
      const light=.76+.32*v.y+.26*v.x
      const j=batch.vertex([a[0]+v.x*r,a[1]+v.y*r,a[2]+v.z*r],color,light*.63)
      first ??= j
      batch.vertex([b[0]+v.x*t,b[1]+v.y*t,b[2]+v.z*t],color,light*1.24)
      const m=first+2*((i+1)%n)
      batch.indices.push(j,m,j+1,m,m+1,j+1)
      if(i>0 && i<n-1) batch.indices.push(first+1,j+1,m+1)
    }
  }
  for (const side of [-1,1]) {
    const count=coast ? 98 : delta ? 48 : 25
    for(let i=0;i<count;i++) {
      const d=start+between(.7,29.3)
      const pocket=.5+.33*Math.sin(d*.37+side)+.17*Math.cos(d*.84-side)
      const nearBank=i%3===0
      const reach=nearBank ? 3.56+random()*1.41+.41*Math.sin(d*.33+side)
        : 5+random()**1.6*(coast?20:8)
      const x=side*reach
      if(!clear(d,x) || pocket<.15 || earth(d,x)<water-.29) continue
      const h=(nearBank?.36:coast?1.27:.85)*(.54+.66*pocket)
      const color=coast ? (i%3?0xc39d4b:0x888037) : delta ? 0xb19548 : 0x637937
      tuft(d,x,h,nearBank?12:17,reach,color)
    }
  }
  if(coast && index===7) {
    // A single pier at the far head of the sound. Uneven boards, a broken
    // rail and taller tide posts make a readable profile against the sun.
    for(let i=0;i<30;i++) {
      const x=-4.6-i*.39
      const at=start+11-i*.19
      const a=point(at-.96,x,.43+between(-.035,.035)), b=point(at+.96,x,a[1])
      limb(far,a,b,.245,.24,i%4 ? 0x97836b : 0x685647,4)
      if(i%5===0 || i===29) for(const j of [-1,1]) {
        const d=at+j*.77
        limb(far,point(d,x,earth(d,x)-.31),point(d,x,between(1,1.77)),.16,.122,0x776049)
        if(j>0 && i<25 && i!==10)
          limb(far,point(d,x,1.08),point(d-.95,x-1.95,1.08),.066,.06,0x978061)
      }
    }
  }
  if (swamp || key==='timber') {
    for(let i=0;i<trees.length;i+=7) {
      const [x,y,z,h] = trees.slice(i,i+4)
      const d=start-z, side=Math.sign(x+origin-centerAt(d))
      const edge=Math.abs(x+origin-centerAt(d))
      if(edge>12.5) continue
      const foot=swamp ? .091*h : .072*h
      for(let j=0;j<(swamp?5:3);j++) {
        const yaw=between(0,6.283)
        const u=x+Math.cos(yaw)*foot, v=z+Math.sin(yaw)*foot
        if(Math.abs(u+origin-centerAt(start-v))<3.95) continue
        const ground=earth(start-v,u+origin-centerAt(start-v))
        limb(near,[u,ground-.15,v],[x,y+h*between(.11,.23),z],foot*.28,.11,swamp?0x695643:0x554237,4)
        if(swamp && ground<-.38)
          limb(near,[u,ground-.25,v],[u+.07,water+between(.21,.71),v],.24,.052,0x695b41)
      }
      if (i%3!==1) {
        const rise=y+h*between(.26,.37)
        const reach=Math.min(edge-3.7,h*between(.14,.29))
        const tip=[x-side*reach,rise+.75,z+1.1]
        limb(near,[x,rise,z],tip,.23,.046,0x695443)
        limb(near,[tip[0]+side*.79,rise+.59,z+.77],[tip[0]-.37*side,rise+1.53,z+1.4],.11,.03,0x645748,4)
        if(swamp) for(let j=0;j<21;j++) {
          const t=between(.16,.99), u=x-side*t*reach
          const length=between(.75,2.46)*(.72+.28*Math.sin(t*14))
          const v=rise+.75*t, w=z+1.1*t
          const k=near.vertex([u-.12,v,w],0x4d5a34)
          near.vertex([u+.1,v,w],0x65704e)
          near.vertex([u+.16,v-length,w+.074],0xb2ac78,1.1,length*.57)
          near.indices.push(k,k+2,k+1)
        }
      }
    }
    // Small broken rafts, with open water separating each leaf.
    for(let island=0;island<(swamp?10:4);island++) {
      const at=start+between(1.8,28.2), edge=(island%2?1:-1)*between(4.7,10)
      for(let j=0;j<13;j++) {
        const d=at+between(-1.2,1.2), x=edge+between(-1.34,1.34)
        if(earth(d,x)>water-.11) continue
        const [u,v,w]=point(d,x,water+between(.013,.033))
        const r=between(.08,.27), yaw=between(0,6.28)
        const ink=j%4?0x70843c:0xa29945
        const k=near.vertex([u,v,w],ink,.79)
        for(let n=0;n<6;n++) {
          const a=yaw-n*1.14
          near.vertex([u+Math.sin(a)*r,v+.015,w+Math.cos(a)*r],ink,between(.68,1.23))
          if(n) near.indices.push(k,k+n+1,k+n)
        }
      }
    }
  }
  near.finish(details)
  far.finish(solids)
}
