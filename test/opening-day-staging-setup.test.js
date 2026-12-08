import assert from 'node:assert/strict'
import test from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { configuredTarget, prepareStaging } from '../scripts/opening-day-staging-setup.mjs'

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
})
