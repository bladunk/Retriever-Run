import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { appendFile, readFile } from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { gauntletCourseRuleset, gauntletReplayVersion } from '../src/ruleset.js'

const replacementProduction = 'knifhjdbzvabgrgxskwb'
const liveProjects = new Set(['ftmewkquoghnqgteuvjq', replacementProduction])
const stagingName = 'retriever-run-staging'
const stagingAcceptanceProject = 'wmmrkshzbkvljldopvaj'
const projectRef = /^[a-z]{20}$/
const course = gauntletCourseRuleset
const season = gauntletReplayVersion

function authorizedToken(env) {
  if (env.FIRST_FLIGHT_CONFIRM !== 'verify isolated staging' || !env.SUPABASE_ACCESS_TOKEN?.trim()) {
    throw new Error('Set the protected Supabase token and confirm isolated staging')
  }
  return env.SUPABASE_ACCESS_TOKEN.trim()
}

function assertStagingRef(ref) {
  if (!projectRef.test(ref ?? '') || liveProjects.has(ref)) {
    throw new Error('Use an approved disposable staging project. Both live project refs are blocked.')
  }
}

export function configuredTarget(env) {
  const ref = env.FIRST_FLIGHT_STAGE_REF
  assertStagingRef(ref)
  return { ref, token: authorizedToken(env) }
}

function managementApi(token, fetcher) {
  const base = 'https://api.supabase.com/v1'
  return async (path, method = 'GET', body) => {
    const headers = { Authorization: 'Bearer ' + token }
    if (body) headers['Content-Type'] = 'application/json'
    const response = await fetcher(base + path, {
      method, headers, body: body && JSON.stringify(body), signal: AbortSignal.timeout(60000),
    })
    if (!response.ok) {
      const error = await response.json().catch(() => null)
      const code = /^[0-9A-Z]{5}$/.test(error?.code ?? '') ? ' (' + error.code + ')' : ''
      throw new Error(method + ' ' + path + ' returned HTTP ' + response.status + code)
    }
    if (response.status === 204) return null
    const content = await response.text()
    return content ? JSON.parse(content) : null
  }
}

function management({ ref, token }, fetcher) {
  assertStagingRef(ref)
  const request = managementApi(token, fetcher)
  return (path, method, body) => request('/projects/' + ref + path, method, body)
}

export async function resolveStaging(env, fetcher = fetch, wait = pause) {
  const request = managementApi(authorizedToken(env), fetcher)
  const configured = env.FIRST_FLIGHT_STAGE_REF
  if (configured) assertStagingRef(configured)

  const production = await request('/projects/' + replacementProduction)
  assert.equal(production.ref, replacementProduction, 'Production organization lookup returned a different project')
  const organization = production.organization_slug
  assert.ok(organization, 'Supabase did not return the organization slug')
  const organizationPath = '/organizations/' + encodeURIComponent(organization)
  const owner = await request(organizationPath).catch(error => {
    if (!error.message.includes('returned HTTP 403')) throw error
    throw new Error('Supabase returned HTTP 403 for the Free-plan check. The staging token needs Organization settings: Read only on the replacement production organization.')
  })
  assert.equal(owner.plan, 'free', 'Staging setup requires the existing Supabase organization to be on the Free plan')

  const { projects: organizationProjects, pagination } = await request(organizationPath + '/projects?limit=100')
  assert.ok(Array.isArray(organizationProjects) && pagination?.count <= organizationProjects.length,
    'Supabase did not return the complete list of projects for this organization')
  const projects = organizationProjects.filter(project => !project.is_branch && project.status !== 'REMOVED')
  let stage
  if (configured) {
    stage = projects.find(project => project.ref === configured)
    assert.ok(stage && stage.name === stagingName, 'The supplied ref must belong to the separate staging project in this Free organization')
  } else {
    const matches = projects.filter(project => project.name === stagingName)
    assert.ok(matches.length <= 1, 'More than one staging project exists. Configure its exact ref.')
    stage = matches[0]
    if (!stage) {
      assert.ok(projects.length < 2, 'The Free organization already has two projects. Keep both and resolve staging with the owner.')
      stage = await request('/projects', 'POST', {
        organization_slug: organization,
        name: stagingName,
        region: production.region,
        db_pass: randomBytes(32).toString('hex'),
        data_api_exposed_schemas: ['public'],
      })
    }
  }

  const ref = stage.ref
  assertStagingRef(ref)
  for (let attempt = 0; attempt < 48; attempt++) {
    if (stage.status === 'ACTIVE_HEALTHY') return ref
    if (!['UNKNOWN', 'COMING_UP', 'ACTIVE_UNHEALTHY', 'RESTORING', 'RESIZING', 'RESTARTING'].includes(stage.status)) {
      throw new Error('Staging project ' + ref + ' is ' + stage.status + '. Check it in the Supabase dashboard.')
    }
    await wait(5000)
    stage = await request('/projects/' + ref)
    assert.ok(stage.ref === ref && stage.organization_slug === organization,
      'Staging project moved or was replaced while provisioning')
  }
  throw new Error('Staging project ' + ref + ' is still provisioning. Retry after Supabase marks it healthy.')
}

export async function prepareStaging(target, fetcher = fetch) {
  const request = management(target, fetcher)
  const project = await request('')
  assert.ok(project.ref === target.ref || project.id === target.ref, 'Supabase project does not match the configured staging ref')
  assert.match(project.name, /(?:^|[-_\s])staging(?:$|[-_\s])/i, 'Use the separate staging project')
  const query = (sql, readOnly = true) => request('/database/query', 'POST', { query: sql, read_only: readOnly })
  const [existing] = await query(`
    select to_regnamespace('retriever_camp') is not null as camp,
           to_regnamespace('rr_support') is not null as support;
  `)
  assert.equal(existing.camp, existing.support, 'Staging has a partial install. Inspect the catalog before retrying.')
  let installed = false
  if (!existing.camp && !existing.support) {
    const sql = await readFile(new URL('./opening-day-clean-install.sql', import.meta.url), 'utf8')
    await query(sql, false)
    installed = true
  }
  const [closed] = await query(`
    select not exists (select 1 from retriever_camp.ranked_control where active or public_career_enabled) as closed,
           exists (select 1 from retriever_camp.ranked_control
                   where season = 'the-gauntlet-1' and course = 'migration-30-gauntlet-1') as gauntlet,
           (select accepting from rr_support.control where singleton) as feedback_open,
           to_regprocedure('public.rr_connected_standings(text,uuid,integer,text)') is not null as standings,
           position('migration-30-gauntlet-1' in
             pg_get_functiondef(to_regprocedure('public.rr_mastery_ticket(text)'))) > 0 as gauntlet_ticket;
  `)
  assert.ok(closed.closed && closed.gauntlet && closed.standings && closed.gauntlet_ticket
    && closed.feedback_open === false, 'Inspect partially installed or open staging controls before retrying')
  await request('/config/auth', 'PATCH', { external_anonymous_users_enabled: true })
  await request('/secrets', 'POST', [{ name: 'RR_ENABLE_GAUNTLET', value: 'true' }])
  return { installed, rankedClosed: true, feedbackClosed: true, gauntlet: course }
}

async function publishableStagingKey(request) {
  const keys = await request('/api-keys?reveal=false')
  return keys.find(entry => entry.type === 'publishable' && /^sb_publishable_[\w-]+$/.test(entry.api_key))?.api_key
}

export async function runClosedStagingSmoke(target, run, fetcher = fetch) {
  const request = management(target, fetcher)
  const project = await request('')
  assert.equal(project.ref, target.ref, 'Staging project metadata did not match the test target')
  assert.equal(project.name, stagingName, 'Use the disposable staging project')
  const key = await publishableStagingKey(request)
  assert.ok(key, 'The staging publishable key is unavailable')
  const query = (sql, readOnly) => request('/database/query', 'POST', { query: sql, read_only: readOnly })
  const [before] = await query(`
    select not exists (
      select 1 from retriever_camp.ranked_control where active or public_career_enabled
    ) as closed,
    (select accepting from rr_support.control where singleton) as feedback_open;
  `, true)
  assert.ok(before.closed && before.feedback_open === false, 'Start with staging closed')
  try {
    const result = await query(`
      update retriever_camp.ranked_control set active = true
      where season = 'the-gauntlet-1' and course = 'migration-30-gauntlet-1' and not active
        and not exists (select 1 from retriever_camp.ranked_control where active or public_career_enabled)
      returning active;
    `, false)
    assert.deepEqual(result, [{ active: true }], 'Open only the isolated Gauntlet test season')
    return await run({ url: 'https://' + target.ref + '.supabase.co', key })
  } finally {
    const result = await query(`
      update retriever_camp.ranked_control set active = false
      where season = 'the-gauntlet-1' and course = 'migration-30-gauntlet-1'
      returning active;
    `, false)
    assert.deepEqual(result, [{ active: false }], 'Close staging rankings after the test')
    console.log('Staging Gauntlet rankings closed')
  }
}

// The isolated verifier still gets the real ticket, seed and entire long-duration
// gameplay replay. Fixtures can assign its seed and age before any verification.
export async function ageLongReplayFixture(target, { ticket, player, seed, elapsed, issuedSeed = seed }, fetcher = fetch) {
  assert.equal(target.ref, stagingAcceptanceProject, 'The replay clock fixture is restricted to the disposable staging project')
  assert.ok(Number.isFinite(elapsed) && elapsed >= 590 && elapsed <= 3600, 'The fixture requires a full long gameplay replay')
  const request = management(target, fetcher)
  const result = await request('/database/query', 'POST', {
    query: [
      'update retriever_camp.mastery_tickets set issued_at = now() - make_interval(secs => $4::double precision), seed = $5::bigint',
      "where id = $1::uuid and player_id = $2::uuid and seed = $3::bigint and season = 'the-gauntlet-1'",
      "and issued_at > now() - interval '5 minutes' and checked_at is null and lease is null",
      'returning true as staged;',
    ].join(' '),
    parameters: [ticket, player, issuedSeed, Math.ceil(elapsed) + 3, seed],
    read_only: false,
  })
  assert.deepEqual(result, [{ staged: true }], 'Set the clock only for the newly issued staging test ticket')
}

export async function runIsolatedFeedbackSmoke(target, run, fetcher = fetch, wait = pause) {
  assert.equal(target.ref, stagingAcceptanceProject, 'Feedback fixtures are restricted to the disposable staging project')
  const request = management(target, fetcher)
  const project = await request('')
  assert.equal(project.ref, target.ref, 'Feedback staging target changed')
  assert.equal(project.name, stagingName, 'Use the disposable staging project')
  const key = await publishableStagingKey(request)
  assert.ok(key, 'The staging publishable key is unavailable')
  const url = 'https://' + target.ref + '.supabase.co'
  const query = (sql, readOnly, parameters = []) =>
    request('/database/query', 'POST', { query: sql, read_only: readOnly, parameters })
  assert.deepEqual(await query(
    'select accepting from rr_support.control where singleton', true,
  ), [{ accepting: false }], 'Start with feedback closed')

  const email = 'rr-staging-' + randomBytes(8).toString('hex') + '@' + target.ref + '.supabase.co'
  const password = randomBytes(32).toString('hex')
  const { mailer_autoconfirm: autoconfirm } = await request('/config/auth')
  assert.equal(typeof autoconfirm, 'boolean', 'Read the prior staging email-confirmation policy')
  const waitForAuthPolicy = async expected => {
    for (let attempt = 0; attempt < 15; attempt++) {
      const result = await fetcher(url + '/auth/v1/settings', {
        headers: { apikey: key }, signal: AbortSignal.timeout(10000),
      })
      if (result.ok && (await result.json()).mailer_autoconfirm === expected) return
      await wait(1000)
    }
    throw new Error('Live staging Auth did not report the expected email-confirmation policy')
  }
  let developer
  try {
    // Use a fixture address on the staging project domain and verify that no confirmation email is needed.
    if (!autoconfirm) await request('/config/auth', 'PATCH', { mailer_autoconfirm: true })
    await waitForAuthPolicy(true)
    const response = await fetcher(url + '/auth/v1/signup', {
      method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }), signal: AbortSignal.timeout(15000),
    })
    if (!response.ok) {
      const payload = await response.json().catch(() => null)
      const code = /^[a-z0-9_]+$/.test(payload?.error_code ?? '') ? ' (' + payload.error_code + ')' : ''
      throw new Error('Staging developer fixture signup returned HTTP ' + response.status + code)
    }
    const session = await response.json()
    developer = session.user ?? session
    assert.ok(developer?.id && developer.email_confirmed_at && !developer.is_anonymous,
      'The staging developer fixture must be confirmed and non-anonymous')
  } finally {
    if (!autoconfirm) {
      await request('/config/auth', 'PATCH', { mailer_autoconfirm: false })
      await waitForAuthPolicy(false)
    }
  }

  const developerIds = [developer.id]
  assert.deepEqual(await query(
    'insert into rr_support.developers(user_id) values ($1::uuid) returning true as enrolled',
    false, developerIds,
  ), [{ enrolled: true }])
  try {
    assert.deepEqual(await query(
      'update rr_support.control set accepting=true where singleton and not accepting returning accepting', false,
    ), [{ accepting: true }])
    return await run({ url, key }, { email, password })
  } finally {
    try {
      assert.deepEqual(await query(
        'update rr_support.control set accepting=false where singleton returning accepting', false,
      ), [{ accepting: false }])
    } finally {
      assert.deepEqual(await query(
        'delete from rr_support.developers where user_id=$1::uuid returning true as revoked', false, developerIds,
      ), [{ revoked: true }])
    }
    console.log('Staging feedback intake closed and temporary developer access revoked')
  }
}

async function checkStaging(target) {
  const base = 'https://' + target.ref + '.supabase.co'
  const request = management(target, fetch)
  const [key, response] = await Promise.all([
    publishableStagingKey(request),
    fetch(base + '/functions/v1/verify-hunt', { method: 'OPTIONS', signal: AbortSignal.timeout(15000) }),
  ])
  assert.equal(response.status, 204, 'Deployed verifier OPTIONS')
  if (!key) return { verifierHttp: response.status, publicRpcChecks: 'provide staging publishable key' }
  const rpc = async (name, args) => {
    const result = await fetch(base + '/rest/v1/rpc/' + name, {
      method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify(args), signal: AbortSignal.timeout(15000),
    })
    if (!result.ok) throw new Error(name + ' returned HTTP ' + result.status)
    return result.json()
  }
  const [board, feedback] = await Promise.all([
    rpc('rr_connected_standings', { p_scope: 'worldwide', p_camp: null, p_offset: 0, p_season: season }),
    rpc('rr_support_status', {}),
  ])
  assert.equal(board.course, course)
  assert.equal(board.open, false)
  assert.equal(feedback.status, 'closed')
  return { verifierHttp: response.status, ranked: 'closed', feedback: 'closed' }
}

async function installStagingCheckpoints(target) {
  assert.equal(target.ref, stagingAcceptanceProject)
  const request = management(target, fetch)
  const query = (sql, readOnly) => request('/database/query', 'POST', { query: sql, read_only: readOnly })
  const [state] = await query(
    "select to_regprocedure('public.rr_gauntlet_claim(uuid,uuid,integer,text)') is not null as ready," +
    " not exists (select 1 from retriever_camp.ranked_control where active) as closed",
    true,
  )
  assert.equal(state.closed, true, 'Close staging ranks before installing checkpoints')
  if (!state.ready) {
    const migration = new URL('../supabase/migrations/202612090001_gauntlet_checkpoints.sql', import.meta.url)
    await query(await readFile(migration, 'utf8'), false)
  }
  await request('/secrets', 'POST', [{ name: 'RR_ENABLE_GAUNTLET_CHECKPOINTS', value: 'true' }])
  console.log(JSON.stringify({ stagingCheckpointMigrationInstalled: true, added: !state.ready }))
}

async function inspectVerifierLimitLogs(target) {
  assert.equal(target.ref, stagingAcceptanceProject)
  const request = management(target, fetch)
  const sql = [
    'select event_message from function_logs',
    "where lower(event_message) like '%cpu time%' or lower(event_message) like '%memory limit%'",
    "or lower(event_message) like '%wall clock%' limit 25",
  ].join(' ')
  const query = new URLSearchParams({ sql, iso_timestamp_start: new Date(Date.now() - 3600000).toISOString() })
  try {
    const events = await request('/analytics/endpoints/logs?' + query)
    const sample = events.result ?? events.data ?? []
    console.log(JSON.stringify({ providerLimitLogEvents: sample.map(row => {
      const message = String(row.event_message).toLowerCase()
      return message.includes('cpu time') ? 'CPU time' : message.includes('memory') ? 'memory' : 'wall time'
    }) }))
  } catch (error) {
    const status = error.message.match(/returned HTTP (\d+)/)?.[1]
    console.log(JSON.stringify({ providerLimitLogsAvailable: false, http: status }))
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const task = process.argv[2]
    if (task === 'resolve') {
      const stagingRef = await resolveStaging(process.env)
      if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, 'ref=' + stagingRef + '\n')
      console.log(JSON.stringify({ stagingRef }))
    } else {
      assert.ok(['prepare', 'check', 'smoke', 'feedback', 'limit-logs', 'install-checkpoints'].includes(task), 'Specify resolve, prepare, check, smoke, feedback, limit-logs, or install-checkpoints')
      const target = configuredTarget(process.env)
      if (task === 'install-checkpoints') {
        assert.equal(await resolveStaging(process.env), target.ref)
        await installStagingCheckpoints(target)
      } else if (task === 'limit-logs') {
        await inspectVerifierLimitLogs(target)
      } else if (task === 'smoke') {
        assert.equal(await resolveStaging(process.env), target.ref)
        const coast = Number(process.argv[3])
        assert.ok(Number.isInteger(coast) && coast >= 8 && coast <= 3480, 'Use a bounded staging hunt')
        const { ranked } = await import('./first-flight-staging.mjs')
        const fixture = coast >= 1800 ? { setFixtureTicketAge: replay => ageLongReplayFixture(target, replay) } : {}
        const result = await runClosedStagingSmoke(target,
          config => ranked(config, randomBytes(4).toString('hex'), coast, fixture))
        console.log(JSON.stringify(result))
      } else if (task === 'feedback') {
        assert.equal(await resolveStaging(process.env), target.ref)
        const { feedback } = await import('./first-flight-staging.mjs')
        const result = await runIsolatedFeedbackSmoke(target,
          (config, credentials) => feedback(config, randomBytes(4).toString('hex'), credentials))
        console.log(JSON.stringify(result))
      } else {
        if (task === 'check') await pause(1500)
        console.log(JSON.stringify(await (task === 'prepare' ? prepareStaging(target) : checkStaging(target))))
      }
    }
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
