// Original botanical cutouts baked in a development browser. Never run in a hunt.
import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
const browser=await chromium.launch({executablePath:process.env.RETRIEVER_CHROMIUM})
try {
  const page=await browser.newPage()
  const atlas=await page.evaluate(()=>{
    let seed=157798
    const r=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
    const sheet=document.createElement('canvas')
    sheet.width=sheet.height=2048
    const c=sheet.getContext('2d')
    const ink=(h,s,l)=>'hsl('+h+' '+s+'% '+l+'%)'
    function stroke(x,y,u,v,w,color) {
      c.beginPath(); c.moveTo(x,y); c.lineTo(u,v)
      c.lineWidth=w; c.strokeStyle=color; c.stroke()
    }
    function dab(x,y,a,b,tilt,color) {
      c.beginPath(); c.ellipse(x,y,a,b,tilt,0,7); c.fillStyle=color; c.fill()
    }
    function spruce(x,y,h,frost) {
      const sway=(r()-.5)*h*.09
      stroke(x,y,x+sway,y-h,h*.023,'#352b21')
      for(let n=0;n<94;n++) {
        const t=n/96
        const side=n%2?1:-1
        const base=y-h*(.16+t*.84)
        const bx=x+t*sway
        const length=side*(.07+r()*.165)*h*(1.07-t)**.78
        const dip=(.12+r()*.56-t*.33)
        const color=ink(155,16,11+r()*13+t*9)
        stroke(bx,base,bx+length,base+Math.abs(length)*dip,h*.007,color)
        for(let k=0;k<24;k++) {
          const a=k/24,px=bx+length*a,py=base+Math.abs(length)*dip*a
          const size=h*(.01+.042*r())*(1.28-.7*t)
          const angle=r()*.6
          stroke(px,py,px+side*size*.55,py+size*(1-angle),h*.009,ink(150+r()*25,17,11+19*r()+11*a))
          if(frost && r()>.46) dab(px,py-h*.008,size*.56,size*.21,dip*side,ink(207,22,48+29*r()))
        }
      }
    }
    // Grow into the available sky instead of clipping a rectangular hedge.
    function grove(x,y,h,hue) {
      h=Math.min(h, (Math.min(x,512-x)-11)/.51, 422)
      const lean=(r()-.5)*.11
      stroke(x,y,x,y-h*.87,4,'#403728')
      for(let k=0;k<58;k++) {
        const arm=((r()-.5)*.64+lean)*h
        const top=h*(.35+r()*.59)-Math.abs(arm)*.51
        const lit=(r()-.5)*15-13*arm/h
        stroke(x,y-h*.25,x+arm,y-top,1.9,'#433725')
        for(let j=0;j<84;j++) {
          const a=r()*6.283,b=Math.sqrt(r()),dy=Math.sin(a)*b
          const light=13+15*r()-11*dy+top/h*17+lit
          dab(x+arm+h*.114*Math.cos(a)*b,y-top+h*.121*dy,h*.012,h*.007,a,ink(hue+r()*14,22+r()*30,light))
        }
      }
    }
    for(let slot=0;slot<16;slot++) {
      c.save()
      c.translate(slot%4*512,Math.floor(slot/4)*512)
      c.beginPath(); c.rect(8,8,496,496); c.clip()
      if(slot<4) {
        for(let i=0;i<14;i++) {
          const x=32+r()*448, h=Math.min((.43+.57*Math.sin(x*.0061))*(153+r()*309), (Math.min(x,512-x)-13)*2.9)
          if(slot<2) spruce(x,505,h,slot===1)
          else grove(x,505,h,slot===2?35:75)
        }
      } else if(slot===7 || slot===11) {
        for(let i=0;i<15;i++) grove(46+r()*420,507,94+r()*256,slot===7?74:24)
      } else if(slot<12) {
        const hue=[47,68,39,0,99,67,44][slot-4]
        for(let i=0;i<492;i++) {
          const x=93+r()*326, y=500-r()*22
          const w=(x-256)/215
          const length=(.17+.79*r()**2)*(1-.54*w*w)*422*(.75+.21*Math.sin(x*.052+slot))
          const bend=(w*.24+(r()-.5)*.77)*length
          const light=16+32*r()+length*.029
          const tone=ink(hue+r()*14,24+23*r(),light)
          const ex=x+bend*.72,ey=y-length
          c.beginPath(); c.moveTo(x-3,y)
          c.quadraticCurveTo(x+bend*.26-3,y-length*.73,ex,ey)
          c.quadraticCurveTo(x+bend*.26+2,y-length*.71,x+2,y)
          c.fillStyle=tone; c.fill()
          if(i%18===0 && slot===5) stroke(ex,ey,ex+bend*.16,ey-38,7,'#552e17')
          else if(i%5===0 && slot!==8 && slot!==5)
            for(let k=0;k<14;k++) dab(ex+(r()-.5)*8+bend*k*.009,ey-k*2,1.6,4,bend*.005,ink(42,46,49+r()*30))
          if(slot===8) for(let k=0;k<10;k++) dab(ex+(r()-.5)*30,ey+k*4,10,5,r()*4,tone)
        }
      } else {
        // Riprap, fallen leaves, pine duff, broken shale. Cast individual
        // shadows into the cutout, with sunlit facets on the uphill side.
        for(let k=0;k<(slot===13?75:175);k++) {
          const a=r()*6.28,d=Math.sqrt(r())*213
          const x=256+Math.cos(a)*d,y=256+Math.sin(a)*d
          const radius=(.8+10*r()**3)*(1.3-d/320)
          const t=r()*3.14,h=[32,23,36,207][slot-12]
          const b=radius*[.77,.46,.09,.59][slot-12]
          dab(x+2,y+2,radius+1,b+.9,t,'#372f26')
          dab(x,y,radius,b,t,ink(h+r()*24,slot===13?58:13,26+r()*36))
          dab(x-1,y-2,radius*.66,b*.51,t,ink(h+12,slot===13?58:13,43+r()*32))
        }
      }
      c.globalCompositeOperation='source-atop'
      const shade=c.createLinearGradient(0,120,0,500)
      shade.addColorStop(0,'rgba(255,235,181,.06)')
      shade.addColorStop(1,'rgba(20,25,15,'+(slot<12?.55:.03)+')')
      c.fillStyle=shade; c.fillRect(0,0,512,512)
      c.restore()
    }
    return sheet.toDataURL('image/webp',.93).split(',')[1]
  })
  await writeFile('src/assets/environment/untamed-botany.webp',Buffer.from(atlas,'base64'))
} finally { await browser.close() }
