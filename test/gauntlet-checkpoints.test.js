import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { isolatedCamp, reviewPlayers } from '../scripts/camp-isolated-db.mjs'
import { huntHandler } from '../supabase/functions/verify-hunt/handler.js'

test('server-owned Gauntlet checkpoints resume after a lost response and commit a single canonical receipt', async t => {
  const env = await isolatedCamp()
  t.after(() => env.db.close())
  const { one } = reviewPlayers
  const { seed, trace, expected } = JSON.parse(await readFile(
    new URL('./fixtures/hosted-verifier/60-4.json', import.meta.url), 'utf8',
  ))
  await env.name(one, 'Checkpoint Test')
  await env.as(null,null,"update retriever_camp.ranked_control set active=true where season='the-gauntlet-1'")
  const ticket = await env.result('authenticated',one,'select public.rr_mastery_ticket($1) as result',[trace.course])
  assert.equal(ticket.status,'ok')
  await env.as(null,null,"update retriever_camp.mastery_tickets set seed=$2, issued_at=now()-interval '63 minutes' where id=$1",[ticket.id,seed])
  await assert.rejects(env.as('authenticated',one,
    'select public.rr_gauntlet_claim($1,$2,$3,$4)',[one,ticket.id,trace.ticks,'a'.repeat(64)]), /permission denied/)
  let discard = false
  let actor = one
  const handler = huntHandler({ origin:'https://test.example', publishable:'public-test', service:'service-test',
    authorizeGauntlet:true, gauntletCheckpoints:true, fetcher: async (url, init) => {
      if (url.endsWith('/auth/v1/user')) return Response.json({ is_anonymous:true, id:actor })
      assert.equal(init.headers.apikey,'service-test')
      const operation = url.slice(url.lastIndexOf('/') + 1)
      const fields = JSON.parse(init.body)
      const values = operation === 'rr_gauntlet_claim'
        ? [fields.p_player, fields.p_ticket, fields.p_ticks, fields.p_hash]
        : [fields.p_player, fields.p_ticket, fields.p_lease, fields.p_hash,
          operation === 'rr_gauntlet_continue' ? fields.p_checkpoint : fields.p_metrics]
      const markers = values.map((_,index)=>'$'+(index+1)).join(',')
      const result = await env.result('service_role',null,'select public.'+operation+'('+markers+') as result',values)
      if (discard && operation === 'rr_gauntlet_continue') {
        discard = false
        throw new Error('Test connection lost after checkpoint commit')
      }
      return Response.json(result)
    } })
  const replay = { ...trace, ticket:ticket.id }
  const verify = async (input = replay) => (await handler(new Request('https://test.example/functions/v1/verify-hunt', {
    method:'POST', headers:{ Authorization:'Bearer anonymous-checkpoint-fixture' }, body:JSON.stringify(input),
  }))).json()

  assert.deepEqual(await verify({ ...replay, checkpoint: { tick:trace.ticks-1 } }), { status:'pending', resume:true })
  const state = async () => (await env.as(null,null,
    'select checked_at, verifier_checkpoint from retriever_camp.mastery_tickets where id=$1',[ticket.id])).rows[0]
  const interim = await state()
  assert.equal(interim.checked_at,null)
  assert.equal(interim.verifier_checkpoint.tick,72000)
  assert.equal((await env.as(null,null,'select count(*) as n from retriever_camp.ranked_bests')).rows[0].n,0)
  assert.equal((await verify({ ...replay, actions: replay.actions.slice(0,-1) })).status,'invalid_run')
  actor = reviewPlayers.two
  assert.equal((await verify()).status,'invalid_ticket')
  actor = one

  discard = true
  assert.equal((await verify()).status,'unavailable')
  assert.equal((await state()).verifier_checkpoint.tick,144000)
  for (let index = 3; index <= 5; index++) {
    assert.deepEqual(await verify(), { status:'pending', resume:true })
    assert.equal((await state()).verifier_checkpoint.tick,index * 72000)
  }
  const success = await verify()
  assert.equal(success.status,'ok')
  const duplicate = await verify()
  assert.deepEqual(duplicate,{...success,status:'duplicate'})
  assert.equal((await state()).verifier_checkpoint,null)
  const result = await env.result('authenticated',one,'select public.rr_connected_standings(\'worldwide\',null,0,$1) as result',[trace.season])
  for (const metric of ['score','distance','duration','retrieves','combo']) {
    assert.equal(result.mine.bests[metric] ?? 0,expected[metric])
  }
})
