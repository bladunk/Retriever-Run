import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { setTimeout as pause } from 'node:timers/promises'
import { createClient } from '@supabase/supabase-js'
import { createCampTransport } from '../src/camp-transport.js'
import { createFeedback } from '../src/support-report.js'
import { diagnostics } from '../src/command-preview.js'
import { gauntletCourseRuleset as course, gauntletReplayVersion as season } from '../src/ruleset.js'
import { verifyGauntletReplay } from '../src/ranked-replay.js'
import { simulateMastery } from './mastery-survey.mjs'

const productionRef = 'ftmewkquoghnqgteuvjq'

export function stagingConfig(env) {
  const ref = env.FIRST_FLIGHT_STAGE_REF
  const url = env.FIRST_FLIGHT_STAGE_URL
  const key = env.FIRST_FLIGHT_STAGE_KEY
  if (env.FIRST_FLIGHT_CONFIRM !== 'verify isolated staging'
      || !/^[a-z]{20}$/.test(ref ?? '') || ref === productionRef
      || url !== 'https://' + ref + '.supabase.co'
      || !/^sb_publishable_[\w-]+$/.test(key ?? '')) {
    throw new Error('Use an authorized isolated Supabase project, its publishable key and the exact staging confirmation')
  }
  return { url, key }
}

const status = (result, expected, operation) => {
  assert.equal(result?.status, expected, operation + ' returned ' + (result?.status ?? 'no status'))
  return result
}
const browserStore = () => {
  const values = new Map()
  return { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key) }
}
const boardArgs = (scope = 'worldwide', camp = null, seasonName = season, offset = 0) =>
  ({ p_scope: scope, p_camp: camp, p_offset: offset, p_season: seasonName })

export async function ranked(config, cohort, coast, { setFixtureTicketAge } = {}) {
  const storage = browserStore()
  const observedFetch = async (resource, options) => {
    const started = performance.now()
    const response = await fetch(resource, options)
    if (String(resource).endsWith('/functions/v1/verify-hunt')) {
      const result = await response.clone().json().catch(() => null)
      console.log(JSON.stringify({
        verifierHttp: response.status,
        verifierCode: /^[A-Za-z0-9_]+$/.test(result?.code ?? '') ? result.code : undefined,
        verifierStatus: /^[A-Za-z0-9_]+$/.test(result?.status ?? '') ? result.status : undefined,
        providerCallMs: Math.round(performance.now() - started),
      }))
    }
    return response
  }
  const makeTransport = () => createCampTransport(config, { storage: () => storage, fetcher: observedFetch })
  let transport = makeTransport()
  const current = status(await transport.rankedBoard('public', null, boardArgs()), 'ok', 'Gauntlet public standings')
  assert.equal(current.course, course)
  assert.equal(current.season, season)
  assert.equal(current.open, true)
  assert.ok(Number.isInteger(current.total_ranked) && current.total_ranked < 24,
    'Use a small, disposable staging season')
  const makePlayer = async suffix => {
    const local = cohort + suffix
    const nickname = 'Flight ' + cohort + ' ' + suffix
    const identity = status(await transport.nickname(local, nickname), 'ok', 'Anonymous sign-in and enrollment').identity
    assert.ok(identity)
    return { local, nickname, identity }
  }
  const one = await makePlayer('One')
  const two = await makePlayer('Two')
  assert.notEqual(one.identity, two.identity)
  const board = (p, args = boardArgs()) => transport.rankedBoard(p.local, p.identity, args)
  const social = async (p, action, options = {}, expected = 'ok') =>
    status(await transport.social(p.local, p.identity, action, options), expected, action)

  const attempts = await Promise.all([one, two].map(async (p, index) => {
    const requestedAt = performance.now()
    const ticket = status(await transport.rankedTicket(p.local, p.identity, course), 'ok', 'Ranked ticket')
    assert.equal(ticket.course, course)
    assert.equal(ticket.season, season)
    assert.ok(Number.isInteger(ticket.seed) && ticket.id)
    const coastAt = index ? 8 : coast
    const hunt = simulateMastery(ticket.seed, Math.min(3600, coastAt + 90), { gauntlet: true, coastAt })
    assert.ok(hunt.contact && hunt.elapsed >= coastAt, 'Guided hunt must finish with a valid terminal collision')
    const body = { ...hunt.trace, ticket: ticket.id }
    const metrics = verifyGauntletReplay(ticket.seed, hunt.trace)
    assert.deepEqual(metrics, hunt.metrics)
    return { p, requestedAt, body, metrics, elapsed: hunt.elapsed, seed: ticket.seed }
  }))

  // Recreate the transport with its persisted test sessions before sending the retained replay.
  transport = makeTransport()
  const results = []
  for (const { p, requestedAt, body, metrics, elapsed, seed } of attempts.sort((a, b) => a.elapsed - b.elapsed)) {
    const fixtureClock = Boolean(setFixtureTicketAge && coast >= 1800 && elapsed >= coast)
    if (fixtureClock) {
      await setFixtureTicketAge({ ticket: body.ticket, player: p.identity, seed, elapsed })
    } else {
      const remaining = elapsed * 1000 + 1000 - (performance.now() - requestedAt)
      if (remaining > 0) await pause(remaining)
    }
    const started = performance.now()
    const first = status(await transport.rankedVerify(p.local, p.identity, body), 'ok', 'Hosted replay verification')
    const roundTripMs = Math.round(performance.now() - started)
    const retry = status(await transport.rankedVerify(p.local, p.identity, body), 'duplicate', 'Same-ticket retry')
    assert.deepEqual(retry.improved, first.improved)
    assert.deepEqual(retry.honors, first.honors)
    const standings = status(await board(p), 'ok', 'Personal rank')
    assert.ok(standings.mine.rank >= 1)
    assert.equal(standings.mine.nickname, p.nickname)
    for (const metric of ['score', 'duration', 'distance', 'retrieves', 'combo'])
      assert.equal((standings.mine.bests[metric] ?? 0), metrics[metric], 'Canonical ' + metric)
    status(await transport.rankedProfile(p.nickname, season), 'ok', 'Public profile')
    results.push({ replayBytes: Buffer.byteLength(JSON.stringify(body)), roundTripMs,
      seconds: elapsed, fixtureClock, rank: standings.mine.rank, metrics })
  }
  const publicBoard = status(await transport.rankedBoard('public', null, boardArgs()), 'ok', 'Updated public standings')
  assert.equal(publicBoard.total_ranked, current.total_ranked + 2)
  assert.ok([one, two].every(p => publicBoard.rows.some(row => row.nickname === p.nickname)))
  assert.equal(status(await board(one, boardArgs('worldwide', null, season, 25)), 'ok', 'Pagination').rows.length, 0)
  const historical = status(await board(one, boardArgs('worldwide', null, 'one-more-hunt-1')), 'ok', 'Historical season')
  assert.equal(historical.mine, null)
  assert.equal(historical.rows.some(row => row.nickname === one.nickname || row.nickname === two.nickname), false)

  const { code: oneCode } = await social(one, 'friends')
  const { code: twoCode } = await social(two, 'friends')
  await social(one, 'friend_request', { value: oneCode }, 'invalid_code')
  await social(one, 'friend_request', { value: twoCode })
  await social(one, 'friend_request', { value: twoCode }, 'already_exists')
  const pending = (await social(two, 'friends')).rows.find(row => row.nickname === one.nickname)
  assert.equal(pending.state, 'incoming')
  await social(two, 'friend_accept', { target: pending.key })
  assert.equal(status(await board(one, boardArgs('friends')), 'ok', 'Friends board').rows.length, 2)
  await social(two, 'friend_remove', { target: pending.key })
  assert.equal(status(await board(one, boardArgs('friends')), 'ok', 'Removed friend').rows.length, 1)

  const { id: camp } = await social(one, 'camp_create', { value: 'Flight ' + cohort })
  const { invite } = await social(one, 'camp_detail', { camp })
  await social(two, 'camp_detail', { camp }, 'not_found')
  status(await board(two, boardArgs('camp', camp)), 'not_found', 'Private standings denial')
  await social(two, 'camp_join', { value: invite })
  assert.equal((await social(two, 'camp_detail', { camp })).invite, null)
  assert.equal(status(await board(two, boardArgs('camp', camp)), 'ok', 'Camp standings').rows.length, 2)
  const rotated = await social(one, 'camp_rotate', { camp })
  assert.notEqual(rotated.invite, invite)
  await social(two, 'camp_leave', { camp })
  await social(two, 'camp_join', { value: invite }, 'invalid_code')
  status(await board(two, boardArgs('camp', camp)), 'not_found', 'Private standings denial after leaving')
  return { covered: ['auth', 'tickets', 'verifier', 'duplicate receipt', 'canonical metrics', 'personal and public rank',
    'pagination', 'historical isolation', 'Friends', 'Private Camps'], results }
}

export async function feedback(config, cohort, {
  email = process.env.FIRST_FLIGHT_DEVELOPER_EMAIL,
  password = process.env.FIRST_FLIGHT_DEVELOPER_PASSWORD,
} = {}) {
  const newClient = () => createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, db: { retry: false },
  })
  const publicApi = newClient()
  const developer = newClient()
  const player = newClient()
  assert.ok(email && password, 'Authorized staging developer login is required')
  const rpc = async (client, name, args = {}, expected = 'ok') => {
    const { data, error } = await client.rpc('rr_support_' + name, args)
    if (error) throw new Error(name + ': ' + (error.code ?? 'request failed'))
    return status(data, expected, name)
  }
  await rpc(publicApi, 'status')
  assert.equal((await developer.auth.signInWithPassword({ email, password })).error === null, true, 'Staging developer login')
  await rpc(developer, 'inbox', { p_filters: { query: cohort } })
  assert.equal((await player.auth.signInAnonymously()).error === null, true, 'Staging feedback identity')
  await rpc(player, 'inbox', { p_filters: {} }, 'denied')
  // A 1×1 synthetic image, with no personal data.
  const jpeg = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAwT/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCRAGlf/9k='
  const makeReport = (subject, consent) => createFeedback({
    kind: 'bug', subject: cohort + ' ' + subject, message: 'Synthetic isolated acceptance record.',
    updates: true, build: { version: '1.0.0-rc.12.3a', id: 'first-flight' },
    attachment: consent ? { diagnostics: diagnostics(), screenshot: jpeg } : undefined,
  })
  for (const [subject, consent] of [['Text only', false], ['Diagnostic consent', true]]) {
    const report = makeReport(subject, consent)
    const first = await rpc(player, 'submit', { p_record: report })
    assert.deepEqual(await rpc(player, 'submit', { p_record: report }), first)
    await rpc(player, 'detail', { p_id: report.id }, 'denied')
    await rpc(publicApi, 'receipt', { p_id: report.id, p_secret: report.secret, p_action: 'status' }, 'received')
    const inbox = await rpc(developer, 'inbox', { p_filters: { query: report.subject } })
    assert.equal(inbox.reports.length, 1)
    assert.equal(inbox.reports[0].has_diagnostics, consent)
    assert.equal(inbox.reports[0].has_screenshot, consent)
    await rpc(developer, 'triage', { p_id: report.id,
      p_change: { state: 'verified', severity: 'low', classification: 'insufficient' } })
    await rpc(publicApi, 'receipt', { p_id: report.id, p_secret: report.secret, p_action: 'status' }, 'verified')
  }
  return { covered: ['feedback status', 'anonymous submit', 'screenshot and diagnostic consent', 'duplicate receipt',
    'developer allowlist', 'ordinary account denial', 'private triage and receipt update'] }
}

async function main() {
  const config = stagingConfig(process.env)
  const mode = process.argv[2]
  const coast = Number(process.argv[3] ?? 8)
  assert.ok(mode === 'ranked' || mode === 'feedback', 'Specify ranked or feedback')
  assert.ok(Number.isInteger(coast) && coast >= 8 && coast <= 3480, 'Coast seconds must be 8–3480')
  const cohort = randomBytes(4).toString('hex')
  const output = mode === 'ranked' ? await ranked(config, cohort, coast) : await feedback(config, cohort)
  console.log(JSON.stringify({ mode, ...output }, null, 2))
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main().catch(error => {
    // Assertions for Auth deliberately omit raw SDK errors and test credentials.
    console.error(error.message)
    process.exitCode = 1
  })
}
