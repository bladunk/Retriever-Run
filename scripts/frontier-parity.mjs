// Usage: node scripts/frontier-parity.mjs /path/to/published-source-checkout
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const baseline = process.argv[2]
assert.ok(baseline && resolve(baseline) !== resolve('.'), 'Supply a separate baseline checkout')

async function load(root) {
  const get = file => import(pathToFileURL(resolve(root,file)).href)
  const { simulateMastery } = await get('scripts/mastery-survey.mjs')
  const { createGauntletCourse } = await get('src/gauntlet-course.js')
  return (seed, seconds, coastAt) => {
    const {trace, ...run} = simulateMastery(seed, seconds, {gauntlet:true,coastAt})
    const hash = createHash('sha256')
    const next = createGauntletCourse(seed)
    for (let i=0; i<run.spawns; i++) hash.update(JSON.stringify(next()))
    return {...run, moves:trace.actions.length, course:trace.course, season:trace.season,
      rowDigest:hash.digest('hex'), traceDigest:createHash('sha256').update(JSON.stringify(trace)).digest('hex')}
  }
}
const before = await load(baseline)
const after = await load('.')
for (const [seed,seconds,coastAt] of [[2530698129,635,425],[11,635,451],[7,1800],[13,3600],[7,7200]]) {
  const original = before(seed, seconds, coastAt)
  const run = after(seed, seconds, coastAt)
  assert.deepEqual(run, original)
  if (!coastAt) assert.ok(run.elapsed>=seconds)
  console.log(JSON.stringify({seed,seconds,coastAt,equal:true,run}))
}
