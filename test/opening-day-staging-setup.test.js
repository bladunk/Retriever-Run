import assert from 'node:assert/strict'
import test from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { ageLongReplayFixture, configuredTarget, prepareStaging, resolveStaging, runClosedStagingSmoke, runIsolatedFeedbackSmoke } from '../scripts/opening-day-staging-setup.mjs'

const env = {
  FIRST_FLIGHT_CONFIRM: 'verify isolated staging',
  FIRST_FLIGHT_STAGE_REF: 'abcdefghijklmnopqrst',
  SUPABASE_ACCESS_TOKEN: 'synthetic-credential',
}

test('assisted staging setup rejects the old and replacement production project refs', () => {
  assert.equal(configuredTarget(env).ref, env.FIRST_FLIGHT_STAGE_REF)
  for (const ref of ['ftmewkquoghnqgteuvjq', 'knifhjdbzvabgrgxskwb', 'invalid']) {
    assert.throws(() => configuredTarget({ ...env, FIRST_FLIGHT_STAGE_REF: ref }), /disposable staging/)
  }
  assert.throws(() => configuredTarget({ ...env, SUPABASE_ACCESS_TOKEN: '' }), /protected Supabase token/)
})

test('assisted setup runs the guarded installer once and keeps rankings and feedback closed', async t => {
  const db = new PGlite()
  t.after(() => db.close())
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql as 'select null::uuid';
    create function auth.jwt() returns jsonb language sql as 'select jsonb_build_object()';`)
  const target = configuredTarget(env)
  const writes = []
  const fetcher = async (url, init) => {
    const path = url.split(target.ref).at(-1)
    assert.equal(init.headers.Authorization, 'Bearer ' + env.SUPABASE_ACCESS_TOKEN)
    if (path === '') return Response.json({ ref: target.ref, name: 'retriever-run-staging' })
    if (path === '/api-keys?reveal=false') {
      return Response.json([{ type: 'publishable', api_key: 'sb_publishable_fixture' }])
    }
    const body = JSON.parse(init.body)
    if (path === '/database/query') {
      if (!body.read_only) writes.push('install')
      const results = await db.exec(body.query)
      return Response.json(results.at(-1).rows)
    }
    writes.push(path)
    if (path === '/config/auth') assert.deepEqual(body, { external_anonymous_users_enabled: true })
    else assert.deepEqual(body, [{ name: 'RR_ENABLE_GAUNTLET', value: 'true' }])
    return new Response(null, { status: 204 })
  }
  const initial = await prepareStaging(target, fetcher)
  assert.deepEqual(initial, {
    installed: true, rankedClosed: true, feedbackClosed: true, gauntlet: 'migration-30-gauntlet-1',
  })
  assert.equal((await prepareStaging(target, fetcher)).installed, false)
  assert.deepEqual(writes, ['install', '/config/auth', '/secrets', '/config/auth', '/secrets'])
  assert.equal((await db.query('select count(*) as n from retriever_camp.ranked_bests')).rows[0].n, 0)
  assert.equal((await db.query('select accepting from rr_support.control')).rows[0].accepting, false)
  await db.exec("update retriever_camp.ranked_control set active=true where season='the-gauntlet-1'")
  await assert.rejects(prepareStaging(target, fetcher), /open staging/)
  assert.equal(writes.length, 5)
  await db.exec("update retriever_camp.ranked_control set active=false where season='the-gauntlet-1'")
  const gauntletActive = async () => (await db.query(
    "select active from retriever_camp.ranked_control where season='the-gauntlet-1'",
  )).rows[0].active
  const run = async config => {
    assert.equal(config.key, 'sb_publishable_fixture')
    assert.equal(await gauntletActive(), true)
    return 'verified'
  }
  assert.equal(await runClosedStagingSmoke(target, run, fetcher), 'verified')
  assert.equal(await gauntletActive(), false)
  await assert.rejects(runClosedStagingSmoke(target, async () => {
    assert.equal(await gauntletActive(), true)
    throw new Error('fixture network failure')
  }, fetcher), /fixture network failure/)
  assert.equal(await gauntletActive(), false)

  const player = '80000000-0000-4000-8000-000000000022'
  const ticket = '80000000-0000-4000-8000-000000000023'
  await db.query('insert into auth.users values ($1)', [player])
  await db.query("insert into retriever_camp.players(player_id,nickname,renamed_at) values ($1,'Fixture Dog',now())", [player])
  await db.query("insert into retriever_camp.mastery_tickets(id,player_id,season,seed,issued_at) values ($1,$2,'the-gauntlet-1',7,now())", [ticket,player])
  const staged = { ...target, ref: 'wmmrkshzbkvljldopvaj' }
  const replay = { ticket, player, seed: 7, elapsed: 3481.2 }
  const fixtureFetch = async (url, init) => {
    assert.ok(url.endsWith(staged.ref + '/database/query'))
    const body = JSON.parse(init.body)
    return Response.json((await db.query(body.query, body.parameters)).rows)
  }
  await assert.rejects(ageLongReplayFixture(target, replay, fixtureFetch), /disposable staging project/)
  await assert.rejects(ageLongReplayFixture(staged, { ...replay, seed: 8 }, fixtureFetch), /newly issued/)
  await ageLongReplayFixture(staged, replay, fixtureFetch)
  const [{ old_enough: oldEnough }] = (await db.query(
    "select issued_at < now() - interval '58 minutes' as old_enough from retriever_camp.mastery_tickets where id=$1", [ticket],
  )).rows
  assert.equal(oldEnough, true)
  await assert.rejects(ageLongReplayFixture(staged, replay, fixtureFetch), /newly issued/)
  let autoconfirm = false
  const feedbackFetch = async (url, init) => {
    if (url.endsWith('/auth/v1/settings')) return Response.json({ mailer_autoconfirm: autoconfirm })
    if (url.endsWith('/auth/v1/signup')) {
      const fields = JSON.parse(init.body)
      assert.equal(autoconfirm, true)
      assert.ok(fields.email.endsWith('@' + staged.ref + '.supabase.co'))
      assert.ok(fields.password.length > 30)
      return Response.json({ user: { id: player, email_confirmed_at: 'now', is_anonymous: false } })
    }
    const path = url.split(staged.ref).at(-1)
    if (path === '') return Response.json({ ref: staged.ref, name: 'retriever-run-staging' })
    if (path === '/config/auth') {
      if (init.method === 'PATCH') autoconfirm = JSON.parse(init.body).mailer_autoconfirm
      return Response.json({ mailer_autoconfirm: autoconfirm })
    }
    if (path === '/database/query') {
      const body = JSON.parse(init.body)
      return Response.json((await db.query(body.query, body.parameters)).rows)
    }
    return fetcher(url.replace(staged.ref, target.ref), init)
  }
  await assert.rejects(runIsolatedFeedbackSmoke(target, async () => {}, feedbackFetch), /disposable staging/)
  const checked = await runIsolatedFeedbackSmoke(staged, async (config, credentials) => {
    assert.equal(config.key, 'sb_publishable_fixture')
    assert.ok(credentials.email.endsWith('@' + staged.ref + '.supabase.co'))
    assert.equal(autoconfirm, false)
    assert.equal((await db.query('select accepting from rr_support.control')).rows[0].accepting, true)
    assert.equal((await db.query('select count(*) as n from rr_support.developers')).rows[0].n, 1)
    return 'tested'
  }, feedbackFetch)
  assert.equal(checked, 'tested')
  assert.equal((await db.query('select accepting from rr_support.control')).rows[0].accepting, false)
  assert.equal((await db.query('select count(*) as n from rr_support.developers')).rows[0].n, 0)

})

const unconfigured = { ...env, FIRST_FLIGHT_STAGE_REF: '' }
const production = {
  ref: 'knifhjdbzvabgrgxskwb', name: 'retriever-run-prod', organization_slug: 'retriever-run', region: 'us-east-1',
}
const stage = {
  ref: 'zyxwvutsrqponmlkjihg', name: 'retriever-run-staging',
  organization_slug: production.organization_slug, status: 'ACTIVE_HEALTHY',
}
const mockProvision = ({ plan = 'free', projects = [production], orgStatus = 200 } = {}) => {
  const writes = []
  const reads = []
  return {
    writes, reads,
    fetcher: async (url, init) => {
      const path = new URL(url).pathname
      if (init.method === 'POST') {
        assert.equal(path, '/v1/projects')
        const { db_pass: password, ...config } = JSON.parse(init.body)
        assert.match(password, /^[0-9a-f]{64}$/)
        writes.push(config)
        return Response.json({ ...stage, status: 'UNKNOWN' }, { status: 201 })
      }
      assert.equal(init.method, 'GET')
      reads.push(path)
      if (path === '/v1/projects/' + production.ref) return Response.json(production)
      if (path === '/v1/organizations/' + production.organization_slug)
        return Response.json({ plan }, { status: orgStatus })
      if (path === '/v1/organizations/' + production.organization_slug + '/projects')
        return Response.json({ projects, pagination: { count: projects.length } })
      assert.equal(path, '/v1/projects/' + stage.ref)
      return Response.json(stage)
    },
  }
}

test('staging discovery reads the Free plan before creating one isolated project and waiting for readiness', async () => {
  const { fetcher, reads, writes } = mockProvision()
  const delays = []
  const ref = await resolveStaging(unconfigured, fetcher, async duration => { delays.push(duration) })
  assert.equal(ref, stage.ref)
  assert.deepEqual(delays, [5000])
  assert.deepEqual(reads, [
    '/v1/projects/' + production.ref, '/v1/organizations/retriever-run', '/v1/organizations/retriever-run/projects', '/v1/projects/' + ref,
  ])
  assert.deepEqual(writes, [{ organization_slug: 'retriever-run', name: stage.name,
    region: production.region, data_api_exposed_schemas: ['public'] }])
})

test('staging discovery reuses its existing project and refuses paid plans, full organizations and live targets', async () => {
  const existing = mockProvision({ projects: [production, stage] })
  assert.equal(await resolveStaging(unconfigured, existing.fetcher), stage.ref)
  assert.equal(existing.writes.length, 0)
  const paid = mockProvision({ plan: 'pro' })
  await assert.rejects(resolveStaging(unconfigured, paid.fetcher), /Free plan/)
  assert.equal(paid.writes.length, 0)
  const full = mockProvision({ projects: [production, { ...stage, name: 'another-project' }] })
  await assert.rejects(resolveStaging(unconfigured, full.fetcher), /already has two projects/)
  assert.equal(full.writes.length, 0)
  const denied = mockProvision({ orgStatus: 403 })
  await assert.rejects(resolveStaging(unconfigured, denied.fetcher), /Organization settings: Read only/)
  assert.equal(denied.writes.length, 0)
  const live = mockProvision()
  await assert.rejects(resolveStaging({ ...env, FIRST_FLIGHT_STAGE_REF: production.ref }, live.fetcher), /Both live/)
  assert.equal(live.reads.length + live.writes.length, 0)
})
