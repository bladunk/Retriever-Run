import { fieldEntrance } from './relief.js'
import { planting, farmyard } from './fields.js'

// Cattle viewed broadside from across a pasture. Anchor each hoof separately.
function cattle({far,point,earth,between},at,x) {
  const ink = between(0,1)<.67 ? 0x372c24 : 0x734735
  const y=earth(at,x)
  const [u,,w]=point(at,x,y)
  const dir=between(0,1)<.5 ? 1 : -1
  const size=between(.76,1.1)
  const v=(a,b,light=1)=>far.vertex([u+dir*a*size,y+b*size,w],ink,light)
  function body(a,b,c,d) {
    if (dir>0) far.quad(a,b,c,d)
    else far.quad(d,c,b,a)
  }
  for (const foot of [-.76,-.55,.44,.62]) {
    const ground=(earth(at,x+foot*dir*size)-y-.06)/size
    body(v(foot-.05,ground),v(foot+.055,ground),v(foot+.1,.79),v(foot-.11,.79))
  }
  body(v(-.83,.63,.5),v(.69,.52,.5),v(.78,1.18),v(-.85,1.17))
  body(v(-.85,1.17),v(.78,1.18),v(.55,1.32),v(-.65,1.34))
  body(v(-.93,.51),v(-.89,.53),v(-.76,1.23),v(-.85,1.15))
  const head=between(-.48,.12)
  body(v(.44,.79),v(.93,.56+head),v(1.08,1.12+head),v(.64,1.36))
  body(v(.93,.48+head),v(1.24,.54+head),v(1.15,1.11+head),v(.86,1.13+head))
}

function fence({far,point,earth,clear,between,start,key},side) {
  let last
  for (let i=0;i<=7;i++) {
    const at=start+1+4*i, x=side*(5.24+.64*Math.sin(at*.062+side))
    const y=earth(at,x)
    if (y<-.36 || !clear(at,x) || key==='farm' && fieldEntrance(at,x)>.08) {
      last=null
      continue
    }
    const p=point(at,x,y)
    far.drum([p[0],y-.16,p[2]],between(1.17,1.42),.084,.069,0x887055,5)
    // Narrow wire strips with a low centre. Face both bends.
    if (last) for (const h of [.53,.95]) {
      const wire=(t,b)=>far.vertex([last[0]+t*(p[0]-last[0])+side*b,
        last[1]+t*(y-last[1])+h+b-.27*t*(1-t),last[2]+t*(p[2]-last[2])],0x6e6351)
      for (const t of [0,.5]) {
        const a=wire(t,0),b=wire(t+.5,0),c=wire(t+.5,.028),d=wire(t,.028)
        far.quad(a,b,c,d)
        far.quad(d,c,b,a)
      }
    }
    last=p
  }
}

function fields(ctx) {
  const {far,point,earth,between,start,index,seed,key,landmark}=ctx
  const {side,harvested,angle}=planting(index,seed,key)
  // Merge the leafy canopy below eye level into ridges. Shared lips run
  // along the rows, with a shadowed furrow and irregular sunlit tops.
  for (const s of [-1,1]) {
    if (s===side && harvested) continue
    const beans=s!==side
    for (let row=0;row<(beans?12:8);row++) {
      let last
      for (let j=0;j<=19;j++) {
        const local=.4+j*1.53, d=start+local
        const r=(key==='farm' ? beans?8:11.3 : 21)+row*.762+angle*(d%90-45)
        const x=s*r, y=earth(d,x)
        if (y<-.16 || key==='farm' && (farmyard(index,local,x,landmark) || fieldEntrance(d,x)>.13)) {
          last=null
          continue
        }
        const color=beans ? 0x6a7937 : 0x9e803f
        const height=beans ? between(.39,.61) : between(1.14,1.44)
        const [u,v,w]=point(d,x,y+height)
        const top=far.vertex([u,v,w],color,between(.69,1.04))
        // Break the leading edges of the ribbons with individual leaves.
        if (row<6) for (let n=0;n<3;n++) {
          const a=u+between(-.17,.17), z=w+between(-.41,.41)
          const k=far.vertex([a-.11,v-.28,z],color,.54)
          far.vertex([a+.11,v-.28,z],color,.67)
          far.vertex([a+between(-.23,.23),v+between(.06,.29),z-.04],color,between(1.1,1.67))
          far.indices.push(k,k+1,k+2)
        }
        const left=far.vertex(point(d,x-.39,y-.14),color,.36)
        const right=far.vertex(point(d,x+.39,y-.14),color,.35)
        if (last) {
          far.quad(last.left,last.top,top,left)
          far.quad(last.top,last.right,right,top)
        }
        last={top,left,right}
      }
    }
  }
}

export function pasture(ctx) {
  const {far,key,index,seed,landmark,start,between,earth,point,box}=ctx
  const side=(index+seed)%2 ? 1 : -1
  if (key==='farm' || key==='prairie' && index%5===2) fields(ctx)
  if (key==='farm' && index%3!==1 || key==='sandhills' && index%5<3 || key==='prairie' && index%4===2)
    fence(ctx,side)
  if (key==='sandhills') {
    if (landmark) {
      const at=landmark.distance-2, x=landmark.x+2.35
      const y=earth(at,x)
      far.drum(point(at,x,y-.29),.83,1.06,1.09,0x909484,14,0x435c62)
      far.drum(point(at,x,y+.51),.056,1.12,1.12,0xbcb8a7,14,0x536e72)
    }
    if ((index+seed)%5===1) for (let i=0;i<6;i++) {
      const d=start+between(3,27), x=side*(14+i*2.6+between(-1,1))
      if (earth(d,x)>.08) cattle(ctx,d,x)
    }
  }
  if (key==='farm') {
    if (!landmark && index%4!==2 && index%7!==4 && (index+seed)%4===1) {
      for (let i=0;i<5;i++) {
        const x=side*(6.65+.36*i),d=start+8+i*2.17,y=earth(d,x)
        if (y<-.08) continue
        box(0xb69753,x,y+.31,d,1.32,.73,1.6)
        for (const band of [-.48,.48]) box(0x745c3b,x,y+.315,d+band,1.34,.75,.044)
      }
    }
    if (index%6===1) for (let i=0;i<3;i++) {
      const x=side*(24+i*4.66), d=start+14+i*1.18
      const y=earth(d,x),h=between(4.9,7.8)
      if (y<0) continue
      far.drum(point(d,x,y-1),h+1,2.23,2.23,0xa6aaa6,10)
      far.drum(point(d,x,y+h),1.38,2.44,.28,0x767773,10)
    }
  }
}
