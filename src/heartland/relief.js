// Distances and heights in metres. Sample in route coordinates, including
// in the transition zones. The common bank code blends into the lane crown.
const bell = x => Math.exp(-x*x)
const ramp = x => Math.max(0, Math.min(1,x))
const {sin, cos} = Math

export function plainsHeight(kind, d, x, width, ripple, bend, side) {
  const r = Math.abs(x)
  const outer = ramp((r-14)/45)
  switch (kind) {
    case 'field': {
      const wide = ramp((r-8)/23)
      const rise = .42 + wide*(1.3 + 1.14*sin(d*.021+x*.087) + .70*bend)
      const ditch = 1.19*bell((r-6.7-bend*1.17)/1.41)
      const pond = 2.33*bell((r-27-4*bend)/7.1)*bell(sin(d*.014+side)*1.85)
      // A gravel approach crosses the ditch at intervals. Stay clear of
      // the limestone transition, including both copies of its seam.
      const inland = ramp((d-3210)/70)
      const drive = fieldEntrance(d,x)
      return [rise-ditch-pond+.34*outer + inland*(ditch*drive + outer*(1.35+1.14*cos(.031*d+side))), width*1.26]
    }
    case 'braids': {
      // Long lens-shaped bars. Overlapping threads periodically coalesce
      // at the valley opening, with a dry bench for the gallery beyond.
      const open = valleyOpening(d)
      const thread = 10 + 4.4*sin(.024*d+side) + 1.3*bend
      const fork = 24 + 7.4*sin(.019*d-side) + 3*bend
      const bars = .51*bell((r-thread-6-bend*2)/4.1)*(.68+.32*sin(d*.067+side))
        + .44*bell((r-31+5*bend)/6)*bell(1.6*sin(.039*d-side))
      const flow = .62*bell((r-thread)/(4.5+2*open)) + .51*bell((r-fork)/6.7)
      const bank = .48*bell((r-5.1)/1.63) + ramp((r-29-7*open)/20)*(1.26+.31*bend)
      const bed = -.46 + bank-flow+bars+.53*ripple-.21*open
      // A translating point bar intercepts one thread at a time. Use a
      // crest elevation so the deep part of the channel cannot swallow it.
      const run = d-4284+(x>0 ? -16 : 11)
      const spine = 11.1+run*.118+1.55*sin(run*.081+side)
      const island = -.17+.38*ripple-((r-spine)/5.6)**2-(run/42)**2
      return [Math.max(bed,island), width*(.83-.2*open)]
    }
    case 'dunes': {
      // Oblique grass ridges separated by broad, sometimes flooded swales.
      // The low toe retreats to show the next two overlapping backs.
      const wave = sin(.085*r+.027*d+side+.77*sin(.032*d-.042*x))
      const back = cos(.057*x-.017*d+1.08*bend+.37*cos(.103*d+.07*x))
      const toe = (.5+.5*wave)**1.35 * (5.6+1.85*sin(d*.023-side))
      const crest = (4.9+4.3*back)*outer
      const swale = bell((r-14+5*bend)/8)*bell(1.68*sin(.024*d+side))
      return [.25 + ramp((r-5)/23)*toe + crest - swale*2.28 + ripple*.45, width*1.56]
    }
    case 'pothole': {
      const bowl = bell((r-12-5*bend)/(7+1.8*sin(d*.083)))*bell(1.66*sin(d*.029+side+x*.026))
      const lobe = bell((r-25-8*cos(d*.034+side))/10)*bell(1.75*sin(d*.046-side))
      const ridge = .43+.47*bend + outer*(3.6+1.2*sin(x*.106-d*.024))
      return [ridge+ripple-2.23*bowl-2.58*lobe, width*1.16]
    }
    case 'slough': {
      const basin = 20+6*sin(d*.023+side)+3*bend
      const open = bell((r-basin)/(16.7+3*bend))*bell(.91*sin(d*.031+side+x*.022))
      const spit = 1.48*bell((r-19-6*bend)/4.9)*bell(sin(d*.043)*1.83)
      const headland = .95*bell((r-8)/6)*bell(2*sin(d*.035-side))
      return [.08 + ripple*.72 - 2.19*open + spit + headland + outer*(2.16+.89*bend), width*1.12]
    }
  }
}

export const valleyOpening = d => bell((d-4240)/98)
export const fieldEntrance = (d,x) => bell(12*sin(d*.020+Math.sign(x)*.86))

// Work in the existing vertex colour buffer. The soil atlas and weather
// still supply grain, roughness, wetness and moving illumination.
export function plainsTint(tint, paint, surface, d, x, y) {
  const r = Math.abs(x)
  if (r < 3.2 || surface < 5 || surface >= 10) return
  const patch = sin(.137*x+.084*d)+.61*cos(.48*x-.147*d)+.32*sin(.77*d+.58*x)
  const edge = ramp((r-3.35+.48*patch)/2.8)
  function wash(hex, amount) {
    tint.lerp(paint.setHex(hex),edge*ramp(amount))
  }
  if (surface < 6) {
    const weight = (6-surface)*ramp((d-3210)/70)
    wash(0x808746,weight*(.52+.25*patch))
    wash(0xc7b18b,weight*fieldEntrance(d,x)*ramp((17-r)/5))
  }
  const bar = 1-Math.abs(surface-6)
  if (bar>0) wash(0xe5ce9f,bar*ramp((.12-y)/.38))
  const dune = 1-Math.abs(surface-7)
  if (dune>0) {
    wash(0x688440,dune*(.84+.21*patch))
    wash(0xc5a853,dune*ramp(.24+.26*patch+.035*y))
    wash(0xe2cb99,dune*ramp((patch-1.05)*2)*ramp((y-1.4)/1.5))
  }
  if (surface>7) {
    const weight = Math.min(1,surface-7,10-surface)
    wash(0x8f9847,weight*ramp(9-surface)*(.73+.19*patch))
    wash(0x65806a,weight*ramp(surface-8)*(.81+.13*patch))
    wash(0xa48a6a,weight*ramp((-.06-y+.075*patch)/.26))
  }
}
