// One connected, ridged stem and swept branch sections. All dimensions are
// fractions of mature height. Bake once per template, never during animation.
export function growTree({kind, form, compact, slope, conifer, valley, spread, top, bark, foliage,
  random, vertex, indices, spray, crownCluster}) {
  const swamp = kind === 'cypress'
  const flood = swamp || kind === 'tupelo'
  const pale = kind === 'goldenAspen' || kind === 'aspen' || kind === 'birch'
  const oak = kind==='sycamore' || kind.endsWith('Oak') || kind === 'oak'
  const willow = kind === 'willow'
  const radius = (swamp ? .038 : flood ? .035 : pale ? .016 : conifer ? .022 : oak ? .034 : .026) * (form ? 1.10 : .95)
  const tau = 2*Math.PI
  const phase = random()*tau
  const line = []
  // Fluting is strongest at the base. Share every ring between sections,
  // including the butt, where coincident, differently angled tubes split.
  const sides = slope ? 5 : compact ? 8 : 12
  const flare = flood ? 2.83 : conifer ? 1.57 : 1.95
  const rows = [[-.065,flare],[.018,flare*.88],[.103,1.11],[.24,.94],[.39,.82],
    [.53,.65],[.67,.47],[.81,.26],[swamp ? .994 : Math.max(top,.94),.052]]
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
      const patch = kind==='sycamore' && Math.sin(y*34+i*4+phase)>.23
      const id = vertex(x+Math.sin(a)*r,y,z+Math.cos(a)*r,patch ? 0x80715d : bark,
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
  for (let i=0;i<(slope ? 3 : flood ? 7 : 5);i++) {
    const a = phase+i*2.4
    const foot = offset([0,.014,0],a,radius*(1.55+random()*.94),0)
    limb(axis(flood ? .16+random()*.11 : .106),foot,offset(foot,a+.35,radius*1.67,-.066),a,radius*.67)
  }
  for (let i=0;i<(slope ? 0 : conifer ? 4 : 2);i++) {
    const a = phase+2.62*i
    const p = axis(.18+i*.043+random()*.025)
    const q = offset(p,a,.045,.027)
    limb(p,q,offset(q,a+.35,.043,random()*.056-.023),a,radius*.34)
  }

  if (conifer && slope) {
    // Back stands keep a solid tapered stem and asymmetric needle fans.
    // Skip hidden twig cylinders and most of the inner crown volumes.
    for (let i=0;i<11;i++) {
      const t = (i+random()*.63)/11
      const a = phase+i*2.4
      const p = axis(.23+t*.71)
      const span = spread*(.97-.82*t)*(.69+random()*.45)
      const tip = offset(p,a,span*.62,-.13*span)
      const tone = foliage[i%3]
      if (i%3===0) crownCluster(...tip,span*.81,span*.76,.085,a,tone)
      spray(...tip,span*.98,span*.74,a,-.47,tone,5,.58)
      spray(...tip,span*.87,span*.91,a+.89,.31,tone,5,-.67)
    }
    return
  }
  if (!foliage.length || slope) {
    // Same attachment and shading as the hero forms, even at the back
    // of the stand. The tier is fixed at generation, never popped in.
    for (let i=0;i<(valley ? 6 : 7);i++) {
      const a = phase+i*2.37+random()*.5
      const attach = axis(.33+i*(valley ? .088 : .072))
      const reach = spread*(.56+random()*.25)*(1-i*.048)
      const fork = offset(attach,a+.22,reach*.54,.072)
      const tip = offset(fork,a-.20,reach*.46,.063+random()*.048)
      limb(attach,fork,tip,a,.018-.0017*i)
      if (!foliage.length) {
        limb(fork,offset(fork,a-.91,.044,.016),offset(fork,a-.88,.091,.061),a-.91,.007)
        continue
      }
      const w = .10+spread*.21
      const tint = foliage[i%3]
      crownCluster(...tip,w*1.05,w*.84,w*.53,a,tint)
      spray(...tip,w*1.37,w*.97,a+.7,.41,tint,7,-.58)
      spray(...fork,w*1.23,w,a-.92,.52,tint,7,.61)
      spray(...tip,w*1.19,w*.94,a-.43,-.39,tint,7,-.41)
    }
    return
  }

  if (swamp) {
    // Flood knees emerge around a fluted bole. Fans form open tiers on the
    // spire, a higher broken crown in the floodplain. Grey-green moss
    // follows the tips in narrow, bowed tassels of different lengths.
    for (let n=0;n<4;n++) {
      const a = phase+n*1.67
      const knee = offset([0,-.054,0],a,.126+random()*.051,0)
      limb(knee,offset(knee,a,.007,.06),offset(knee,a,.002,.094+random()*.053),a,.016,4)
    }
    for (let i=0;i<10;i++) {
      const a = phase+i*2.41+random()*.48
      const t = i/10
      const y = (form ? .405 : .28)+t*(form ? .48 : .64)
      const attach = axis(y)
      const reach = spread*(form ? .91-.21*t : 1.06-.77*t)*(.76+random()*.31)
      const fork = offset(attach,a+.24,reach*.54,.047)
      const tip = offset(fork,a-.18,reach*.46,.065+random()*.065)
      limb(attach,fork,tip,a,.015-.009*t,4)
      const w = .058+reach*.36
      const tint = foliage[i%3]
      if (i%2===0) crownCluster(...fork,w*1.07,w*.85,w*.31,a,tint)
      for (const side of [-1,1]) {
        const yaw = a+side*.8
        const sprig = offset(fork,yaw,w*.85,.068)
        limb(fork,offset(fork,yaw,w*.46,.044),sprig,yaw,.006)
        spray(...sprig,w*1.29,w*.92,yaw,.33,tint,6,.52*side)
        spray(...tip,w*1.13,w*.92,yaw-.45,.34,tint,6,-.67*side)
      }
      if (i%3===0) for (let j=0;j<4;j++) {
        const root = offset(tip,a+.41,.009*j,0)
        const h = -.090-random()*.127
        const p = vertex(...root,0xaaa991,.96)
        vertex(...offset(root,a,.003,.004),0xaaaa90,.9)
        vertex(...offset(root,a-.56,.009,h*.53),0x989a83,.83)
        vertex(...offset(root,a-.56,.012,h*.53),0x989a83,.82)
        vertex(...offset(root,a,.007,h),0x87937a,.81)
        indices.push(p,p+1,p+2,p+1,p+3,p+2,p+2,p+3,p+4)
      }
    }
    return
  }

  if (conifer) {
    // Stagger the boughs vertically instead of stacking horizontal skirts.
    // Spruce hangs from long leaders, jack pine forks upwards into tufts.
    const pine = kind === 'jackPine' || kind === 'lodgepole'
    const low = pine ? .37 : kind === 'fir' ? .15 : .21
    const count = compact ? 13 : 19
    for (let i=0;i<count;i++) {
      const t = (i+random()*.65)/count
      const a = phase+i*2.4+random()*.61
      const base = axis(low+t*(.94-low))
      const reach = spread*(pine ? .81 : .96)*(.64+random()*.54)*(1-t)**(pine ? .41 : .63)
      const drape = (pine ? .023 : kind === 'blackSpruce' ? -.072 : -.047)*(1-t)
      const mid = offset(base,a+.22,reach*.52,drape)
      const end = offset(mid,a-.23,reach*.48,.022+random()*.054)
      const w = reach*.53+.029
      const tint = foliage[i%3]
      limb(base,mid,end,a,.011*(1-t)+.002)
      if (!(i%2) || i===count-1) crownCluster(...mid,w*1.10,w*.81,w*.57,a,tint)
      spray(...base,w*1.16,w*.98,a,.51,tint,6,-.53)
      for (let j=-1;j<=1;j++) {
        const yaw = a+j*(.55+random()*.34)
        const tip = j ? offset(mid,yaw,w*.68,drape*.53) : end
        spray(...tip,w*1.33,w*(j ? .71 : .97),yaw,j ? -.39+random()*.34 : .32,
          foliage[(i+j+3)%3],6,j*(.52+random()*.40))
      }
      if (!compact || i%2===1 || kind==='snowPine') {
        spray(...mid,w*1.22,w*.74,a+.54,kind==='snowPine' ? -.18 : .72,kind==='snowPine' ? 0xe8f4fc : tint,7,-.52)
      }
    }
    return
  }

  const count = compact ? 7 : 9
  for (let n=0;n<count;n++) {
    const t = n/count
    const a = phase+n*2.39996+random()*.61
    const low = kind==='hickory' ? .42 : kind==='sugarMaple' ? .23 : pale ? .44 : willow ? .34 : .29
    const y = low+t*(.78-low)+random()*.048
    const attach = axis(y)
    const reach = spread*(.51+random()*.34)*(1-.51*t*t)
    const rise = .16+.13*random()-.09*t + (kind==='sycamore' ? .07 : kind==='whiteOak' ? -.035 : 0)
    const fork = offset(attach,a-.33+random()*.66,reach*.52,rise*(.32+random()*.28))
    const end = offset(fork,a+.34,reach*.48,rise*.46)
    limb(attach,fork,end,a,radius*(.71-.43*t),compact ? 4 : 5)
    const w = (.092+.189*spread)*(.92+random()*.24)*(1-t*.18)
    // Keep the dense core well behind the silhouetted leaf tips. Fork the
    // outline into sprays that roll in different directions in depth.
    crownCluster(...end,w*.97,w*.82,w*.41,a,foliage[n%3])
    for (let j=0;j<(compact ? 3 : 4);j++) {
      const yaw = a+[-.94,.60,-.18,1.26][j]+random()*.32
      const origin = j%3===0 ? fork : end
      const turn = offset(origin,yaw,w*(j===0 ? .66 : .34),j%2 ? .008 : .043)
      const tip = offset(turn,yaw+.47,w*.37,willow ? -.086 : random()*.087-.02)
      limb(origin,turn,tip,yaw,radius*.206)
      const leaf = foliage[(n+(j===1 ? 1 : 0))%3]
      const pitch = willow ? -1.31 : .13+random()*.52
      const bank = (j%2 ? -.59 : .37)+random()*.27
      spray(...tip,w*1.09,w*.82,yaw,pitch,leaf,7,bank)
      spray(...turn,w*.96,w*.76,yaw+1.08,willow ? -.85 : -.53,leaf,7,-bank)
    }
  }
}
