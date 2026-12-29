import * as T from 'three'
import { seededRandom } from '../../src/trail.js'
import { noise, smooth } from '../horizon/habitats.js'

// The bathymetry, velocity field and camera share the same world footprint.
// Texture +Y points north (-Z). Velocity itself is in world X,Z.
export const patch={left:-29,north:87,width:72,length:96}
export function flowField(h,shoals) {
  const width=h.mobile?144:288, height=width*4/3
  const data=new Uint8Array(width*height*4)
  const scale=width/patch.width
  for(let j=0;j<height;j++){
    const s=(j+.5)/scale+patch.north-patch.length
    const tangent=(h.center(s-1)-h.center(s+1))*.5
    for(let i=0;i<width;i++){
      const x=(i+.5)/scale+patch.left,k=(j*width+i)*4
      const depth=h.water-h.height(x,s)
      const speed=.24+.66*smooth(0,.74,depth)
      data[k]=128+110*(speed*tangent+noise(x*.32,s*.18)*.24)
      data[k+1]=128+115*speed
      data[k+2]=128+82*noise(x*.12,s*.09)+42*noise(x*.87,s*.27)
      data[k+3]=0
    }
  }
  // Divert the current around exposed stones, then leave a broken aerated wake.
  for(const [x,z,r] of shoals){
    const u=(x-patch.left)*scale, v=(patch.length-patch.north-z)*scale
    for(let j=Math.max(0,Math.floor(v-r*scale*6));j<Math.min(height,v+2*r*scale);j++)
      for(let i=Math.max(0,Math.floor(u-2*r*scale));i<Math.min(width,u+2*r*scale);i++){
        const dx=(i+.5-u)/(r*scale), dz=(v-j-.5)/(r*scale), k=4*(i+j*width)
        const wake=Math.exp(-dx*dx-(dz-1)**2*.19)
        data[k]=T.MathUtils.clamp(data[k]+dx*124*Math.exp(-.78*(dx*dx+dz*dz)),0,255)
        data[k+1]=Math.max(112,data[k+1]-wake*74)
        data[k+3]=Math.max(data[k+3],250*wake)
      }
  }
  const map=new T.DataTexture(data,width,height)
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}

// Periodic spectrum baked once. Sum derivatives, not normalized colors, so the
// three differently oriented bands filter towards the mean slope in the distance.
export function spectrum(size){
  const random=seededRandom(47), data=new Uint8Array(size*size*4)
  const waves=new Float32Array(size*size*3)
  for(let k=0;k<56;k++){
    const angle=random()*Math.PI, radius=2+random()**2*size*.19
    const a=Math.round(Math.sin(angle)*radius),b=Math.round(Math.cos(angle)*radius)
    const phase=random()*6.283
    for(let j=0;j<size;j++) for(let i=0;i<size;i++){
      const f=(i*a+j*b)*Math.PI*2/size+phase, index=3*(j*size+i)
      const slope=Math.cos(f)/radius
      waves[index]+=a*slope
      waves[index+1]+=b*slope
      waves[index+2]+=Math.sin(f)
    }
  }
  for(let i=0;i<size*size;i++){
    for(let c=0;c<3;c++) data[i*4+c]=T.MathUtils.clamp(128+waves[3*i+c]*(c===2?10:14),0,255)
    data[i*4+3]=random()*255
  }
  const tex=new T.DataTexture(data,size,size)
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipMapLinearFilter
  tex.generateMipmaps=true
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.needsUpdate=true
  return tex
}
