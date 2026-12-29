import { expeditionBlend } from './expedition.js'
import { alpineView } from './alpine-landscape.js'
import { drainage, shoulder } from './trail-margin.js'
import { trailHeight } from './trail.js'

const saturate = value => Math.min(1, Math.max(0, value))
const dome = value => Math.exp(-value * value)

function smooth(x,a,b) {
  const t=saturate((x-a)/(b-a))
  return t*t*(3-2*t)
}

function tidalOpening(d) {
  // Coming out of the first stands, the banks fall away to a wide sound.
  return smooth(d,135,185)*(1-smooth(d,226,289))
}

export function shoreHeight(region, distance, x) {
  const edge = Math.abs(x)
  const side = x < 0 ? 1.2 : 4.7
  const ripple = .10 * Math.sin(distance * .29 + x * .53) + .08 * Math.sin(distance * .11 - x * .51)
  const low = region.water + ripple
  const width = 1.94 + .68 * Math.sin(distance * .061 + side)
  const reach = edge - 5
  const bend = Math.sin(distance * .059 + side + x * .027)
  const outer = saturate((edge - 14) / 45)
  switch (region.kind) {
    case 'tidal': {
      const creek = 11.1 + 5.6 * Math.sin(distance * .026 + side) + 1.25 * Math.sin(distance * .089 - side)
      const backwater = 28 + 6.5 * Math.sin(distance * .036 + side * 1.51)
      const flat = -.32 + ripple * .81 + .19 * Math.sin(x * .36 + distance * .052)
      const fingers = dome((edge - 19 - 4.1 * bend) / 6.6) * (.34 + .26 * Math.sin(distance * .033 - side))
      const pool = tidalOpening(distance) * saturate((edge-4)/3)
      const shoals = .14*Math.sin(distance*.14+x*.45)*Math.cos(x*.26-distance*.06)
      return [flat + shoals + fingers - pool*(1.11+fingers) - (1.08 + .38*bend) * dome((edge - creek) / (4.2 + 1.8*bend)) - .68 * dome((edge - backwater) / 5.5), width * .84]
    }
    case 'swamp': {
      const hummock = dome((edge - 12 - bend * 5) / 3.6) * (1 + .18 * bend)
      const bay = dome((edge - 24 - bend * 7.1) / 8.5)
      return [low + hummock * .82 - bay * .19 + outer * .76 + .17 * Math.sin(x * .48 + distance * .205), width * .78]
    }
    case 'levee': {
      const levee = .95 * dome((edge - 6.9 - bend * 1.1) / 2.12)
      const oxbow = Math.sin(distance*.026+side)
      const drainage = 1.54 * dome((edge - 13.8 - oxbow * 6.4) / (5.3 - 2.5*oxbow))
      const contour = edge + 2.0 * Math.sin(distance * .019 + side) + .94 * Math.sin(distance * .079)
      const bunds = .39 * Math.max(0, Math.cos(contour * .39)) ** 5
      const dry = .25 + .39 * Math.sin(distance * .028 + side)
      return [-.57 + dry + levee - drainage + bunds + ripple * .44 + outer * .50, width * 1.18]
    }
    case 'hardwood': {
      const roots = .25 * Math.sin(edge * .38 + bend) * Math.cos(distance * .048 - side)
      const bank = .54 * dome((edge - 15 - 4.3 * bend) / 6.2)
      const island = dome((edge-8+3*bend)/3.5) * (.25+.36*Math.sin(distance*.079+side))
      return [low + roots + island + bank + outer * .39 + .11, width * (.91+.21*bend)]
    }
    case 'limestone': {
      const inside = .5 + .5 * Math.sin(distance * .039 + (x < 0 ? 0 : Math.PI))
      const run = 9.4 + 4.2 * inside + 1.3 * bend
      const bendWater = .73 * dome((edge - run) / (3.7 + 1.14 * inside))
      const shelf = .83 * dome((edge - 18 + bend * 2.7) / 6)
      const ridge = saturate((edge - 17 - inside * 6) / 33) ** .86
      const spans = 10.2 + 4.1 * Math.cos(distance * .057 + side) + 2.2 * bend
      // The inside bend deposits a low bench. A wooded scarp backs the
      // opposite shore. Keep the channel below both shelves.
      const bench = dome((edge - 7.6 - bend) / 3.6) * inside * 1.63
      // A low gravel lip facing stepped, undercut limestone beds.
      const gravel = dome((edge - 5.8 - 1.25*bend) / 2.4) * (1-inside) * .58
      const scarp = saturate((edge - 13 - inside * 5 - bend * 2) / 5)
      const bluff = scarp * (1 - inside) * (3.3 + .87 * Math.cos(distance * .18))
      const ledge = saturate((edge - 4.4 + bend) / 1.6) * dome((edge - 7) / 2.9) * inside
      return [-.64 + ripple * .64 - bendWater + shelf + ridge * spans + bench + gravel + bluff +
        ledge * (.68 + .33*Math.sin(distance*.14 + bend)), width * (1.07 + inside * .36)]
    }
    case 'field': {
      const wide = saturate((edge-8)/23)
      const shoulder = .42 + 1.3*wide + wide*(1.14*Math.sin(distance*.021+x*.087) + .70*bend)
      const ditch = 1.19*dome((edge-6.7-bend*1.17)/1.41)
      const farmPond = 2.33*dome((edge - 27 - 4*bend)/7.1)*dome(Math.sin(distance*.014+side)*1.85)
      return [shoulder - ditch - farmPond + .34*outer, width * 1.26]
    }
    case 'braids': {
      const bendRun = Math.sin(distance*.018+side)
      const channel = 11.3 + 4.6*bendRun + 1.61*Math.sin(distance*.048-side)
      const branch = 26.4 + 6.8*Math.sin(distance*.014+side*.52)
      const banks = .86*saturate((edge-32)/33) + .52*dome((edge-5.5)/2.5)
      const mainWidth = 4.4 + 1.6*Math.sin(distance*.015+side)
      const braid = .69*dome((edge-channel)/mainWidth) + .58*dome((edge-branch)/6.4)
      const midbar = .36*dome((edge-(channel+branch)*.5)/5.6)*(.65+.35*Math.sin(distance*.063+side))
      const slip = .41*dome((edge-channel-1.37)/2.37)*dome(1.48*Math.sin(distance*.024+side))
      const bar = midbar + slip + .55*dome((edge-channel+3.6*bend)/2.3)*dome(1.9*Math.cos(distance*.053-side))
      return [-.42 + banks - braid + bar + ripple*.48, width * .91]
    }
    case 'dunes': {
      const crest = .5+.5*Math.sin(edge*.107+side+distance*.018+.53*Math.sin(distance*.037))
      const farCrest = .5+.5*Math.cos(x*.059-distance*.013+1.32*bend)
      const grassRidge = 9.7*crest**1.36*saturate((edge-6)/19) + 10.1*outer*farCrest
      const wetMeadow = 1.52*dome((edge-12.2+5.5*bend)/5.7) * (.65+.35*Math.sin(distance*.034+side))
      return [.27 + grassRidge + outer*1.2 - wetMeadow + ripple*.45, width * 1.86]
    }
    case 'pothole': {
      const nearer = dome((edge-12.1-4.5*bend)/7.8)*dome(1.77*Math.sin(distance*.028+side))
      const farther = dome((edge-32-6.1*Math.sin(distance*.019+side))/9.9)*dome(1.39*Math.sin(distance*.021-side))
      const prairie = .37+.52*bend + outer*(2.42+.86*Math.sin(x*.106-distance*.024))
      return [prairie+ripple-2.05*nearer-2.48*farther, width * 1.31]
    }
    case 'slough': {
      const basin = 16.5+7.1*Math.sin(distance*.023+side)+2.7*bend
      const open = dome((edge-basin)/(11.6+3.1*bend))*dome(1.18*Math.sin(distance*.035+side+x*.019))
      const spit = 1.05*dome((edge-18.9-5.1*bend)/3.3)*dome(Math.sin(distance*.043)*1.83)
      return [.04 + ripple*.65 - 1.87*open + spit + outer*(2.40+.89*bend), width * 1.34]
    }
    case 'lacustrine': {
      const opening = 22 + 7.1*Math.sin(distance*.014+side)
      const lagoon = dome((edge-opening)/(16.8+4.2*bend))*dome(.97*Math.cos(distance*.037-side))
      const reedIsland = dome((edge-15.1-4.8*bend)/4.2) * dome(1.6*Math.sin(distance*.028+side))
      const channel = dome((edge-9.4-4.2*bend)/4.6)*dome(1.5*Math.sin(distance*.046+side))
      return [.17 - 1.94*lagoon - 1.09*channel + 1.23*reedIsland + .25*outer + ripple*.48, width*1.2]
    }
    case 'parkland': {
      const roll = .5+.5*Math.cos(x*.093+distance*.025+1.1*bend)
      const hill = 7.1*roll**1.34*saturate((edge-7.6)/16) + outer*(1.8+1.4*bend)
      const kettle = 2.64*dome((edge-12.8-3.8*bend)/5.5)*dome(1.47*Math.sin(distance*.032+side))
      return [.22 + hill - kettle + ripple*.51, width*1.22]
    }
    case 'boreal': {
      const basin = 2.78*dome((edge-18.2-6.7*Math.sin(distance*.022+side))/8.7)*dome(1.32*Math.sin(distance*.018+side))
      const shelf = .45*Math.sin(edge*.44-distance*.092)+.65*bend
      const shield = outer*(5.1+2.6*Math.cos(distance*.028-x*.051))
      return [.57 + shelf + shield - basin, width*1.28]
    }
    case 'foothills': {
      const shoulder = saturate((edge-13)/46)**1.05 * (11 + 6*Math.sin(distance*.022+side) + 3*bend)
      const bendRun = 9.8 + 4.7*Math.sin(distance*.035+side)
      const river = 1.62*dome((edge-bendRun)/4.3)
      const bar = .68*dome((edge-15.4+bend*2.8)/4.3) * Math.max(0,bend)
      const talus = .34*Math.sin(edge*.33-distance*.110)+.18*Math.cos(x*.78+distance*.034)
      return [.32 + shoulder - river + bar + talus, width*1.4]
    }
    default: {
      const {from,to,blend} = alpineView(distance)
      const ridge = from.ridge+(to.ridge-from.ridge)*blend
      const inlet = 18.4+7.1*Math.sin(distance*.019+side)+ridge*6
      const lake = 1.66*dome((edge-inlet)/11.3)
      const bank = .73*dome((edge-6.7+bend*1.2)/2.92)
      const slopes = saturate((edge-19.5-4.1*bend)/39)**1.34*(11.7+7.4*Math.cos(distance*.021+side)+1.5*Math.sin(edge*.21+distance*.081))
      const escarpment = .53*Math.sin(edge*.25-distance*.123) * Math.cos(x*.062 + side)
      const cut = saturate((edge-13)/16)
      const crest = 2.4*Math.sin(distance*.112+x*.32+Math.sin(distance*.033))
        + 1.43*Math.sin(distance*.204-x*.57)+.59*Math.sin(distance*.61+edge*.45)
      const spur = slopes*(1+ridge*.81)+cut*(1.16+ridge)*crest
      const outwash = ridge<0 ? -ridge*3.7*dome((edge-11.3+3*bend)/4) : 0
      return [-.02 + spur + bank - lake + escarpment + outwash, width*1.29]
    }
  }
}

export function vegetationPocket(kind, distance, x) {
  const side = Math.sign(x)
  const seed = side < 0 ? .73 : 3.6
  const patch = .55 * Math.sin(distance * .085 + x * .021 + seed) + .38 * Math.cos(distance * .047 - x * .27)
  const grove = ['swamp', 'hardwood', 'parkland', 'boreal', 'foothills', 'alpine'].includes(kind)
  return grove ? patch + .20 : patch
}


export function terrainElevation(distance, x, zone = expeditionBlend(distance), margin) {
  const edge = Math.abs(x)
  const floor = trailHeight(distance, x) - .008
  if (edge <= 3.08) return floor
  let [basin, width] = shoreHeight(zone.from, distance, x)
  if (zone.from !== zone.to) {
    const [to, toWidth] = shoreHeight(zone.to, distance, x)
    basin += (to - basin) * zone.blend
    width += (toWidth - width) * zone.blend
  }
  let shoulderHeight = 0
  if (edge < 10) {
    margin ??= shoulder(distance, Math.sign(x), zone)
    const cut = drainage(distance, x)
    const lip = saturate((edge - 3.08) / 1.65)
    const taper = saturate((10 - edge) / 4.8)
    // Slow rolls persist through the bank. A cut can carry the actual
    // waterline closer, but never raises or lowers the collision floor.
    width *= 1 + taper * (.26*margin.pocket - .25*cut)
    shoulderHeight = lip*lip*(3-2*lip) * taper * margin.rise *
      (.35 - .67*margin.roll + .31*margin.pocket - 1.22*cut)
  }
  const t = saturate((edge - 3.08) / width)
  const strand = 1-saturate(Math.abs(basin+.55)/.73)
  const inlet = .17*Math.sin(x*1.09+distance*.49+Math.sin(distance*.28)) +
    .082*Math.sin(distance*.94-x*.76) + .055*Math.cos(x*2.49+distance*1.67)
  return floor + shoulderHeight + (basin + inlet*(.4+.83*strand) - floor) * t*t*(3 - 2*t)
}
