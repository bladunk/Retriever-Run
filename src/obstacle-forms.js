import { fallenVariant } from './fallen-timber.js'
import { seededRandom } from './trail.js'
import { regionAt } from './expedition.js'

// Visual identities use the actual solid in the second column. Never add
// them to the weighted gameplay registry or advance its random stream.
const beds = [
  ['wrack', 'drift', 'Tidal wrack', 'gulf flyway platte prairie dakota manitoba'],
  ['knees', 'root', 'Cypress knees', 'cypress timber flyway'],
  ['shelf', 'log', 'Fractured rock shelf', 'ozark boreal foothills mountain'],
  ['planks', 'log', 'Buckled boardwalk', 'gulf cypress timber manitoba'],
  ['spruce', 'drift', 'Fallen spruce top', 'boreal foothills mountain'],
  ['gate', 'fence', 'Sagging stock gate', 'flyway farm platte sandhills prairie dakota parklands'],
  ['slats', 'fence', 'Slatted snow fence', 'dakota parklands foothills mountain'],
  ['snag', 'tree', 'Lightning snag', 'cypress timber ozark platte parklands boreal foothills mountain'],
  ['pile', 'tree', 'Old mooring pile', 'gulf cypress flyway platte manitoba'],
  ['post', 'tree', 'Broken ranch post', 'flyway farm platte sandhills prairie dakota parklands'],
  ['cairn', 'tree', 'Trail cairn', 'ozark boreal foothills mountain'],
  ['hay', 'tractor', 'Loaded hay wagon', 'flyway farm platte sandhills prairie dakota'],
  ['moss', 'branch', 'Moss-draped oak', 'gulf cypress flyway timber'],
  ['willow', 'branch', 'Weeping willow', 'flyway ozark farm platte sandhills prairie dakota manitoba parklands'],
  ['fir', 'branch', 'Snowbound fir bough', 'boreal foothills mountain'],
  ['crown', 'fallen', 'Torn willow crown', 'gulf cypress flyway timber ozark farm platte sandhills prairie dakota manitoba parklands'],
  ['ice', 'fallen', 'Iced root fan', 'boreal foothills mountain'],
]
export const forms = beds.map(([id,solid,name,places])=>({id,solid,name,regions:places.split(' '),variants:3}))
const byRegion = new Map()
for (const form of forms) for (const region of form.regions) {
  const key = region + '/' + form.solid
  if (!byRegion.has(key)) byRegion.set(key,[])
  byRegion.get(key).push(form)
}

// Decorate already solved rows. Advance this wrapper through skipped rows
// too, so a seek and continuous play yield the same art at the same seed.
export function dressWildcard(next, seed) {
  const random = seededRandom(seed ^ 0xb62d038f)
  const last = new Map(), styles = new Map()
  function nextDressed() {
    const row = next()
    const region = regionAt(row.time).key
    for (const item of row.entities) {
      if (!item.hazard || item.wide) continue
      const choices = byRegion.get(region+'/'+item.type)
      if (!choices) continue
      const previous = last.get(item.type)
      // Retain familiar originals. Bias away from consecutive identical
      // silhouettes, including two blocked lanes on the same row.
      const original = random() < (previous===item.type ? .12 : .39)
      const pick = Math.floor(random()*choices.length)
      let form = choices[pick]
      if (form.id===previous && choices.length>1) form = choices[(pick+1)%choices.length]
      last.set(item.type, original ? item.type : form.id)
      if (original) continue
      // The three fan shapes have distinct hulls. Use the very same index.
      let style = fallenVariant(item.distance,item.lane)
      if (item.type!=='fallen') {
        style = Math.floor(random()*form.variants)
        if (styles.get(form.id)===style) style=(style+1)%form.variants
      }
      styles.set(form.id,style)
      item.form = form
      item.formVariant = style
    }
    return row
  }
  nextDressed.statistics = next.statistics
  return nextDressed
}
