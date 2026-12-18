// Offline companion pieces to the existing Forge hazards. Metres, +X out
// from the road, +Z towards the player. Sink the support skirt into the bank.
export function buildSection(id,style,tools) {
  const {T,append,board,stave,spray,slab,random,pick,jitter,straw,sage,needles,snow,iron,cut,bark}=tools
  const oak=[0x573924,0x715139,0x775244,0x8a6b4b,0x94805b]
  const moss=[0x738052,0x4c633f,0x646c39,0x929363]
  const sand=[0xa78c65,0x746551,0x8a7c66,0x857563,0xb4a17c]
  const stone=[0x666665,0x4d5359,0x777370,0x635f5e,0x85837b]
  const pale=0xc9cbb5
  const pole=(x,z,h,r=.132,tint=pick(oak))=>
    stave([[x,-1.57,z,1.19*r],[x,h*.46,z,r],[x,h,z,.9*r]],tint,4,7,.055,cut)
  function rail(x,z,x2,z2,y,y2,thick,paint=pick(oak),layer=2){
    const a=new T.Vector3(x,y,z),b=new T.Vector3(x2,y2,z2)
    const dir=b.clone().sub(a)
    const g=new T.BoxGeometry(thick,dir.length(),thick*.77)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
    g.translate(...a.lerp(b,.5).toArray())
    append(g,paint,layer)
  }
  function turf(x,z,h,damp=false){
    const palette=damp?moss:straw
    spray(x,-.11,z,.47,h,palette,17,.064)
    if(damp)for(let i=0;i<3;i++){
      const px=x+jitter(.54)
      const r=h*(.7+random()*.35)
      board(px,r*.48-.14,z,.029,r+.14,.029,0x807e3e,0,0)
      board(px,r-.07,z,.076,.26,.071,0x694333,0,0)
    }
  }
  function bank(damp=false) {
    for(let j=-2;j<=2;j++){
      const z=j*2.17+jitter(.65), x=.54+random()*.67
      slab(x,-.49,z,1.55+random()*.5,1.22+jitter(.22),2.61,pick(damp?oak:sand),1,jitter(.08))
      turf(x,z,damp?1.5+random()*.82:.68+random()*.5,damp)
      spray(x-.31,.01,z+.6,.43,.61,damp?sage:straw,10,.068)
    }
  }
  // A raised landing, with a subsided end section and handlines pulled
  // between piles. No transverse bar at trail height.
  function landing(){
    for(const z of [-4.84,0,4.84]) {
      for(const x of [.06,1.79])pole(x,z,1.52+jitter(.29),.146)
      board(.93,.239,z,2.22,.226,.28,pick(oak))
    }
    for(const x of [.2,1.54])board(x,.325,0,.184,.24,10.1,bark)
    for(let j=-9;j<=9;j++){
      if(style&&j===-4)continue
      board(.96,.477+jitter(.061),j*.537,2.126,.115,.511,pick(oak),jitter(.05),2,style&&j===-3 ? .36:0)
    }
    for(const z of [-4.84,0]){
      const sag=.31+random()*.32
      for(let j=0;j<4;j++){
        const y=t=>1.422-sag*Math.sin(t*Math.PI/4)
        rail(.05,z+j*1.21,.05,z+(j+1)*1.21,y(j),y(j+1),.075,0xbca375)
      }
    }
    for(let j=0;j<4;j++)turf(2.24,j*2-3,1.8,true)
  }

  // The same framed construction changes from an open duck blind to a
  // red gable barn. The roof has a ridge, fascia and roof seams.
  function shelter(kind) {
    const farm=kind==='barn', hide=kind==='hide'
    const base=farm?0:.91, x=farm?5.34:3.92
    const w=farm?4.14:2.8, d=farm?4.59:2.24
    const h=farm?5.21:hide?1.56:2.67
    const tint=farm?(style?0x903824:0x93382e):hide?0x59603b:0x79694c
    const trim=farm?0xeee2c4:0x49371d
    for(const side of [-1,1]){
      for(const v of [-1,0,1])pole(x+side*w*.96,v*d*.94,base+h,.16)
      if(!farm)rail(x-w,side*d,x+w,side*d,-.59,base,.171)
    }
    board(x,base-.125,0,w*2+.6,.287,d*2+.54,0x574536)
    const wall=hide?h*.61:h
    for(const s of [-1,1]){
      board(x+s*w,base+wall*.5,0,.157,wall,2*d,tint)
      board(x,base+wall*.5,s*d,w*2,wall,.16,tint)
      for(let i=-4;i<=4;i++)
        board(x+i*w*.218,base+wall*.5,s*(d+.081),.068,wall,.069,pick([trim,tint,tint]))
      board(x+s*w,base+h,0,.19,.223,d*2+.37,trim)
      board(x,base+h,s*d,w*2+.38,.18,.17,trim)
    }
    if(!hide){
      for(let i=-7;i<=7;i++){
        const f=i/7
        const a=.12+(1-Math.abs(f))*w*.59
        board(x+f*w,base+h+a*.5,d,.15*w,a,.155,tint)
      }
      board(x,base+wall*.382,d+.135,w*.97,wall*.77,.12,0x35291f)
      for(const s of [-1,1]){
        board(x+s*w*.486,base+wall*.397,d+.22,.147,wall*.79,.14,trim)
        rail(x+s*w*.46,d+.23,x,d+.25,base+.12,base+wall*.74,.134,trim)
        board(x-w-.098,base+h*.617,s*d*.51,.076,h*.282,1.32,0x302a20)
        board(x-w-.142,base+h*.618,s*d*.51,.089,.067,1.32,trim)
      }
      board(x,base+wall*.787,d+.187,w*1.13,.185,.161,trim)
    }
    const pitch=hide ? .165:.535
    const metal=farm?0x555756:hide?0x4d5637:0x676d65
    for(const s of [-1,1]){
      board(x+s*w*.52,base+h+w*.5*Math.tan(pitch),0,w*1.126/Math.cos(pitch),.171,d*2+.98,metal,-s*pitch,5)
      for(let j=-4;j<=4;j++) rail(x,j*d*.253,x+s*w*1.052,j*d*.253,
        base+h+w*Math.tan(pitch)+.105,base+h+.016,.078,0x918a77,5)
      rail(x,d+.48,x+s*w*1.09,d+.48,base+h+w*Math.tan(pitch),base+h-.14,.165,trim)
    }
    if(farm){
      const X=x+5.8
      const silo=new T.CylinderGeometry(1.92,2.08,11.31,18)
      silo.translate(X,3.69,-1)
      append(silo,0xadaca0,5)
      const cap=new T.SphereGeometry(2,16,7,0,Math.PI*2,0,Math.PI/2)
      cap.translate(X,9.24,-1)
      append(cap,0x744232,5)
      for(let j=0;j<5;j++){
        const rim=new T.TorusGeometry(2.012,.061,4,16)
        rim.rotateX(Math.PI/2).translate(X,2+j*1.6,-1)
        append(rim,iron,5)
      }
    } else bank(true)
  }
  function wetwood(tall) {
    for(let i=-1;i<=1;i++){
      const z=i*3.95+jitter(.78),x=1.28+random()*1.35
      const h=tall?4+random()*4:.8+random()*1.55
      const k=x+jitter(1.12)
      stave([[x,-1.75,z,.95],[x,.17,z,.88],[x,.96,z,.48],[k,h,z+.286,.23]],0x644931,4,9,.76,cut)
      for(let v=0;v<5;v++){
        const endZ=z+jitter(3.28)
        const endX=.31+random()*.54
        stave([[x,.96,z,.28],[(x+endX)/2,.21+random()*.32,endZ,.241],[endX,-.752,endZ,.113]],pick(oak),4,6)
      }
      if(tall)for(const side of [-1,1]){
        const b=h*.74+jitter(.65), end=z+side*(2+random())
        stave([[k,b-.84,z,.23],[k+.45,b,z+side,.154],[k,b+.43,end,.065]],bark,4,6,.2)
        for(let j=0;j<4;j++)spray(k+.22,b+.34-j*.101,end-side*j*.42,.43,-1-random()*1.4,moss,14,.063)
      }
      turf(.62,z,1.41,true)
    }
  }

  // Fractured, staggered outcrops. Beds share a broad dip while tooth,
  // recess and thickness vary from one face to the next.
  function outcrop(high,granite) {
    const palette=granite?stone:sand
    const dip=(style?1:-1)*(granite ? .31:.15)
    const height=high?(granite?10.4:8.9):3.25
    // One joined face. Successive cross sections share every crack edge.
    const positions=[],colors=[],uvs=[],indices=[]
    const profile=Array.from({length:19},(_,i)=>{
      const z=-5.64+i*.623+jitter(.153)
      const gully=.31+random()*.61+.93*Math.max(0,Math.cos(i*1.55+style))**4
      return {x:gully+Math.max(0,Math.abs(z)-4.2)*1.56,z,
        cap:height*(.68+random()*.24+.21*Math.cos(z*.52+style*.81))}
    })
    profile.push({x:7.9,z:4.9,cap:height*.63},{x:8.4,z:-4.86,cap:height*.61})
    const count=profile.length
    const bands=granite?7:11
    for(let j=0;j<=bands;j++) {
      const rise=j/bands
      const tint=new T.Color(pick(palette))
      if(j%3===1)tint.multiplyScalar(.61)
      if(j===bands)tint.setHex(granite?snow:0x676744)
      const inset=j%3===0 ? .43 : -.13
      for(const [i,p] of profile.entries()) {
        const level=rise*rise
        const x=p.x+(granite ? 2.7 : .64)*level+inset+jitter(granite ? .96 : .41)
        const y=-1.47+(1.47+height*.61)*rise+(p.cap-height*.61)*level+dip*p.z*.59+jitter(.099)
        positions.push(x,y,p.z)
        colors.push(...tint.clone().multiplyScalar(.84+random()*.32).toArray())
        uvs.push(p.z*.4,y*.46)
        if(j) {
          const a=(j-1)*count+i,b=(j-1)*count+(i+1)%count
          indices.push(a,b,a+count,a+count,b,b+count)
        }
      }
    }
    const lid=bands*count
    for(let i=0;i<count-3;i++)indices.push(lid+i,lid+i+1,lid+count-1)
    indices.push(lid+count-3,lid+count-2,lid+count-1)
    const face=new T.BufferGeometry()
    face.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    face.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    face.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
    face.setIndex(indices)
    const fracture=face.toNonIndexed()
    fracture.setIndex(Array.from({length:indices.length},(_,i)=>i))
    fracture.computeVertexNormals()
    append(fracture,undefined,6)
    if(!granite)for(let i=1;i<17;i+=3){
      const p=profile[i]
      spray(p.x,.17,p.z,.62,.92,moss,19,.088)
    }
    for(let i=0;i<17;i++){
      const s=.3+random()**2*1.38
      const z=jitter(10)
      slab(.08+s*.57,.09*s-.13,z,s,s*.92,s*1.44,pick(palette),6,jitter(.22))
      if(i%4===0)spray(.46,.053,z,.47,.69,granite?needles:sage,10,.086)
    }
  }
  function gravel(large) {
    for(let j=0;j<3;j++){
      const z=(j-1)*3.5
      slab(2.44,-.68,z,4.42,1.41,5.084,large?0x685f57:0x938267,1,jitter(.119))
    }
    for(let j=0;j<30;j++){
      const x=random()**2*2.86+.3
      const s=.16+random()**2*(large?1.04:.51)*(1+x*.43)
      const h=s*(large ? .81:.53)
      const z=jitter(10)
      slab(x,h*.166,z,Math.min(1.38*x,s*1.2),h+.21,s*1.34,pick(large?stone:sand),6,jitter(.14))
      if(j%6===0)turf(.68,z,.68)
    }
  }
  function crossing(){
    // Old pile ends on the upstream gravel bar and short broken stays.
    gravel(false)
    for(const z of [-3.8,3.8]){
      for(const x of [.08,1.87])pole(x,z,style ? .89:1.51,.183)
      board(.97,.68,z,2.33,.216,.287,bark)
      rail(.14,z,1.78,z,.55,-.19,.157,0x806342)
      for(let i=0;i<5;i++) {
        const s=Math.sign(z)
        const x=.21+random()*2.9
        const end=x+jitter(.45)
        stave([[x,-.39,z,.131],[x,.38+jitter(.26),z-s*1.34,.11],[end,.25,z-s*2.17,.081]],
          pick(oak),4,5,.17,cut)
      }
    }
  }
  function rails(broken){
    for(let j=0;j<4;j++){
      const z=-5+j*3.34
      const x=broken&&j===2 ? .65:.06
      const h=broken&&j===2 ? .46:1.38
      pole(x,z,h,.123)
      if(j<3)for(const y of [.52,1.09]){
        if(broken&&j===2)continue
        rail(.06,z,x+(broken&&j===1 ? .48:0),z+3.34,y,broken&&j===1?y*.21:y+jitter(.085),.135)
      }
      turf(.39,z,1.02)
    }
  }
  function tower() {
    // Prairie stock windpump with a braced steel frame, fan and tail.
    const top=8.74,x=3.25
    for(const side of [-1,1])for(const other of [-1,1]){
      const leg=(n)=>1.64-.34*n
      rail(x+side*1.88,other*1.88,x+side*.28,other*.28,-1.54,top,.15,iron,5)
      for(let j=0;j<4;j++){
        const y=top*j/4
        rail(x+side*leg(j),other*leg(j),x-side*leg(j+1),other*leg(j+1),y,y+top/4,.082,iron,5)
        rail(x+side*leg(j),other*leg(j),x+side*leg(j),-other*leg(j),y,y,.083,iron,5)
      }
    }
    for(let i=0;i<16;i++){
      const a=Math.PI*i/8
      const b=Math.sin(a), c=Math.cos(a)
      rail(x,.77,x+b*2.04,.77,top,top+c*2.04,.043,iron,5)
      board(x+b*1.45,top+c*1.45,.81,.41,1.07,.089,i%4===style?0x983a22:0xb9c1b0,-a,5)
    }
    board(x,top,.43,.63,.59,1.31,0x793820,0,5)
    rail(x,0,x+1.21,-2.71,top,top,.127,iron,5)
    board(x+1.22,top,-2.62,.134,1.36,1.064,0xa54c32,0,5)
    bank(false)
  }
  function hay(){
    rails(false)
    for(let j=-1;j<=1;j++){
      const z=j*2.75
      const high=j===0||style
      const round=new T.CylinderGeometry(1.22,1.24,2.03,15)
      round.rotateX(Math.PI/2).translate(2.14,.91,z)
      append(round,pick(straw),1)
      for(const f of [-.69,.69]){
        const loop=new T.TorusGeometry(1.212,.044,4,16)
        loop.translate(2.14,.91,z+f)
        append(loop,0x66492a,0)
      }
      if(high&&j<1){
        const cap=new T.CylinderGeometry(1.19,1.231,2.015,15)
        cap.rotateX(Math.PI/2).translate(3.42,2.88,z)
        append(cap,0xbf873c,1)
        const support=round.clone().translate(2.42,0,0)
        append(support,0xb79757,1)
      }
    }
  }
  function fir(frosted) {
    for(const z of [-3.39,.82]){
      const x=1.98+random()*1.13
      const h=frosted?8.1+random()*4:3.1+random()*3.38
      stave([[x,-1.51,z,.61],[x,.42,z,.39],[x-.24,h,z-.4,.168]],0x493627,4,9,frosted ? .087:1.24,cut)
      if(frosted) {
        for(let j=0;j<8;j++){
          const size=1.72*(1-j*.104), y=h*(.29+.089*j)
          for(let k=0;k<2;k++){
            const canopy=new T.ConeGeometry(size*(1-k*.22),size*(1.64-k*.22),11)
            const pos=canopy.attributes.position
            for(let n=0;n<pos.count;n++)if(pos.getY(n)<0)
              pos.setY(n,pos.getY(n)+size*.17*Math.sin(pos.getX(n)*11+pos.getZ(n)*7))
            canopy.rotateY(j*1.39).translate(x-.19,y+k*.36,z-.28)
            append(canopy,k?snow:pick(needles))
          }
        }
      } else for(let i=-1;i<=1;i+=2){
        const v=h*(.57+random()*.32)
        stave([[x-.16,v,z,.17],[x-.82,v-.51,z+i*.73,.128],[x-1.13,v-.18,z+i*1.33,.054]],bark,4,6,.34,cut)
      }
    }
  }
  function tangle(tall){
    if(tall)fir(false)
    const y=1.4+random()*.78
    const s=style?-1:1
    stave([[.76,-.61,-s*4.79,.265],[1.37,.43,-s*.33,.32],[2.26,y,s*4.97,.39]],0x523f36,4,10,.26,cut)
    for(let i=0;i<10;i++){
      const z=i*.76-3.37
      const h=.48+((z+1)*s/10)*(y+.19)
      const x=1.37+z*s*.146
      const ex=x-.449+jitter(.59),ez=z+1.06
      stave([[x,h,z,.11],[ex,h+.44,ez,.077],[ex-.225,h+.39,ez+.59,.025]],0x69503a,4,5)
      for(let j=0;j<3;j++)spray(ex,h+.45,ez+j*.14,.47,.42,needles,10,.073)
      if(i%3===0)turf(.48,z,.773,true)
    }
  }
  function drifts(){
    for(let j=-2;j<=2;j++){
      const z=j*2.32+jitter(.46),h=.41+random()*1.47
      slab(2.63,-.31,z,5.06,1.42+h,4.63,0xa6bac8,0,.26)
      slab(2.87,.126,z,5.14,1.26+h*.81,4.86,snow,0,.36)
      if(j%2)slab(.46,.033,z+.67,.85,.91,.81,pick(stone),6,.097)
    }
  }
  const kits={
    marsh:()=>bank(true),jetty:landing,boathouse:()=>{landing();shelter('boathouse')},
    roots:()=>wetwood(false),snags:()=>wetwood(true),hide:()=>shelter('hide'),
    shingle:()=>gravel(false),groin:crossing,terrace:()=>outcrop(false,false),
    bluff:()=>outcrop(true,false),talus:()=>gravel(true),cliff:()=>outcrop(true,true),
    fence:()=>rails(false),stack:hay,barn:()=>{rails(false);shelter('barn')},
    windmill:tower,cutbank:()=>{bank(false);rails(true)},
    tangle:()=>tangle(false),blowdown:()=>tangle(true),drifts,
    snowFirs:()=>{drifts();fir(true)},
    markers:()=>{
      drifts()
      for(const z of [-3.83,1.98]){
        pole(.24,z,2.27,.068,0x9f3925)
        for(let j=0;j<2;j++)board(.24,1.81+.32*j,z,.149,.124,.15,snow,0,0)
      }
    },
  }
  kits[id]()
}
