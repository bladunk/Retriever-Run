import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { isolatedCamp } from '../scripts/camp-isolated-db.mjs'
import { stagingConfig } from '../scripts/first-flight-staging.mjs'

test('hosted acceptance configuration rejects production, mismatched hosts and privileged credentials', () => {
  const config = {
    FIRST_FLIGHT_CONFIRM: 'verify isolated staging',
    FIRST_FLIGHT_STAGE_REF: 'abcdefghijklmnopqrst',
    FIRST_FLIGHT_STAGE_URL: 'https://abcdefghijklmnopqrst.supabase.co',
    FIRST_FLIGHT_STAGE_KEY: 'sb_publishable_fixture',
  }
  assert.deepEqual(stagingConfig(config),
    { url: config.FIRST_FLIGHT_STAGE_URL, key: config.FIRST_FLIGHT_STAGE_KEY })
  for (const changes of [
    { FIRST_FLIGHT_CONFIRM: '' },
    { FIRST_FLIGHT_STAGE_KEY: 'sb_secret_fixture' },
    { FIRST_FLIGHT_STAGE_URL: 'https://abcdefghijklmnopqrst.supabase.co.invalid.net' },
    { FIRST_FLIGHT_STAGE_REF: 'ftmewkquoghnqgteuvjq',
      FIRST_FLIGHT_STAGE_URL: 'https://ftmewkquoghnqgteuvjq.supabase.co' },
  ]) assert.throws(() => stagingConfig({ ...config, ...changes }), /isolated Supabase project/)
})

test('private catalog inventory is read-only, with and without optional schemas or migration history', async t => {
  const sql = await readFile(new URL('../scripts/first-flight-inventory.sql', import.meta.url), 'utf8')
  const empty = new PGlite()
  const installed = await isolatedCamp()
  t.after(async () => {
    await empty.close()
    await installed.db.close()
  })
  await empty.exec('create role anon; create role authenticated; create role service_role')
  const [,,,, missing] = await empty.exec(sql)
  assert.equal(missing.rows.length, 1)
  assert.equal(missing.rows[0].feedback_intake, null)
  const results = await installed.db.exec(sql)
  assert.match(results[3].rows[0].season_controls, /migration-30-gauntlet-1/)
  const routines = results[5].rows
  assert.ok(routines.every(row => row.installed))
  const claim = routines.find(row => row.signature.startsWith('public.rr_mastery_claim'))
  assert.equal(claim.anon_execute || claim.authenticated_execute, false)
  assert.equal(claim.service_execute, true)
  assert.equal((await installed.db.query(
    "select active from retriever_camp.ranked_control where season='the-gauntlet-1'",
  )).rows[0].active, false)
})
