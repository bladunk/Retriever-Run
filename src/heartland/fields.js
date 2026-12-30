import { centerAt, headingAt, seededRandom, segmentLength } from '../trail.js'
import { innerOffset } from '../terrain-grid.js'
import { fieldEntrance } from './relief.js'

// One field may span several packets. Crop spacing and the side of the
// headland must agree even when the packets arrive out of order.
export function planting(index, seed, key) {
  const parcel = Math.floor(index/3)
  const pick = seededRandom(Math.imul(parcel+389,0x139ab5)^Math.imul(seed,0x19594d))
  const side = pick()<.5 ? -1 : 1
  const harvested = key==='dakota' || (parcel+(seed>>>3))%4===0
  const offset = key==='platte' ? 39 : key==='farm' ? 8.1 : 14
  return {side, harvested, offset, angle:(pick()-.5)*.042}
}

export function cropRows(key,index,seed,earth,landmark) {
  const {side,offset,angle,harvested} = planting(index,seed,key)
  const crops = []
  if (key==='farm' || key==='platte' && index%3===1 || key==='dakota' && index%5===1) {
    const start = index*segmentLength
    const roll = seededRandom(Math.imul(index+431,0x52265)^seed)
    // Four 30-inch rows at the near edge. Further rows resolve into
    // the ribbons of foliage in the opaque field batch.
    for (let plant=0;plant<28;plant++) for (let row=0;row<4;row++) {
      const d = start + (plant+.28+roll()*.44)*segmentLength/28
      const x = side*(offset+row*.762+angle*(d%90-45)+.09*roll())
      const y = earth(d,x)
      if (y<-.29 || key==='farm' && (fieldEntrance(d,x)>.24 ||
        farmyard(index,d-start,x,landmark))) continue
      const a = headingAt(d)
      crops.push(centerAt(d)-centerAt(start)+x+(Math.cos(a)-1)*innerOffset(x),y-.041,
        start-d-Math.sin(a)*innerOffset(x),.88+roll()*.26,roll()*6.28,(plant+row)%3)
    }
  }
  return {crops,harvested}
}

export function farmyard(index,local,x,landmark) {
  return x>0 && (landmark || index%4===2 || index%7===4) && Math.abs(local-15)<10 ||
    x<0 && index%4===2 && Math.abs(local-18)<8
}
