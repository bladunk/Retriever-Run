// Absolute route metres, independent of tile order, run seed and simulation.
// Broad shelves, bank relief (metres), sod reach and sediment colour.
const margins = {
  tidal:      [3.05, .16, .90, 0xb59f75],
  swamp:      [2.48, .31, .98, 0x5e5140],
  levee:      [3.30, .24, .84, 0xa48360],
  hardwood:   [2.55, .34, .93, 0x74543a],
  limestone:  [2.94, .69, 1.24, 0xc5b697],
  field:      [3.12, .23, .81, 0xa17850],
  braids:     [3.28, .19, 1.12, 0xc5af86],
  dunes:      [2.48, .39, 1.01, 0xbba06d],
  pothole:    [2.52, .34, 1.04, 0xa68e5f],
  slough:     [2.90, .25, .96, 0x978765],
  lacustrine: [2.76, .18, 1.07, 0x83775c],
  parkland:   [2.51, .45, 1.03, 0x998060],
  boreal:     [2.55, .56, 1.07, 0x80796b],
  foothills:  [2.83, .68, 1.15, 0x9b9382],
  alpine:     [2.98, .81, 1.17, 0x999e9d],
}

function knot(i, salt) {
  let h = Math.imul(i ^ salt, 0x45d9f3b)
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b)
  return (h ^ (h >>> 16)) / 2147483648
}

function drift(at, salt) {
  const i = Math.floor(at)
  const t = at - i
  const a = knot(i, salt)
  return a + (knot(i + 1, salt) - a) * t*t*(3 - 2*t)
}

export function shoulder(distance, side, zone) {
  const a = margins[zone.from.kind], b = margins[zone.to.kind]
  const mix = i => a[i] + (b[i] - a[i]) * zone.blend
  const salt = side * 7919
  const roll = drift(distance / 12, salt)
  const pocket = drift(distance / 4.7, salt + 51)
  const bite = drift(distance / 1.67, salt - 17)
  // Banks advance independently. Some bends narrow on both sides.
  const edge = mix(0) + mix(2) * (.94*roll + .78*pocket + .31*bite)
  return { edge: Math.max(1.34,edge), rise: mix(1), roll, pocket,
    nearColor: a[3], farColor: b[3] }
}

// A diagonal drainage cut widens into a fan at the foot of the bank.
export function drainage(distance, x) {
  const flow = drift((distance + .72*x) / 3.8, x < 0 ? 2183 : 5723)
  return Math.max(0, (flow - .32) / .68)
}
