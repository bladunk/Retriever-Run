import * as T from 'three'
import { expeditionRegions } from './expedition.js'
import { seededRandom, segmentLength } from './trail.js'

// Metres from the chapter marker. The outside bank comes into view before
// each large turn. Low saddles between exposures leave views up the valley.
const origin = expeditionRegions[4].marker
const exposures = [
  [[125, 76, 18], [433, 57, 12]],
  [[295, 70, 22], [595, 94, 16]],
]
const smooth = T.MathUtils.smoothstep

export function bluffHeight(d, side) {
  const at = d-origin
  let height = 0
  for (const [centre, span, rise] of exposures[Number(side>0)]) {
    height += rise*(1-smooth(Math.abs(at-centre)/span,.32,1))
  }
  return height*(.87+.09*Math.cos(at*.16)+.04*Math.sin(d*.49))
}

function face(d, side) {
  return 12.8+3.5*Math.sin(d*.043+side)+1.18*Math.cos(d*.17)+.46*Math.sin(d*.35)
}

export function valleyFloor(d, x, ripple, bend) {
  const side = Math.sign(x)
  const r = Math.abs(x)
  const h = bluffHeight(d,side)
  const open = smooth(h,0,7)
  const bendBar = .5+.5*Math.sin(d*.033+side*1.57)
  const wooded = smooth(bluffHeight(d,-side),.1,6)
  const bar = Math.max(wooded,bendBar)*(1-open)
  const lip = 4.8+4.1*bar+1.18*bend+.46*Math.sin(d*.29)
  const toe = face(d,side)
  const pool = smooth(r,lip-1,lip+4.5)
  const bank = (1-smooth(r,lip,lip+3))*bar
  const slope = smooth(r,toe+5,Math.max(26,toe+11))
  const hill = smooth(r,16,51)*(13+5*Math.sin(d*.034+side)+3*bend)
  const ridge = smooth(r,36,75)*(12+7*Math.cos(d*.012))
  const terrace = wooded*smooth(r,5,10)*(1-smooth(r,10,16))
  const bed = -.37-1.11*pool+.74*bank+.24*bar+ripple+.87*terrace
  return [bed + slope*(2.4+h*.86) + hill + ridge, 1.4+bar*1.47+.36*bend]
}

// One continuous folded surface per exposure, tied to world coordinates at
// both tile ends. Eroded seams vary independently of vertical jointing.
// Each row is [height fraction, retreat, occlusion].
const beds = [
  [0,1.4,.32],[.10,.72,.52],[.22,.43,.84],[.24,.95,.38],
  [.26,-.23,.94],[.40,-.38,1],[.43,.41,.50],[.46,.12,.89],
  [.72,.34,1],[.74,1.18,.54],[.81,.99,.92],[.95,1.26,1],
  [1,2.05,.78],[.80,7,.61],[-.1,10,.46],
]

export function limestone(index, seed, warp) {
  const start = index*segmentLength
  const positions=[], colors=[], uv=[], indices=[], shrubs=[]
  const tint = new T.Color()
  const phase = (seed%997)*.37
  for (const side of [-1,1]) {
    // Never submit the dormant bank or give it a phantom bounding box.
    if (!bluffHeight(start,side) && !bluffHeight(start+segmentLength,side)) continue
    let previous = false
    for (let i=0;i<=segmentLength;i++) {
      const d = start+i
      const h = bluffHeight(d,side)
      const joint = Math.sin(d*.68+phase)+.52*Math.sin(d*1.73)
      const streak = smooth(joint,-.94,.81)
      const top = h+.39*Math.sin(d*1.32+phase)*smooth(h,0,4)
      const base = positions.length/3
      for (let j=0;j<beds.length;j++) {
        const [t, depth, light] = beds[j]
        const wash = Math.sin(d*.21+t*9)+.39*Math.sin(d*.77+t*17)
        const x = face(d,side)+depth*.66+.37*joint+.19*wash+.15*Math.sin(d*1.86+j*3.4)
        const y = -2+(top+1.8)*(t+.018*wash)
        positions.push(side*x,y,start-d)
        uv.push((d-origin)*.22+wash*.017,y*.21+x*.024)
        const moss = j>=12 || j===9 && joint<-.42 || j<3 && joint<-.74
        if (h>3 && i>=3 && i<=27 && moss && (j===12 || j===9) && (i+j)%3===0)
          shrubs.push([side*(x-.32),y,start-d,j===12])
        tint.setHex(moss ? 0x65703f : j<3 ? 0x91826c : j<7 ? 0xc3ab89 : 0xcec4ad)
          .multiplyScalar(light*(.66+.50*streak+.13*wash)).toArray(colors,colors.length)
        if (i && j && (previous || h>0)) {
          const b = base+j, a = b-beds.length
          if (side<0) indices.push(a-1,b-1,b,a-1,b,a)
          else indices.push(a-1,b,b-1,a-1,a,b)
        }
      }
      previous = h>0
    }
  }
  if (!indices.length) return null
  // Fold small pockets of scrub around the actual seam and rim vertices.
  // The botany atlas is already bound to the landmark batch.
  const layers = new Array(positions.length/3).fill(7)
  const random = seededRandom(seed^Math.imul(index,58129))
  for (const [x,y,z,rim] of shrubs) {
    const size = (rim ? 2.4 : 1.1)*(.7+random()*.67)
    const cell = random()<.23 ? 11 : 7
    for (let n=0;n<3;n++) {
      const a = .51+1.01*n+random()*.36
      const base = positions.length/3
      for (const u of [0,.5,1]) for (const v of [0,1]) {
        const along = size*(u-.5)*1.68
        const bend = size*(v*.22-Math.abs(u-.5)*.64)
        positions.push(x+Math.cos(a)*along-Math.sin(a)*bend,y+size*(v*.87-.29),
          z+Math.sin(a)*along+Math.cos(a)*bend)
        uv.push((3+.02+.96*u)*.25,(3-(cell>>2)+.02+.96*v)*.25)
        const k = v ? .96 : .40
        colors.push(k,k,.81*k)
        layers.push(8)
      }
      for (const b of [base,base+2]) indices.push(b,b+2,b+1,b+1,b+2,b+3)
    }
  }
  warp(positions)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setAttribute('fieldLayer',new T.Float32BufferAttribute(layers,1))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

// Group broken talus at the cliff foot and grade downstream to shingle.
// Depth and tilt use the same half-metre grid as the water. Keep the
// innermost fragments outside the compacted shoulder.
export function gravelBars({index,seed,earth,stone,bankPatch,add,branch}) {
  const random = seededRandom(Math.imul(index+371,0x234861)^seed)
  const start = index*segmentLength
  for (const side of [-1,1]) {
    for (let n=0;n<4;n++) {
      const centre = 3+n*7+random()*2.5
      const far = n%2 && bluffHeight(start+centre,side)>3
      const edge = far ? face(start+centre,side)-1 : 4.7+random()*1.42
      for (let k=0;k<(far ? 3 : 9);k++) {
        const z = -centre+(random()-.5)*4
        const x = side*Math.max(4.27,edge+random()*1.68-.9)
        const y = earth(start-z,x)
        const size = far ? 1.35+random()*1.13 : k ? .07+random()*.22 : .47+random()*.43
        if (y<-.65-size*.59 || y>1.8) continue
        const wet = y<-.42
        const color = wet ? 0x796a55 : k%3 ? 0xac9c83 : 0x84786a
        add(far || !k ? bankPatch : stone,color,x,y,z,size*.82,size*(.37+.39*random()),size,
          random()*.38,random()*3.14,side*random()*.33,false,6)
        if (!far && !k && y>.14 && n%2) {
          const top = y+size*.66
          branch(0x59402b,x+side*.86,y-.16,z,x,top,z+.18,.13)
          branch(0x735337,x,top,z+.18,x-side*.66,earth(start-z-.47,x-side*.66)-.05,z+.47,.075)
        }
      }
    }
  }
}
