import { masteryReplayVersion, rankedCourse, rankedVersion, validMasteryTrace, validRankedTrace,
  validGauntletTrace, verifyGauntletReplay, verifyGauntletSegment, verifyMasteryReplay, verifyRankedReplay } from '../../../src/ranked-replay.js'
import { masteryCourseRuleset, gauntletCourseRuleset, gauntletReplayVersion } from '../../../src/ruleset.js'

const maxBodyBytes = 20 * 1024
const maxMasteryBodyBytes = 80 * 1024
const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Cache-Control': 'no-store',
}
const reply = (status, data) => Response.json(data, { status, headers: cors })
// esbuild removes this instrumentation from the production verifier bundle.
const stagingOrigin = 'https://wmmrkshzbkvljldopvaj.supabase.co'

async function boundedBody(request, limit) {
  if (!request.body || Number(request.headers.get('content-length')) > limit) return null
  const reader = request.body.getReader()
  const encoder = new TextDecoder('utf-8', { fatal: true })
  let length = 0
  let text = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) return { value: JSON.parse(text + encoder.decode()), bytes: length }
      length += value.byteLength
      if (length > limit) {
        void reader.cancel()
        return null
      }
      text += encoder.decode(value, { stream: true })
    }
  } catch { return null }
  finally { reader.releaseLock() }
}

async function replayFingerprint(input) {
  const bytes = new TextEncoder().encode(JSON.stringify([input.course, input.season, input.ticks, input.actions]))
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return Array.from(digest, value => value.toString(16).padStart(2, '0')).join('')
}

export function huntHandler({ origin = '', publishable = '', service = '', authorizeMastery = false,
  authorizeGauntlet = false, gauntletCheckpoints = false, fetcher = fetch } = {}) {
  async function rpc(name, body) {
    const response = await fetcher(origin + '/rest/v1/rpc/' + name, {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: service, Authorization: 'Bearer ' + service },
      body: JSON.stringify(body), signal: AbortSignal.timeout(4500),
    })
    if (!response.ok) throw new Error('verification_unavailable')
    return response.json()
  }
  return async request => {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (request.method !== 'POST') return reply(405, { status: 'invalid_method' })
    const encoding = request.headers.get('Content-Encoding')
    if (encoding && encoding !== 'identity') return reply(415, { status: 'invalid_run' })
    const bearer = request.headers.get('Authorization')
    if (!bearer || !/^Bearer [\w.-]{20,4000}$/i.test(bearer)) return reply(200, { status: 'auth_required' })
    if (!origin || !publishable || !service) return reply(503, { status: 'unavailable' })
    const packet = await boundedBody(request, (authorizeMastery || authorizeGauntlet) ? maxMasteryBodyBytes : maxBodyBytes)
    const input = packet?.value
    const mastery = authorizeMastery && input?.course === masteryCourseRuleset && input?.season === masteryReplayVersion
    const gauntlet = authorizeGauntlet && input?.course === gauntletCourseRuleset && input?.season === gauntletReplayVersion
    const modern = gauntlet || mastery
    const legacy = packet?.bytes <= maxBodyBytes && input?.course === rankedCourse && input?.season === rankedVersion
    if (typeof input?.ticket !== 'string' || !idPattern.test(input.ticket) ||
        !(gauntlet ? validGauntletTrace(input) : mastery ? validMasteryTrace(input) : legacy && validRankedTrace(input)))
      return reply(200, { status: 'invalid_run' })
    try {
      const auth = await fetcher(origin + '/auth/v1/user', {
        headers: { apikey: publishable, Authorization: bearer }, signal: AbortSignal.timeout(4500),
      })
      if (auth.status === 401 || auth.status === 403) return reply(200, { status: 'auth_required' })
      if (!auth.ok) return reply(503, { status: 'unavailable' })
      const user = await auth.json()
      if (user.is_anonymous !== true || !idPattern.test(user.id)) return reply(200, { status: 'auth_required' })
      const ticket = { p_player: user.id, p_ticket: input.ticket }
      const segmented = gauntlet && gauntletCheckpoints
      const fingerprint = segmented ? await replayFingerprint(input) : null
      const claim = segmented
        ? await rpc('rr_gauntlet_claim', { ...ticket, p_ticks: input.ticks, p_hash: fingerprint })
        : await rpc(modern ? 'rr_mastery_claim' : 'rr_ranked_claim', { ...ticket, p_ticks: input.ticks })
      if (claim.status !== 'ok') return reply(200, claim)
      if (modern && (claim.course !== input.course || claim.season !== input.season))
        return reply(200, { status: 'invalid_run' })
      const profile = typeof __RR_STAGE_VERIFIER_PROFILE__ !== 'undefined' && __RR_STAGE_VERIFIER_PROFILE__ && origin === stagingOrigin
      const started = profile ? performance.now() : 0
      const verified = segmented ? verifyGauntletSegment(claim.seed, input, claim.checkpoint)
        : gauntlet ? verifyGauntletReplay(claim.seed, input)
        : mastery ? verifyMasteryReplay(claim.seed, input) : verifyRankedReplay(claim.seed, input)
      const computeMs = profile ? performance.now() - started : 0
      const memory = profile ? globalThis.Deno?.memoryUsage?.() : undefined
      const lease = { ...ticket, p_lease: claim.lease }
      const committed = segmented
        ? verified?.checkpoint
          ? await rpc('rr_gauntlet_continue', { ...lease, p_hash: fingerprint, p_checkpoint: verified.checkpoint })
          : await rpc('rr_gauntlet_finish', { ...lease, p_hash: fingerprint, p_metrics: verified })
        : await rpc(modern ? 'rr_mastery_commit' : 'rr_ranked_commit', { ...lease, p_metrics: verified })
      const result = reply(200, committed)
      if (typeof __RR_STAGE_VERIFIER_PROFILE__ !== 'undefined' && __RR_STAGE_VERIFIER_PROFILE__ && profile) {
        result.headers.set('server-timing', 'replay;dur=' + computeMs.toFixed(1))
        const worker = globalThis.Deno?.env?.get('SB_EXECUTION_ID')
        if (worker) result.headers.set('x-rr-profile-worker', worker)
        if (memory) result.headers.set('x-rr-profile-memory',
          JSON.stringify({ heapUsed: memory.heapUsed, heapTotal: memory.heapTotal, rss: memory.rss }))
      }
      return result
    } catch {
      return reply(503, { status: 'unavailable' })
    }
  }
}
