begin;

-- Add a distinct closed season. Keep original score namespaces and settings.
alter table retriever_camp.ranked_control drop constraint ranked_control_season_course;
alter table retriever_camp.ranked_control add constraint ranked_control_season_course check (
  (season,course) in (('great-migration-1','migration-30-phase-05'),
    ('one-more-hunt-1','migration-30-mastery-1'),
    ('the-gauntlet-1','migration-30-gauntlet-1')));
insert into retriever_camp.ranked_control(season,course,active)
values ('the-gauntlet-1','migration-30-gauntlet-1',false);

-- Reuse server admission, per-player leases and season-bound commits.
create or replace function public.rr_mastery_ticket(p_course text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  owner_id uuid := retriever_camp.caller();
  ticket retriever_camp.mastery_tickets;
  settings retriever_camp.ranked_control;
  stamp timestamptz := clock_timestamp();
begin
  if owner_id is null then return jsonb_build_object('status','auth_required'); end if;
  select * into settings from retriever_camp.ranked_control where season = case when p_course = 'migration-30-gauntlet-1'
    then 'the-gauntlet-1' else 'one-more-hunt-1' end;
  if not settings.active then return jsonb_build_object('status','closed'); end if;
  if p_course is distinct from settings.course then return jsonb_build_object('status','wrong_course'); end if;
  perform 1 from retriever_camp.players where player_id = owner_id for update;
  if not found then return jsonb_build_object('status','profile_required'); end if;
  if (select count(*) from retriever_camp.mastery_tickets
      where player_id = owner_id and issued_at > stamp - interval '1 minute') >= 4
     or (select count(*) from retriever_camp.mastery_tickets
      where player_id = owner_id and issued_at > stamp - interval '1 day') >= 60 then
    return jsonb_build_object('status','rate_limited');
  end if;
  -- No auth or member identifier is derived from the seed.
  insert into retriever_camp.mastery_tickets(player_id,season,seed,issued_at)
  values (owner_id, settings.season, ('x' || left(replace(gen_random_uuid()::text,'-',''),8))::bit(32)::bigint, stamp)
  returning * into ticket;
  return jsonb_build_object('status','ok','id',ticket.id,'seed',ticket.seed,'season',ticket.season,
    'course',settings.course,'expires',stamp + interval '48 hours');
end $$;

create or replace function public.rr_mastery_claim(p_player uuid, p_ticket uuid, p_ticks integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  ticket retriever_camp.mastery_tickets;
  settings retriever_camp.ranked_control;
  stamp timestamptz := clock_timestamp();
begin
  if p_ticks is null or p_ticks not between 240 and 432000 then return jsonb_build_object('status','invalid_run'); end if;
  select * into ticket from retriever_camp.mastery_tickets where id = p_ticket and player_id = p_player for update;
  if not found then return jsonb_build_object('status','invalid_ticket'); end if;
  if ticket.checked_at is not null then
    return jsonb_build_object('status',case when ticket.accepted then 'duplicate' else 'invalid_run' end,
      'improved',ticket.new_best,'honors',ticket.new_honors);
  end if;
  if ticket.issued_at < stamp - interval '48 hours' then return jsonb_build_object('status','expired'); end if;
  select * into settings from retriever_camp.ranked_control where season = ticket.season;
  if not found or not settings.active then return jsonb_build_object('status','closed'); end if;
  if stamp - ticket.issued_at + interval '2 seconds' < p_ticks * interval '1 second' / 120
    then return jsonb_build_object('status','invalid_run'); end if;
  if ticket.lease_until > stamp then return jsonb_build_object('status','pending'); end if;
  -- Serialize only the small admission check, outside replay computation.
  perform pg_advisory_xact_lock(412935,12);
  if exists (select 1 from retriever_camp.mastery_tickets where player_id=p_player and lease_until>stamp)
    or (select count(*) from retriever_camp.mastery_tickets where lease_until>stamp)>=4
    then return jsonb_build_object('status','rate_limited'); end if;
  update retriever_camp.mastery_tickets set lease = gen_random_uuid(), lease_until = stamp + interval '30 seconds', claimed_ticks=p_ticks
  where id = p_ticket returning * into ticket;
  return jsonb_build_object('status','ok','seed',ticket.seed,'lease',ticket.lease,
    'season',ticket.season,'course',settings.course);
end $$;

create or replace function public.rr_connected_profile(p_nickname text,p_season text default 'one-more-hunt-1')
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce((
    select jsonb_build_object('status','ok','nickname',p.nickname,'season',p_season,
      'records',coalesce(records.data,'{}'::jsonb), 'career',case when c.player_id is not null then
        jsonb_build_object('level',c.level,'migration_complete',c.migration_complete) end)
    from retriever_camp.players p left join retriever_camp.public_careers c on c.player_id=p.player_id and exists(
      select 1 from retriever_camp.ranked_control where season='one-more-hunt-1' and public_career_enabled)
    cross join lateral (
      select jsonb_object_agg(b.metric,b.value) as data from retriever_camp.ranked_bests b
        where b.player_id=p.player_id and b.season=p_season
    ) records
    where lower(p.nickname)=lower(p_nickname) and (records.data is not null or c.player_id is not null)
      and exists (select 1 from retriever_camp.ranked_control where season=p_season)
  ),'{"status":"not_found"}'::jsonb)
$$;

notify pgrst, 'reload schema';
commit;
