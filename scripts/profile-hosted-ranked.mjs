import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { execFile } from 'node:child_process'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as pause } from 'node:timers/promises'
import { promisify } from 'node:util'
import { createCampTransport } from '../src/camp-transport.js'
import { gauntletCourseRuleset as course, gauntletReplayVersion as season } from '../src/ruleset.js'
import { ageLongReplayFixture, configuredTarget, resolveStaging, runClosedStagingSmoke } from './opening-day-staging-setup.mjs'

const [folder, phase, bundle] = process.argv.slice(2)
assert.ok(folder && bundle && ['baseline', 'candidate', 'release'].includes(phase))
const target = configuredTarget(process.env)
assert.equal(target.ref, 'wmmrkshzbkvljldopvaj')
assert.equal(await resolveStaging(process.env), target.ref)
const files = (await readdir(folder)).sort()
  .filter(file => phase !== 'release' || file.startsWith('60-'))
  .filter(file => phase !== 'baseline' || !file.startsWith('60-') || file === '60-4.json')
const cases = await Promise.all(files.map(async file =>
  JSON.parse(await readFile(join(folder, file), 'utf8'))))
const entry = join(bundle, 'supabase/functions/verify-hunt/index.ts')
const originalEntry = await readFile(entry, 'utf8')
const shell = promisify(execFile)

async function deployFreshWorker(label) {
  // The nonce changes only the staged revision. It prevents a previous case's
  // CPU spend on the same Edge worker from contaminating this measurement.
  await writeFile(entry, originalEntry + '\n// staging replay profile ' + label + ' ' + randomBytes(8).toString('hex') + '\n')
  await shell('supabase', ['functions', 'deploy', 'verify-hunt', '--project-ref', target.ref, '--use-api'], {
    cwd: bundle, timeout: 90000,
  })
  await pause(3500)
}

await runClosedStagingSmoke(target, async config => {
  const values = new Map()
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key) }
  let call
  const segments = []
  let disconnect = false
  const fetcher = async (resource, init) => {
    if (!String(resource).endsWith('/functions/v1/verify-hunt')) return fetch(resource, init)
    if (disconnect) {
      disconnect = false
      throw new Error('Staging fixture: temporary disconnect')
    }
    const start = performance.now()
    const response = await fetch(resource, init)
    const body = await response.clone().json().catch(() => null)
    const compute = response.headers.get('server-timing')?.match(/replay;dur=([\d.]+)/)
    const memory = response.headers.get('x-rr-profile-memory')
    call = { http: response.status, code: body?.code, roundTripMs: Math.round(performance.now() - start),
      computeMs: compute ? Number(compute[1]) : undefined, savedCheckpoint: body?.resume === true,
      worker: response.headers.get('x-rr-profile-worker') ?? undefined, memory: memory ? JSON.parse(memory) : undefined }
    segments.push(call)
    return response
  }
  const transport = () => createCampTransport(config, { storage: () => storage, fetcher })
  let client = transport()
  const cohort = randomBytes(3).toString('hex')
  // A resource-stopped baseline worker keeps its lease until it expires.
  // Give baseline fixtures separate owners so later cases still get measured.
  const owners = phase === 'baseline' ? ['A', 'B', 'C', 'D', 'E'] : ['A', 'B']
  const people = await Promise.all(owners.map(async id => {
    const nickname = 'Bench ' + cohort + ' ' + id
    const enrolled = await client.nickname(id, nickname)
    assert.equal(enrolled.status, 'ok')
    return { id, identity: enrolled.identity, nickname, bests: {} }
  }))
  let overBudget = 0
  const ticksAtCap = []
  for (const [i, fixture] of cases.entries()) {
    const { targetMinutes, seed, trace, expected } = fixture
    if (phase !== 'release' || i === 0) await deployFreshWorker(phase + '-' + targetMinutes + '-' + seed)
    const person = people[i % people.length]
    const ticket = await client.rankedTicket(person.id, person.identity, course)
    assert.equal(ticket.status, 'ok')
    assert.equal(ticket.course, course)
    assert.equal(ticket.season, season)
    const replay = { ...trace, ticket: ticket.id }
    await ageLongReplayFixture(target, { ticket: ticket.id, player: person.identity, seed,
      issuedSeed: ticket.seed, elapsed: expected.duration / 1000 })
    if (phase === 'candidate' && i === 0) {
      const malformed = await client.rankedVerify(person.id, person.identity, { ...replay, ticks: 0 })
      assert.equal(malformed.status, 'invalid_run', 'Malformed replay is rejected')
      disconnect = true
      await assert.rejects(client.rankedVerify(person.id, person.identity, replay), /temporary disconnect/)
      client = transport()
    }
    segments.length = 0
    const started = performance.now()
    let result = await client.rankedVerify(person.id, person.identity, replay)
    let retries = 0
    while (phase !== 'baseline' && ['pending', 'unavailable', 'rate_limited'].includes(result.status) && retries < 4) {
      // The existing claim lease lasts 30 seconds after an interrupted worker.
      await pause(32000)
      retries++
      client = transport()
      result = await client.rankedVerify(person.id, person.identity, replay)
    }
    const observed = call
    console.log(JSON.stringify({ phase, targetMinutes, seed, ticks: trace.ticks, gameplayMs: expected.duration,
      replayBytes: Buffer.byteLength(JSON.stringify(replay)), actions: trace.actions.length, retries,
      totalElapsedMs: Math.round(performance.now() - started), verdict: result.status, ...observed, segments }))
    if (result.status !== 'ok' && phase === 'baseline' && observed?.http === 546) {
      overBudget++
      continue
    }
    assert.equal(result.status, 'ok', 'Hosted replay verdict for ' + targetMinutes + ' minutes')
    if (phase !== 'release') assert.ok(Number.isFinite(observed?.computeMs), 'Staging verifier compute timing')
    else assert.equal(observed?.computeMs, undefined, 'Production-equivalent bundle emits no diagnostic profile')
    if (phase !== 'baseline' && targetMinutes === 60) {
      const observedCheckpoints = segments.filter(segment => segment.savedCheckpoint).length
      assert.ok(observedCheckpoints > 0 && observedCheckpoints <= 5, 'Full replays advance through server checkpoints')
    }
    if (targetMinutes === 60) ticksAtCap.push(trace.ticks)
    const duplicate = await client.rankedVerify(person.id, person.identity, replay)
    assert.equal(duplicate.status, 'duplicate')
    assert.deepEqual(duplicate.improved, result.improved)
    assert.deepEqual(duplicate.honors, result.honors)
    const board = await client.rankedBoard(person.id, person.identity,
      { p_scope: 'worldwide', p_camp: null, p_offset: 0, p_season: season })
    assert.equal(board.status, 'ok')
    assert.equal(board.mine.nickname, person.nickname)
    for (const metric of ['score', 'duration', 'distance', 'retrieves', 'combo']) {
      person.bests[metric] = Math.max(person.bests[metric] ?? 0, expected[metric])
      assert.equal(board.mine.bests[metric] ?? 0, person.bests[metric], 'Canonical independent best: ' + metric)
    }
  }
  if (phase === 'candidate') assert.ok(ticksAtCap.length >= 3 && ticksAtCap.every(ticks => ticks === 432000))
  if (phase === 'release') assert.deepEqual(ticksAtCap, [432000, 432000, 432000])
  console.log(JSON.stringify({ phase, overBudget, ticksAtCap,
    checked: cases.length, match: 'canonical replays and independent bests validated for every accepted fixture' }))
})
