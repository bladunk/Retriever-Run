// One connected, ridged stem and swept branch sections. All dimensions are
// fractions of mature height. Bake once per template, never during animation.
export function growTree({kind, form, compact, conifer, spread, top, bark, foliage,
  random, vertex, indices, spray, crownCluster}) {
  const swamp = kind === 'cypress'
  const flood = swamp || kind === 'tupelo'
  const pale = kind === 'aspen' || kind === 'birch'
  const oak = kind.endsWith('Oak') || kind === 'oak'
  const willow = kind === 'willow'
  const radius = (swamp ? .038 : flood ? .035 : pale ? .016 : conifer ? .022 : oak ? .034 : .026) * (form ? 1.10 : .95)
  const tau = 2*Math.PI
  const phase = random()*tau
  const line = []
  // Fluting is strongest at the base. Share every ring between sections,
  // including the butt, where coincident, differently angled tubes split.
  const sides = compact ? 8 : 12
  const flare = flood ? 2.83 : conifer ? 1.57 : 1.95
  const rows = [[-.065,flare],[.018,flare*.88],[.103,1.11],[.24,.94],[.39,.82],
    [.53,.65],[.67,.47],[.81,.26],[Math.max(top,.94),.052]]
  let last
  for (const [y,scale] of rows) {
    const bend = Math.max(0,y-.06)*(conifer ? .014 : pale ? .028 : .069)
    const x = Math.sin(phase+y*8)*bend
    const z = Math.sin(y*11)*bend*.72
    line.push([x,y,z])
    let first
    for (let i=0;i<sides;i++) {
      const ridge = Math.sin(i*4.7+phase)
      const a = tau*i/sides+y*.42
      const r = scale*radius*(1+ridge*(y<.12 ? .22 : .097))
      const id = vertex(x+Math.sin(a)*r,y,z+Math.cos(a)*r,bark,
        (pale && i%5===0 ? .49 : .9)+ridge*.16+random()*.095)
      if (!i) first = id
      if (last !== undefined) {
        const j = (i+1)%sides
        indices.push(last+i,last+j,first+i,last+j,first+j,first+i)
      }
    }
    last = first
  }
  function axis(y) {
    const i = line.findIndex(p=>p[1]>=y)
    if (i<1) return line.at(-1)
    const a=line[i-1], b=line[i], t=(y-a[1])/(b[1]-a[1])
    return [a[0]+(b[0]-a[0])*t,y,a[2]+(b[2]-a[2])*t]
  }
  function offset([x,y,z], a, d, lift) {
    return [x+Math.cos(a)*d,y+lift,z+Math.sin(a)*d]
  }
  // A continuous elbow in a local frame. The outer tips close to a point.
  function limb(a,b,c,angle,r,s=3) {
    const dx = c[0]-a[0], dy = c[1]-a[1], dz = c[2]-a[2]
    const h = Math.hypot(dx,dz), length = Math.hypot(h,dy)
    const sin = Math.sin(angle), cos = Math.cos(angle)
    const end = vertex(...c,bark,.94)
    for (const [p,w] of [[a,r],[b,r*.54]]) {
      for (let i=0;i<s;i++) {
        const u = w*Math.cos(tau*i/s), v = w*Math.sin(tau*i/s)
        vertex(p[0]-sin*u-cos*v*dy/length,p[1]+h*v/length,p[2]+cos*u-sin*v*dy/length,
          bark,.76+.22*(1+Math.sin(tau*i/s)))
      }
    }
    for (let i=0;i<s;i++) {
      const j=end+1+i, k=end+1+(i+1)%s
      indices.push(j,j+s,k,k,j+s,k+s,j+s,end,k+s)
    }
  }
  for (let i=0;i<(flood ? 7 : 5);i++) {
    const a = phase+i*2.4
    const foot = offset([0,.014,0],a,radius*(1.55+random()*.94),0)
    limb(axis(flood ? .16+random()*.11 : .106),foot,offset(foot,a+.35,radius*1.67,-.066),a,radius*.67)
  }
  for (let i=0;i<(conifer ? 4 : 2);i++) {
    const a = phase+2.62*i
    const p = axis(.18+i*.043+random()*.025)
    const q = offset(p,a,.045,.027)
    limb(p,q,offset(q,a+.35,.043,random()*.056-.023),a,radius*.34)
  }

  const count = compact ? 7 : 8
  for (let n=0;n<count;n++) {
    const t = n/count
    const a = phase+n*2.39996+random()*.43
    const y = (pale ? .46 : willow ? .32 : .30) + t*(pale ? .38 : .52)+random()*.035
    const attach = axis(y)
    const reach = spread*(.57+random()*.29)*(1-.49*t*t)
    const rise = .15+.092*random()-.075*t
    const fork = offset(attach,a-.28+random()*.56,reach*.48,rise*(.29+random()*.27))
    const end = offset(fork,a+.29,reach*.52,rise*.56)
    limb(attach,fork,end,a,radius*(.71-.43*t),compact ? 4 : 5)
    const w = (.085+.15*spread)*(.9+random()*.24)*(1-t*.19)
    for (let j=0;j<(compact ? 2 : 3);j++) {
      const yaw = a+(j===0 ? -.81 : j===1 ? .63 : .06)
      const origin = j===0 ? fork : end
      const turn = offset(origin,yaw,w*(j===0 ? .62 : .37),.023)
      const tip = offset(turn,yaw+.44,w*.30,willow ? -.073 : random()*.061)
      limb(origin,turn,tip,yaw,radius*.19)
      const tint = foliage[(n+j)%foliage.length]
      if (j<2) crownCluster(...turn,w*1.06,w*.81,w*(willow ? 1.34 : .92),yaw,tint)
      spray(...tip,w*.84,w*.72,yaw,willow ? -1.1 : .56,tint,7,j===1 ? -.69 : .56)
      if (j===0 || !compact) spray(...origin,w,w*.69,yaw+1.32,-.58,tint,7,-.25)
    }
  }
}
