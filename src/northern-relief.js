import { expeditionRegions, migrationDuration } from './expedition.js'
import { distanceAtTime, masteryDirector } from './difficulty.js'

const marsh = expeditionRegions[10].marker
const forest = expeditionRegions[12].marker
const front = expeditionRegions[13].marker
const divide = expeditionRegions[14].marker
const endless = distanceAtTime(migrationDuration, masteryDirector)

function reach(d, centre, radius) {
  const v = Math.min(1,Math.max(0,2.1*(1-Math.abs(d-centre)/radius)))
  return v*v*(3-2*v)
}

// The far shore is still on the terrain grid. Stagger the two banks so the
// path leaves solid ground on one side at the widest part of each basin.
export function lakeOpening(kind,d,side) {
  switch (kind) {
    case 'lacustrine':
      return reach(d,marsh+(side>0 ? 398 : 657),185)
    case 'boreal':
      return reach(d,forest+(side>0 ? 427 : 590),142)
    case 'alpine': {
      const lake = reach(d,divide+(side>0 ? 327 : 785),side>0 ? 186 : 135)
      // The nine historic climates cycle every 5130 m. Hydrography runs
      // independently, with successive tarns alternating valley sides.
      const phase = (d-endless+300)%1370
      return Math.max(lake,d<endless ? 0 : reach(phase,side>0 ? 528 : 1120,219))
    }
    default: return 0
  }
}

export function escarpment(d,side) {
  if (d<divide) return side<0 ? 16*reach(d,front+535,118) : 0
  if (d<endless) return side<0 ? 26*reach(d,divide+287,132) : 31*reach(d,divide+623,112)
  const phase = (d-endless)%1810
  return (side>0 ? 24*reach(phase,870,158) : 33*reach(phase,1475,128))
}

// Interpolate from a shallow gravel shelf to a blue basin and back out
// to an irregular spit. Use identical weights at both copies of a seam.
export function flood(kind,d,x,height,width,bend) {
  const edge = Math.abs(x)
  const open = lakeOpening(kind,d,Math.sign(x))
  const edgeOfBank = 4.4+.68*bend+.43*Math.sin(d*.16)
  const shelf = Math.min(1,Math.max(0,(edge-edgeOfBank)*.27))
  const wet = open*Math.min(1,Math.max(0,(64+7*bend-edge)/17))
  const bed = -.59-.96*shelf+.13*Math.cos(d*.18+x*.49)
  return [height+(bed-height)*wet,width+wet*(1.64-width)]
}
