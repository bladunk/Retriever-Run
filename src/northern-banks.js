import * as T from 'three'
import { escarpment } from './northern-relief.js'
import { seededRandom, segmentLength } from './trail.js'

// Cross section of tilted strata. Each shelf has a recessed, shadowed
// joint and a sunlit lip. Return the back of the crest into the hillside.
const strata = [
  [0,1,.48],[.17,0,.74],[.32,.35,.90],[.34,1.15,.42],
  [.36,-.18,1],[.58,.55,.79],[.59,1.48,.48],[.63,.64,.94],
  [.81,1.15,.84],[.83,2.49,.60],[.95,2.8,.86],[1,3.4,1],[.86,8,.84],[0,18,.5],
]

export function thrustBeds(index,seed,warp) {
  const position=[], color=[], uv=[], indices=[]
  const tint = new T.Color()
  const start = index*segmentLength
  const phase = seed%113
  for (const side of [-1,1]) {
    if (!escarpment(start,side) && !escarpment(start+segmentLength,side)) continue
    let last = 0
    for (let row=0;row<=segmentLength;row++) {
      const d = start+row
      const rise = escarpment(d,side)
      const dip = .077*Math.sin(d*.073+side)
      const joint = Math.sin(d*.41+phase)+.48*Math.sin(d*1.24+phase)
      const toe = 12.9 + 2.8*Math.sin(d*.048) + joint
      for (const [j,[t,depth,light]] of strata.entries()) {
        const fault = Math.cos(d*.91+4*t)+.42*Math.sin(d*2.53-t*8)
        const x = toe+depth+1.48*Math.abs(joint+t*.58)+fault*.39
        const h = -3+rise*(t*(1+.088*joint)+dip*Math.sin(t*Math.PI)+.017*fault)
        const i = position.length/3
        position.push(side*x,h,-row)
        uv.push(.17*d+.14*joint,.18*h+.09*x)
        const snow = h>12 && (j===11 || j===9 && joint<.8 || j===6 && joint<-.32)
        tint.setHex(snow ? 0xe9f5ff : j<2 ? 0x817768 : j<7 ? 0x77767a : 0xa49b90)
          .multiplyScalar(light*(.85+.15*fault+.14*joint)).toArray(color,color.length)
        if (j && row && (rise || last)) {
          const a = i-strata.length
          if (side<0) indices.push(a-1,i-1,i,a-1,i,a)
          else indices.push(a-1,i,i-1,a-1,a,i)
        }
      }
      last = rise
    }
  }
  if (!indices.length) return
  warp(position)
  const rock = new T.BufferGeometry()
  rock.setAttribute('position',new T.Float32BufferAttribute(position,3))
  rock.setAttribute('color',new T.Float32BufferAttribute(color,3))
  rock.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  rock.setAttribute('fieldLayer',new T.Float32BufferAttribute(new Float32Array(position.length/3).fill(7),1))
  rock.setIndex(indices)
  rock.computeVertexNormals()
  return rock
}

const pad = new T.CircleGeometry(1,7).rotateX(-Math.PI/2)
const seedHead = new T.CylinderGeometry(.026,.031,1,5)
const stem = new T.CylinderGeometry(.012,.023,1,3,1,true)

// Detailed edge lives in the existing fading batch. Only plant the local
// waterline and leave space for signs, cabins and encounter banks.
export function strand({key,index,seed,add,earth,waterline,stone,sign,landmark,branch}) {
  const start = index*segmentLength
  const rng = seededRandom(seed^Math.imul(index+73,0x8271b))
  for (const side of [-1,1]) {
    for (let n=0;n<4;n++) {
      const z = 3+n*7+rng()*2
      const d = start+z
      const x = side*(4.6+rng()**2*6)
      if (sign && Math.abs(d-sign.distance)<5 || landmark && Math.abs(d-landmark.distance)<6) continue
      const ground = earth(d,x)
      if (key==='manitoba') {
        if (ground>waterline+.48 || ground<waterline-.82) continue
        for (let i=0;i<9;i++) {
          const px=x+rng()-.5, at=z+2.7*rng()-1.35
          const y=earth(start+at,px)
          if (y<waterline-.21) {
            const r=.09+.14*rng()
            add(pad,i%2 ? 0x657939 : 0x899044,px,waterline+.014+.002*i,-at,r,1,r*.79,0,i)
          } else if (y<waterline+.43) {
            const h=.8+rng()*.86
            add(stem,0x818540,px,y+h*.5,-at,1,h,1)
            add(seedHead,i%3 ? 0x6c462b : 0xc7a35c,px,y+h,-at,1,.17+rng()*.16,1)
          }
        }
      } else if (key==='boreal' && n===1 && ground>-.31) {
        const end = x+side*1.5
        const h = earth(d+3,end)
        if (h>-.39) {
          branch(0x493e2d,x,ground+.06,-z,end,h+.07,-z-3,.24)
          branch(0x74814b,x,ground+.18,-z,end,h+.2,-z-3,.091)
        }
      } else if (Math.abs(ground-waterline)<.63) {
        for (let i=0;i<7;i++) {
          const dx = x+1.7*rng()-.85, at=z+3*rng()-1.5
          const r = .065+.33*rng()**2
          add(stone,i%2 ? 0x887c71 : 0x677378,dx,earth(start+at,dx),-at,r,r*.68,r*1.32,.3,i,0,false,6)
        }
      }
    }
  }
}
