import { speedAtTime } from './difficulty.js'
import { placeOnTrail } from './trail.js'
import { terrainElevation } from './landforms.js'
import { fieldSpecies } from './wildlife-catalog.js'

const defaultApproach = [61, 27]
const approaches = {
  deer: [61, 89], pheasant: [58, 55], goose: [82, 135], duck: [66, 57],
  crane: [102, 100], raptor: [88, 110], moose: [70, 58],
}
const flightProfiles = {
  duck: [5.4, .83, 11.0], teal: [8.3, .64, 13], diver: [6.3, .68, 10.8],
  'crest-diver': [6.7, .67, 11.4], crest: [6.1, .74, 11.2],
  spoon: [5.8, .72, 11.8], pintail: [5.2, .78, 12.5], merganser: [6.0, .70, 13.6],
  goose: [3.4, .69, 13.5], crane: [2.4, .75, 13.8], raptor: [2.25, .65, 12],
  wader: [2.75, .68, 9.4],
}
const individualBeats = { mallard: 5.6, goldeneye: 7.4, bufflehead: 8.0, 'blue-teal': 8.1,
  'green-teal': 8.65, 'wood-duck': 6.05, 'canada-goose': 3.35, 'snow-goose':3.82, 'ross-goose':4.1, canvasback:6.15, heron:2.18, 'cackling-goose': 3.85 }
export const encounterApproach = species => approaches[fieldSpecies[species]?.family] ?? (fieldSpecies[species] && flightProfiles[fieldSpecies[species].family] ? approaches.duck : defaultApproach)

const tau = 2*Math.PI
const smooth = (value, start, end) => {
  const t = Math.max(0,Math.min(1,(value-start)/(end-start)))
  return t*t*(3-2*t)
}
const move = (time, speed, ramp) => speed*(time-ramp*(1-Math.exp(-time/ramp)))
const bankLimit = (side, lateral) => side*Math.max(4.82,side*lateral)
const before = {}, after = {}
const motionYaw = (distance,lateral,ahead,nextLateral) => {
  placeOnTrail(before,distance,lateral,distance)
  placeOnTrail(after,distance+ahead,nextLateral,distance)
  return Math.atan2(before.x-after.x,before.z-after.z)
}
const current = {}, next = {}
const interval = .035

function pheasant(time, path) {
  path.along = .7*time + move(time,17.3,.36)
  path.side = -.85*smooth(time,.02,.62) + move(Math.max(0,time-.65),5.1,.43)
  // Keep the first rising strokes above the bank's inside edge. The
  // grounded concealment, launch time, vertical curve and departure stay
  // intact; heading still follows the revised presentation trajectory.
  path.side -= .68 * smooth(time,.14,.49) * (1 - smooth(time,1.05,1.78))
  path.lift = .06*Math.sin(time*9)*Math.exp(-4*time) +
    2.18*(1-Math.exp(-time*3.4)) + .70*Math.min(time,1.28) - .31*Math.max(0,time-1.48)
}

function waterDeparture(time, path, speed, diving) {
  path.along = time*.4 + move(time,speed,diving ? .76 : .38)
  path.side = move(time,2.35,.65)
  const running = Math.max(0,time-(diving ? .42 : .12))
  path.lift = 2.18*(1-Math.exp(-running*1.46)) + .52*Math.min(running,2)
}

function airborne(time, path, speed, bend, seed) {
  path.along = time*speed
  path.side = time*bend + .75*Math.sin(time*.67+seed)
  path.lift = .51*Math.sin(time*.66+seed) + .23*Math.sin(time*.33)
}

function heading(event, out, side, path, future) {
  const lateral = out.lateral+side*(future.side-path.side)
  out.yaw = motionYaw(event.distance+out.along,out.lateral,future.along-path.along,
    event.migration ? lateral : bankLimit(side,lateral))
}

export function encounterPose(event, animal, ahead, elapsed, unit, out) {
  const side = Math.sign(event.lateral)
  const group = unit > 0 ? Math.ceil(unit/2) : 0
  const formation = unit % 2 ? 1 : -1
  const speed = speedAtTime(event.previewElapsed ?? elapsed)
  ahead -= (event.previewClock ?? 0)*speed
  const seed = (event.seed % 1619)*.019 + unit*1.93
  const { family, size } = animal
  out.offset = group*formation*(family === 'crane' ? 1.9 : family === 'goose' ? 1.34 : .78)
  out.along = group*(flightProfiles[family] ? -1.82 : .83)
  out.height = event.height
  out.lateral = bankLimit(side,event.lateral+out.offset)
  out.yaw = side*-.71
  out.roll = out.pitch = out.wing = out.tip = out.gait = out.stride = 0
  out.fold = 1
  out.bounce = out.elbow = out.wake = out.splash = out.alert = 0
  out.neck = 0
  out.surface = event.kind === 'bank' ? event.height + .14 : event.height
  out.cadence = 1
  out.rig = 'Idle'
  out.state = 'rest'
  out.draw = true

  if (family === 'pheasant') {
    const age = (40-ahead)/speed
    const t = Math.max(0,age)
    pheasant(t,current)
    pheasant(t+interval,next)
    out.along += current.along
    out.lateral = bankLimit(side,out.lateral+side*current.side)
    const ground = event.kind === 'studio' ? event.height : terrainElevation(event.distance,event.lateral)
    out.height = ground + size*.25 + Math.max(0,current.lift)
    out.fold = 1-smooth(age,-.035,.105)
    out.draw = t < 3.45
    if (age < 0) {
      out.yaw = motionYaw(event.distance,out.lateral,1,out.lateral+side*.41)
      out.pitch = -.13*smooth(age,-.31,-.05)
      out.height -= size*.054*smooth(age,-.31,-.05)
      return out
    }
    heading(event,out,side,current,next)
    out.pitch = Math.min(.72,Math.atan2(next.lift-current.lift,Math.max(.085,Math.hypot(next.along-current.along,next.side-current.side))))
    out.roll = side*(-.22*smooth(t,.12,.36)*(1-smooth(t,.49,.76)) + .26*smooth(t,.69,.96)*(1-smooth(t,1.2,1.63)))
    const glide = smooth(t,.99,1.19)*(1-smooth(t,1.81,2.06))
    const phase = tau*(6.15*t+.35*(1-Math.exp(-3.7*t)))
    out.wing = (.11 + .97*Math.sin(phase))*(1-glide) + glide*.06
    out.elbow = .34*(1-glide)*(.5+.5*Math.cos(phase))
    out.tip = .45*Math.sin(phase-1.1)*(1-glide) - .13
    out.gait = smooth(t,.06,.36)
    out.rig = glide > .72 ? 'Glide' : 'Fly'
    out.state = t < .36 ? 'takeoff' : glide > .72 ? 'glide' : 'powered'
    return out
  }

  if (family === 'deer' || family === 'moose' || family === 'alligator') {
    const trigger = family === 'deer' ? 41 : family === 'moose' ? 50 : 30
    const t = Math.max(0,(trigger-ahead)/speed)
    const pace = family === 'deer' ? 12.9 : family === 'moose' ? 3.65 : 1.02
    const spread = family === 'deer' ? 4.8 : 1.20
    const start = out.lateral
    out.along += move(t,pace,.42)
    out.lateral = bankLimit(side,start+side*move(t,spread,.93))
    const stride = out.along/(family === 'deer' ? 3.7 : family === 'moose' ? 1.92 : .85)
    out.alert = smooth(trigger-ahead,-10,0)
    out.stride = stride
    out.gait = smooth(t,0,.53)
    out.rig = t > .03 ? family === 'deer' ? 'Gallop' : 'Walk' : family === 'deer' ? 'Eating' : 'Idle'
    out.state = t > .03 ? 'ground' : 'rest'
    out.yaw = motionYaw(event.distance+out.along,out.lateral,
      move(t+interval,pace,.42)-move(t,pace,.42),bankLimit(side,start+side*move(t+interval,spread,.93)))
    out.bounce = (family === 'deer' ? .095 : family === 'alligator' ? 0 : .021)*out.gait*Math.max(0,Math.sin(stride*tau))
    out.height = (event.kind === 'studio' ? event.height : terrainElevation(event.distance+out.along,out.lateral)) + out.bounce
    if (family === 'alligator') {
      if (event.kind === 'studio') out.surface = .30
      // Float at eye level in deeper water, then follow the bank when it rises.
      out.height = Math.max(out.height,out.surface-size*.157+.009*Math.sin(elapsed*2))
      out.wake = smooth(out.surface-out.height,.06,.29)*(.32+.68*out.gait)
      out.yaw += out.gait*.055*Math.sin(stride*tau)
    }
    return out
  }

  const [beats, amplitude, velocity] = flightProfiles[family]
  const wading = family === 'wader' && (event.kind === 'bank'||event.kind === 'water')
  const fromWater = event.kind === 'water'||wading
  const trigger = fromWater ? (animal.id === 'mallard' ? 28 : animal.id==='heron' ? 31 : 24)
    - group*1.4 - (unit ? .73*Math.sin(seed) : 0) : event.migration ? 93 : 62
  const age = (trigger-ahead)/speed
  // Keep the leader's discovery track. Let trailers lag, drift and close up.
  if (unit && !event.migration) {
    const drift = .22*Math.sin(age*.83+seed)
    out.lateral = bankLimit(side,out.lateral+drift)
    out.along += .46*Math.cos(seed)+drift
    if (!fromWater) out.height += .52*Math.sin(seed+age*.51)
  }
  const t = Math.max(0,age)
  if (event.migration) {
    const flock = Math.floor(unit/13)
    const member = unit%13
    out.along = flock*19 - 12 - Math.ceil(member/2)*(2.1+flock*.14) + .81*Math.sin(unit*4.2)
    out.lateral = event.lateral + (member % 2 ? -1:1)*Math.ceil(member/2)*1.32 + flock*5.6 + 1.6*Math.sin(unit*1.7)
    if (member>0) {
      const drift = Math.sin(.59*age+member+flock)
      out.lateral += drift*.28
      out.along -= member===12 ? 1.65*(1-Math.cos(age*.59)) : drift*.24
    }
    out.height += flock*3.75 + Math.sin(unit*1.41)*.73
  }
  if (fromWater) {
    const diver = family.includes('diver') || family === 'merganser'
    waterDeparture(t,current,velocity,diver)
    waterDeparture(t+interval,next,velocity,diver)
    out.height = out.surface + size*(wading ? .332 : diver ? .052 : .075) + current.lift
    out.fold = 1-smooth(t,0,.19)
    out.gait = smooth(t,diver ? .39 : .14,diver ? .78 : .53)
    out.state = age < 0 ? 'swim' : t < .48 ? 'takeoff' : 'powered'
    out.wake = 1-smooth(t,diver ? .42 : .12,diver ? .7 : .48)
    out.splash = smooth(t,0,.12)*out.wake
    if (age < 0) {
      // Approach the launch point at paddling speed. A subset settle on
      // the water first. The last metre uses the same tangent at contact.
      out.yaw = motionYaw(event.distance,out.lateral,1,out.lateral)
      if (wading) {
        out.state = 'wade'
        out.rig = 'Idle'
        out.yaw += side*.57*smooth(-age,0,.55)
        out.pitch = -.075*smooth(Math.sin(elapsed*2.2+seed),.3,1)*smooth(-age,0,.6)
        out.neck = (.16+.31*Math.sin(elapsed*2.2+seed))*smooth(-age,0,.52)
        out.wake = .45+.55*smooth(age,-.4,0)
        return out
      }
      const arriving = event.seed%3===1 && event.distance>70
      const approach = arriving ? Math.max(0, -age-1.05) : 0
      const flare = smooth(approach,0,.44)
      out.along += .4*age - move(approach,velocity*.55,.64)
      out.height += .013*Math.sin(age*3.4+seed)*smooth(-age,0,.22)*(1-flare)+approach*.92*flare
      out.pitch = flare*(.11+.23*(1-smooth(approach,.4,1.3)))
      out.roll = .045*Math.sin(age*3+seed)*smooth(-age,0,.22)
      out.neck = .16*(1-flare)*smooth(-age,0,.35)
      out.fold = 1-flare
      out.wing = .38+.32*Math.sin(age*beats*tau+seed)
      out.tip = -.16
      out.wake = 1-smooth(approach,0,.15)
      if(arriving) out.splash = 1-smooth(Math.abs(age+1.05),0,.27)
      if(approach>0) {
        out.state = 'landing'
        out.rig = 'Glide'
      }
      return out
    }
  } else {
    const bend = event.migration ? -4.7 : family === 'raptor' ? 3.9 : family === 'goose' ? 1.13 : 1.76
    airborne(age,current,velocity,bend,seed*.09)
    airborne(age+interval,next,velocity,bend,seed*.09)
    out.height += current.lift + (family === 'raptor' ? 4.1 : family === 'crane' && !event.migration ? 3.3 : 0)
    out.state = 'powered'
    out.fold = 0
    out.gait = 1
  }
  out.along += current.along
  out.lateral += side*current.side
  if (!event.migration) out.lateral = bankLimit(side,out.lateral)
  heading(event,out,side,current,next)
  out.roll = side*(family === 'raptor' ? .38 : .17)*Math.sin(t*.77 + unit*.028)
  out.pitch = Math.atan2(next.lift-current.lift,Math.max(.14,next.along-current.along))*.64
  const glide = fromWater ? 0 : family === 'raptor' ? .98*smooth(Math.cos(t*.62+seed*.09),-.78,-.22)
    : (family === 'goose' || family === 'crane' ? .91 : .42)*smooth(Math.sin(t*.78 + seed*.37),.5,.93)
  const cadence = (individualBeats[animal.id] ?? beats)*(1+.07*Math.cos(seed))
  const phase = tau*cadence*age + seed
  // Quicker power stroke and delayed primaries. The leader's track and
  // discovery sample are independent of these wing and body rotations.
  const broadWing = family === 'goose' || family === 'crane' || family === 'raptor'
  const stroke = phase + (broadWing ? .23 : .17)*Math.sin(phase)
  out.elbow = (broadWing ? .29 : .41)*(.5+.5*Math.cos(stroke-.42))*(1-glide)
  out.wing = (Math.sin(stroke)*amplitude + .10)*(1-glide) + glide*.055
  // Longer outer primaries flex behind the wrist on the recovery
  // stroke and flatten in a glide. No change to the encounter track.
  const flex = broadWing ? .51 : .36
  const lag = broadWing ? 1.22 : .91
  out.tip = (Math.sin(stroke-lag)*flex - .074*Math.cos(2*stroke))*(1-glide) - .09 + .06*glide
  out.pitch += .024*Math.cos(stroke-.55)*(1-glide)
  if (fromWater) out.pitch *= smooth(t,0,.1)
  out.roll += (.035+.047*glide)*Math.sin(age*1.6+seed)
  if (fromWater) out.roll *= smooth(t,0,.23)
  out.rig = glide > .68 ? 'Glide' : 'Fly'
  if (out.rig === 'Glide') out.state = 'glide'
  out.cadence = cadence
  return out
}
