import * as T from 'three'
import { seededRandom } from './trail.js'

// Wave slopes from the Waterworks spectrum. Integer harmonics close on the
// repeat boundary. The third channel carries crest height, the fourth the existing
// contact stamp. Its old RGB was constant, so no extra sampler is needed.
export function waveSpectrum(size = 64) {
  const random = seededRandom(47)
  const waves = new Float32Array(size*size*3)
  const bytes = new Uint8ClampedArray(size*size*4)
  for (let k=0; k<28; k++) {
    const angle = random()*Math.PI, radius = 2+random()**2*size*.18
    const a = Math.round(Math.sin(angle)*radius), b = Math.round(Math.cos(angle)*radius)
    const phase = random()*Math.PI*2
    for (let j=0; j<size; j++) for (let i=0; i<size; i++) {
      const f = (i*a+j*b)*Math.PI*2/size+phase, p = 3*(j*size+i)
      const slope = Math.cos(f)/radius
      waves[p] += a*slope
      waves[p+1] += b*slope
      waves[p+2] += Math.sin(f)
    }
  }
  for (let i=0; i<size*size; i++) {
    for (let c=0;c<3;c++) bytes[i*4+c]=128+waves[3*i+c]*(c===2 ? 14 : 20)
    const dx = (i%size + .5) * 2 / size - 1
    const dy = (Math.floor(i/size) + .5) * 2 / size - 1
    const contact = Math.max(0, 1 - (dx * 1.12) ** 2 - (dy * .96) ** 2) ** 3.2
    const penumbra = Math.max(0, 1 - ((dx - .20) * 1.35) ** 2 - (dy * 1.13) ** 2) ** 2.5
    bytes[i*4+3] = Math.round(contact * 172 + penumbra * 61)
  }
  return new Uint8Array(bytes.buffer)
}

export const waves = new T.DataTexture(waveSpectrum(),64,64)
waves.wrapS = waves.wrapT = T.RepeatWrapping
waves.magFilter = T.LinearFilter
waves.minFilter = T.LinearMipmapLinearFilter
waves.generateMipmaps = waves.needsUpdate = true
