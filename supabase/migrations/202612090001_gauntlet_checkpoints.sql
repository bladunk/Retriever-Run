begin;

alter table retriever_camp.mastery_tickets
  add column verifier_hash text check (verifier_hash ~ '^[0-9a-f]{64}$'),
  add column verifier_checkpoint jsonb check (
    jsonb_typeof(verifier_checkpoint) = 'object'
    and octet_length(verifier_checkpoint::text) <= 65536
  );

-- Claims still go through the signed-ticket admission, timing and workload checks.
-- Only a service verifier can read or advance a checkpoint.
create function public.rr_gauntlet_claim(p_player uuid, p_ticket uuid, p_ticks integer, p_hash text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  ticket retriever_camp.mastery_tickets;
  claim jsonb;
begin
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('status','invalid_run');
  end if;
  select * into ticket from retriever_camp.mastery_tickets
    where id=p_ticket and player_id=p_player and season='the-gauntlet-1' for update;
  if not found then return jsonb_build_object('status','invalid_ticket'); end if;
  if ticket.verifier_hash is not null and ticket.verifier_hash <> p_hash then
    return jsonb_build_object('status','invalid_run');
  end if;

  claim := public.rr_mastery_claim(p_player,p_ticket,p_ticks);
  if claim->>'status' = 'ok' then
    update retriever_camp.mastery_tickets set verifier_hash=p_hash where id=p_ticket;
    return claim || jsonb_build_object('checkpoint',ticket.verifier_checkpoint);
  end if;
  return claim;
end $$;

create function public.rr_gauntlet_continue(p_player uuid, p_ticket uuid, p_lease uuid, p_hash text, p_checkpoint jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  ticket retriever_camp.mastery_tickets;
  next_tick integer;
begin
  select * into ticket from retriever_camp.mastery_tickets
    where id=p_ticket and player_id=p_player and season='the-gauntlet-1' for update;
  if not found then return jsonb_build_object('status','invalid_ticket'); end if;
  if ticket.verifier_hash is null or ticket.verifier_hash is distinct from p_hash then
    return jsonb_build_object('status','invalid_run');
  end if;
  if ticket.checked_at is not null or ticket.lease is null or ticket.lease is distinct from p_lease
    or ticket.lease_until < clock_timestamp() then return jsonb_build_object('status','pending'); end if;
  if not exists (select 1 from retriever_camp.ranked_control where season=ticket.season and active for share)
    then return jsonb_build_object('status','closed'); end if;
  if jsonb_typeof(p_checkpoint) is distinct from 'object' or octet_length(p_checkpoint::text)>65536
    or coalesce(p_checkpoint->>'tick','') !~ '^[0-9]{1,6}$' then
    return jsonb_build_object('status','invalid_run');
  end if;
  next_tick := (p_checkpoint->>'tick')::integer;
  -- One fixed segment can be recorded for each successful lease.
  if next_tick <> coalesce((ticket.verifier_checkpoint->>'tick')::integer,0) + 72000
    or next_tick >= ticket.claimed_ticks then return jsonb_build_object('status','invalid_run'); end if;
  update retriever_camp.mastery_tickets set verifier_checkpoint=p_checkpoint, lease=null, lease_until=null
    where id=p_ticket;
  return jsonb_build_object('status','pending','resume',true);
end $$;

create function public.rr_gauntlet_finish(p_player uuid, p_ticket uuid, p_lease uuid, p_hash text, p_metrics jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  ticket retriever_camp.mastery_tickets;
  result jsonb;
begin
  -- Take the player lock first, matching rr_mastery_commit's lock order.
  perform 1 from retriever_camp.players where player_id=p_player for update;
  if not found then return jsonb_build_object('status','invalid_ticket'); end if;
  select * into ticket from retriever_camp.mastery_tickets
    where id=p_ticket and player_id=p_player and season='the-gauntlet-1' for update;
  if not found then return jsonb_build_object('status','invalid_ticket'); end if;
  if ticket.verifier_hash is null or ticket.verifier_hash is distinct from p_hash then
    return jsonb_build_object('status','invalid_run');
  end if;
  if p_metrics is not null and ticket.checked_at is null
    and coalesce((ticket.verifier_checkpoint->>'tick')::integer,0) + 72000 < ticket.claimed_ticks then
    return jsonb_build_object('status','invalid_run');
  end if;

  result := public.rr_mastery_commit(p_player,p_ticket,p_lease,p_metrics);
  if result->>'status' in ('ok','duplicate','invalid_run') then
    update retriever_camp.mastery_tickets set verifier_checkpoint=null
      where id=p_ticket and checked_at is not null;
  end if;
  return result;
end $$;

revoke all on function public.rr_gauntlet_claim(uuid,uuid,integer,text),
  public.rr_gauntlet_continue(uuid,uuid,uuid,text,jsonb),
  public.rr_gauntlet_finish(uuid,uuid,uuid,text,jsonb) from public, anon, authenticated;
grant execute on function public.rr_gauntlet_claim(uuid,uuid,integer,text),
  public.rr_gauntlet_continue(uuid,uuid,uuid,text,jsonb),
  public.rr_gauntlet_finish(uuid,uuid,uuid,text,jsonb) to service_role;
notify pgrst,'reload schema';

commit;
