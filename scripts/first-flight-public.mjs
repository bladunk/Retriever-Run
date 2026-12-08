import { createHash } from 'node:crypto'

const base = new URL('https://bladunk.github.io/Retriever-Run/')
const fetchOptions = { signal: AbortSignal.timeout(20000) }
const manifestResponse = await fetch(new URL('content-manifest.json', base), fetchOptions)
if (!manifestResponse.ok) throw new Error('Published manifest is unavailable')
const manifest = await manifestResponse.json()
const transport = manifest.assets.find(({ path }) => /\/camp-transport-[^/]+\.js$/.test(path))
if (!transport) throw new Error('Published transport was not found')
const response = await fetch(new URL(transport.path, base), fetchOptions)
if (!response.ok) throw new Error('Published transport is unavailable')
const bytes = Buffer.from(await response.arrayBuffer())
if (createHash('sha256').update(bytes).digest('hex') !== transport.sha256)
  throw new Error('Published transport digest did not match')
const moduleText = bytes.toString()
const url = moduleText.match(/https:\/\/[a-z]{20}\.supabase\.co/)?.[0]
const key = moduleText.match(/sb_publishable_[\w-]+/)?.[0]
if (!url || !key) throw new Error('Published browser backend configuration is missing')

async function request(path, method = 'GET', args) {
  const headers = { apikey: key }
  if (args) headers['Content-Type'] = 'application/json'
  const result = await fetch(url + path, {
    method, headers, body: args && JSON.stringify(args), signal: AbortSignal.timeout(20000),
  })
  const data = await result.json().catch(() => ({}))
  return { http: result.status, data }
}
async function rpc(name, args) {
  const { http, data } = await request('/rest/v1/rpc/' + name, 'POST', args)
  return { http, code: data.code, status: data.status, season: data.season, course: data.course,
    open: data.open, totalRanked: data.total_ranked, rows: data.rows?.length,
    accepting: data.accepting }
}

const scope = { p_scope: 'worldwide', p_camp: null, p_offset: 0 }
const [settings, worldwide, legacy, gauntlet, mastery, feedback, verifier] = await Promise.all([
  request('/auth/v1/settings'),
  rpc('rr_worldwide_standings', { p_offset: 0 }),
  rpc('rr_ranked_board', { ...scope, p_metric: 'score' }),
  rpc('rr_connected_standings', { ...scope, p_season: 'the-gauntlet-1' }),
  rpc('rr_connected_standings', { ...scope, p_season: 'one-more-hunt-1' }),
  rpc('rr_support_status', {}),
  request('/functions/v1/verify-hunt', 'OPTIONS'),
])
console.log(JSON.stringify({
  inspectedAt: new Date().toISOString(), build: manifest.app, manifest: manifest.version,
  project: new URL(url).hostname.split('.')[0],
  anonymousAuth: { http: settings.http, enabled: settings.data.external?.anonymous_users,
    signupDisabled: settings.data.disable_signup },
  worldwide, legacy, gauntlet, mastery, feedback, verifier: { http: verifier.http, code: verifier.data.code },
}, null, 2))
