import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { gauntletCourseRuleset, gauntletReplayVersion } from '../src/ruleset.js'

const liveProjects = new Set(['ftmewkquoghnqgteuvjq', 'knifhjdbzvabgrgxskwb'])
const course = gauntletCourseRuleset
const season = gauntletReplayVersion

export function configuredTarget(env) {
  const ref = env.FIRST_FLIGHT_STAGE_REF
  const token = env.SUPABASE_ACCESS_TOKEN
  if (env.FIRST_FLIGHT_CONFIRM !== 'verify isolated staging'
      || !/^[a-z]{20}$/.test(ref ?? '') || liveProjects.has(ref) || !token?.trim()) {
    throw new Error('Set an approved disposable staging project and the protected Supabase token. Both live project refs are blocked.')
  }
  return { ref, token }
}

function management({ ref, token }, fetcher) {
  const base = 'https://api.supabase.com/v1/projects/' + ref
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

async function checkStaging(target) {
  const base = 'https://' + target.ref + '.supabase.co'
  const request = management(target, fetch)
  const [keys, response] = await Promise.all([
    request('/api-keys?reveal=false'),
    fetch(base + '/functions/v1/verify-hunt', { method: 'OPTIONS', signal: AbortSignal.timeout(15000) }),
  ])
  assert.equal(response.status, 204, 'Deployed verifier OPTIONS')
  const key = keys.find(entry => entry.type === 'publishable' && /^sb_publishable_[\w-]+$/.test(entry.api_key))?.api_key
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

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const target = configuredTarget(process.env)
    const task = process.argv[2]
    assert.ok(task === 'prepare' || task === 'check', 'Specify prepare or check')
    if (task === 'check') await pause(1500)
    console.log(JSON.stringify(await (task === 'prepare' ? prepareStaging(target) : checkStaging(target))))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
