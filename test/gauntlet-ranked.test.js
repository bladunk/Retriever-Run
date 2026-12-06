import test from 'node:test'
import assert from 'node:assert/strict'
import { isolatedCamp, reviewPlayers } from '../scripts/camp-isolated-db.mjs'
import { simulateMastery } from '../scripts/mastery-survey.mjs'
import { huntHandler } from '../supabase/functions/verify-hunt/handler.js'
import { gauntletCourseRuleset, gauntletReplayVersion, masteryCourseRuleset } from '../src/ruleset.js'

const { one, two } = reviewPlayers

test('Gauntlet tickets start closed and replay-derived standings stay in their own season', async t => {
  const env = await isolatedCamp()
  t.after(() => env.db.close())
  const call = (role, actor, name, ...args) =>
    env.result(role,actor,'select public.rr_'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as result',args)
  await env.name(one,'Marsh Test')
  await env.name(two,'Alpine Test')
  assert.equal((await call('authenticated',one,'mastery_ticket',gauntletCourseRuleset)).status,'closed')
  assert.equal((await call('anon',null,'connected_standings','worldwide',null,0,gauntletReplayVersion)).open,false)
  assert.equal((await call('anon',null,'mastery_ticket',gauntletCourseRuleset).catch(error => error.code)),'42501')
  await assert.rejects(call('authenticated',one,'mastery_claim',one,two,300), /permission denied/)
  await env.as(null,null,'update retriever_camp.ranked_control set active=true where season=$1',[gauntletReplayVersion])
  assert.equal((await call('authenticated',one,'mastery_ticket',masteryCourseRuleset)).status,'closed')
  const run = simulateMastery(7,660,{gauntlet:true,coastAt:635})
  assert.ok(run.contact && run.elapsed >= 635)
  const ticket = await call('authenticated',one,'mastery_ticket',gauntletCourseRuleset)
  assert.equal(ticket.course,gauntletCourseRuleset)
  assert.equal(ticket.season,gauntletReplayVersion)
  assert.ok(Number.isSafeInteger(ticket.seed))
  await env.as(null,null,"update retriever_camp.mastery_tickets set seed=7 where id=$1",[ticket.id])
  let actor = one
  const handler = options => huntHandler({ origin:'https://isolated.test', publishable:'public-fixture', service:'service-fixture',
    ...options, async fetcher(url,init) {
      if (url.endsWith('/user')) return Response.json({ is_anonymous:true,id:actor })
      assert.equal(init.headers.apikey,'service-fixture')
      const body=JSON.parse(init.body)
      const name=url.split('/rr_').at(-1)
      const rest=name.endsWith('_claim') ? [body.p_ticks] : [body.p_lease,body.p_metrics]
      return Response.json(await call('service_role',null,name,body.p_player,body.p_ticket,...rest))
    } })
  const send = async (verify, body, auth = true) => (await verify(new Request('https://isolated.test/verify', {
    method:'POST', headers:auth ? { Authorization:'Bearer synthetic-token-for-local-verify' } : {},
    body:JSON.stringify(body),
  }))).json()
  const input = {...run.trace,ticket:ticket.id}
  const verify = handler({ authorizeGauntlet:true })
  assert.equal((await send(handler({}),input)).status,'invalid_run')
  assert.equal((await send(verify,input,false)).status,'auth_required')
  assert.equal((await send(verify,{...input,season:'one-more-hunt-1'})).status,'invalid_run')
  assert.equal((await send(verify,input)).status,'invalid_run')
  await env.as(null,null,"update retriever_camp.mastery_tickets set issued_at=now()-interval '1 hour' where id=$1",[ticket.id])
  actor = two
  assert.equal((await send(verify,input)).status,'invalid_ticket')
  actor = one
  assert.equal((await send(verify,input)).status,'ok')
  assert.equal((await send(verify,input)).status,'duplicate')
  const board = await call('authenticated',one,'connected_standings','worldwide',null,0,gauntletReplayVersion)
  assert.equal(board.mine.rank,1)
  assert.equal(board.mine.bests.score,run.metrics.score)
  assert.equal(board.mine.bests.duration,run.metrics.duration)
  assert.equal(board.mine.bests.distance,run.metrics.distance)
  assert.deepEqual((await call('anon',null,'connected_standings','worldwide',null,0,'one-more-hunt-1')).rows,[])
  assert.equal((await call('anon',null,'connected_profile','Marsh Test',gauntletReplayVersion)).status,'ok')
  assert.equal((await call('anon',null,'connected_profile','Marsh Test','one-more-hunt-1')).status,'not_found')

  const expired = await call('authenticated',one,'mastery_ticket',gauntletCourseRuleset)
  await env.as(null,null,"update retriever_camp.mastery_tickets set issued_at=now()-interval '49 hours' where id=$1",[expired.id])
  assert.equal((await send(verify,{...input,ticket:expired.id})).status,'expired')
  await env.as(null,null,'update retriever_camp.ranked_control set active=false where season=$1',[gauntletReplayVersion])
  assert.equal((await call('authenticated',two,'mastery_ticket',gauntletCourseRuleset)).status,'closed')
  const retained = await call('anon',null,'connected_standings','worldwide',null,0,gauntletReplayVersion)
  assert.equal(retained.open,false)
  assert.equal(retained.rows[0].value,run.metrics.score)
})
