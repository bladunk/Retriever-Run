// Opaque, rooted silhouettes in the existing terrain batches. Positions use
// the terrain grid's bank coordinates until the final bend transform.
import * as T from 'three'
import { centerAt, headingAt, seededRandom, segmentLength } from './trail.js'
import { innerOffset } from './terrain-grid.js'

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
    function vertex(p, rgb, light=1, sway=0, wing=0) {
      xyz.push(...p)
      tint.setHex(rgb).multiplyScalar(light).toArray(colors,colors.length)
      uv.push(-sway,wing)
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
    const count=coast ? 146 : delta ? 65 : 29
    for(let i=0;i<count;i++) {
      const d=start+between(.7,29.3)
      const pocket=.5+.33*Math.sin(d*.37+side)+.17*Math.cos(d*.84-side)
      const nearBank=i%3===0
      const reach=nearBank ? 3.52+random()**2*1.35+.38*Math.sin(d*.33+side)
        : 5+random()**1.6*(coast?20:8)
      const x=side*reach
      if(!clear(d,x) || pocket<.15 || earth(d,x)<water-.29) continue
      const h=(nearBank ? .47 : coast ? 1.41 : .85)*(.54+.66*pocket)
      const color=coast ? (i%3?0xc39d4b:0x888037) : delta ? 0xb19548 : 0x637937
      tuft(d,x,h,nearBank?14:21,reach,color)
    }
  }
  if (coast || delta) {
    // Low, continuous masses behind the loose blades. Sample their roots
    // on the actual grid. An open channel cuts cleanly through the bed.
    for (const side of [-1,1]) for (let row=0;row<4;row++) {
      const offset=coast ? [4.2,6.5,11,18][row] : [5.2,8.1,16,21][row]
      const h=coast ? [.47,.88,1.04,1.36][row] : [.29,.74,1.12,1.28][row]
      const spread=coast ? 1.9 : .64
      let last
      for (let j=0;j<=60;j++) {
        const at = start+j*.5
        const x = side*(offset+spread*(.57*Math.sin(at*.21+side+row)+.44*Math.sin(at*.081+row)))
        const y=earth(at,x)
        if (y<(coast?-.67:-.5) || Math.abs(x)<3.38 || !clear(at,x)) {
          last=undefined
          continue
        }
        const [u,v,w]=point(at,x,y-.07)
        const height=h*(.76+.21*Math.sin(at*.66+row)+.13*Math.sin(at*1.03)+random()*.14)
        const color=coast ? (row%2 ? 0xb08a3c : 0x8e812f) : row>1 ? 0xcba25f : 0x95833f
        const k=far.vertex([u,v,w],color,.18)
        far.vertex([u+.04,v+.71*height,w],color,.85)
        if(last!==undefined) {
          // Ribbons face inward. Stepped breaks along the top
          // leave a ragged line even when a player looks down the bank.
          if(side===1) far.indices.push(last,last+1,k,k,last+1,k+1)
          else far.indices.push(k,last+1,last,k+1,last+1,k)
          for (let b=0;b<(row<2?2:1);b++) {
            const t=(b+random())*.45
            const l=far.vertex([u-side*.1,v+height*between(.85,1.21),w+t],color,1.39)
            if(side===1) far.indices.push(last+1,l,k+1)
            else far.indices.push(k+1,l,last+1)
          }
        }
        last=k
      }
    }
  }
  if (delta && (index===38 || index===46 || index===51)) {
    // Small grain elevator groups occupy a raised field edge, never the
    // channel floor. The two lower bins sit behind a narrow service tower.
    const side=index===46 ? -1 : 1
    const at=start+16
    const x=side*23
    const field=earth(at,x)
    if (field>-.49) {
      for (let j=-1;j<=1;j++) {
        const d=at+j*5.2
        const head=field+5.8-j*.38
        limb(far,point(d,x,-1.4),point(d,x,head),2.18,2.18,0xb9afa0,12)
        limb(far,point(d,x,head),point(d,x,head+1.68),2.34,.28,0x796052,12)
        for(let b=1;b<=3;b++)
          limb(far,point(d,x,head-b*1.34),point(d,x,head-b*1.34+.095),2.20,2.20,0x635e53,12)
      }
      const tower=x+side*4
      limb(far,point(at,tower,-1.4),point(at,tower,field+12),1.13,1.13,0x884431,4)
      for(const j of [-1,1])
        limb(far,point(at,tower,field+11),point(at+j*5.2,x,field+7.22),.145,.15,0x655342)
    }
  }
  if (coast && index===8) {
    // One high skein on the approach to the pier. Encoded in the solid
    // batch, outside the authored wildlife and discovery systems.
    for(let i=0;i<9;i++) {
      const rank=Math.ceil(i/2)
      const d=start+13-rank*2.18+random()
      const [u,v,w]=point(d,(i%2 ? 1 : -1)*rank*2.34,between(11.6,13.2))
      const phase=random()*6.28
      const feather=0x413e31
      for(const sign of [-1,1]) {
        const k=far.vertex([u,v,w-.45],feather,1,phase,-20)
        far.vertex([u,v,w+.49],feather,1,phase,-20)
        far.vertex([u+sign*.53,v+.23,w+.11],feather,1,phase,-20.4)
        far.vertex([u+sign*.87,v+.16,w+.24],feather,1,phase,-21)
        far.indices.push(k,k+1,k+2,k+1,k,k+2,k+1,k+2,k+3,k+2,k+1,k+3)
      }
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
      if ((swamp ? random()<.74 : random()<.29) && edge>5.95) {
        const rise=y+h*between(.19,.34)
        const reach=Math.min(edge-4.5,h*between(.087,.24))
        const curve=between(-.42,1.32), sweep=between(-1.92,2.6)
        const tip=[x-side*reach,rise+curve,z+sweep]
        limb(near,[x,rise,z],tip,.17,.039,0x695443)
        limb(near,[x-side*reach*.66,rise+curve*.66,z+sweep*.66],[tip[0]-.19*side,rise+curve+between(.56,1.55),z+sweep*.67],.11,.03,0x645748,4)
        if(swamp) for(let j=0;j<21;j++) {
          const t=between(.16,.99), u=x-side*t*reach
          const length=between(.75,2.46)*(.72+.28*Math.sin(t*14))
          const v=rise+curve*t, w=z+sweep*t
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
  if (key==='timber' && index%3!==0) {
    // A snapped water oak receding into the flooded interior.
    const side=index%2 ? -1 : 1
    const d=start+between(6,14)
    const x=side*between(5.4,7.6)
    const root=point(d,x,earth(d,x)-.2)
    const butt=point(d,x,1.36)
    limb(near,root,butt,.67,.41,0x593b25,7)
    limb(near,butt,point(d+9,x+side*4,-.4),.39,.19,0x70553d,7)
    for (let j=1;j<5;j++) {
      const t=j/5
      limb(near,point(d+9*t,x+side*4*t,1.36-1.76*t),
        point(d+9*t+.7,x+side*(4*t+1),between(.95,2.22)),.16,.036,0x625139)
    }
  }
  near.finish(details)
  far.finish(solids)
}
