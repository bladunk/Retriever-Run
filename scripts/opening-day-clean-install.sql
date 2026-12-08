-- Retriever Run Opening Day. Fresh Supabase project only.
-- Source: bladunk/Retriever-Run at 0a5807f4b59ad9aabf1fca52882ca8d31dcc5490.
-- One atomic transaction. The only changes to the migrations are the removal
-- of their separate BEGIN/COMMIT wrappers and a shared preflight/postflight.
-- This dashboard install does not write to the Supabase CLI migration ledger.

begin;

do $rr_clean_install$
begin
  if to_regnamespace('retriever_camp') is not null
    or to_regnamespace('rr_support') is not null
    or to_regprocedure('public.rr_camp_nickname(text)') is not null
    or to_regprocedure('public.rr_support_status()') is not null then
    raise exception 'Retriever Run objects already exist. Stop and run the read-only inventory.';
  end if;
  if to_regclass('auth.users') is null
    or to_regprocedure('auth.uid()') is null
    or to_regprocedure('auth.jwt()') is null then
    raise exception 'Supabase Auth prerequisites are missing.';
  end if;
end
$rr_clean_install$;

-- Source: 202611220001_worldwide_camp.sql
-- SHA-256 before removing transaction wrappers: 134b48e2f8648f16cd5f18a6b198a0f7e444716a0ec3dd0d98181159875170c0
create schema retriever_camp;
revoke all on schema retriever_camp from public, anon, authenticated;

create table retriever_camp.players (
  player_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 3 and 20),
  renamed_at timestamptz not null,
  score integer not null default 0,
  distance integer not null default 0,
  retrieves integer not null default 0,
  score_at timestamptz,
  distance_at timestamptz,
  retrieves_at timestamptz
);
create unique index rr_camp_nickname_key on retriever_camp.players (lower(nickname));
create index rr_camp_score_idx on retriever_camp.players (score desc, score_at, player_id) where score_at is not null;
create index rr_camp_distance_idx on retriever_camp.players (distance desc, distance_at, player_id) where score_at is not null;
create index rr_camp_retrieves_idx on retriever_camp.players (retrieves desc, retrieves_at, player_id) where score_at is not null;

-- Keep a narrow receipt rather than a public list of every run.
create table retriever_camp.receipts (
  run_id uuid primary key,
  player_id uuid not null references retriever_camp.players(player_id) on delete cascade,
  submitted_at timestamptz not null
);
create index rr_camp_receipts_rate_idx on retriever_camp.receipts (player_id, submitted_at desc);

alter table retriever_camp.players enable row level security;
alter table retriever_camp.receipts enable row level security;
revoke all on all tables in schema retriever_camp from public, anon, authenticated;

create function retriever_camp.caller() returns uuid
language sql stable set search_path = ''
as $$
  select case when auth.jwt() ->> 'is_anonymous' = 'true' then auth.uid() end
$$;

create function public.rr_camp_nickname(p_nickname text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  caller_id uuid := retriever_camp.caller();
  clean text;
  folded text;
  old retriever_camp.players%rowtype;
  stamp timestamptz := statement_timestamp();
begin
  if caller_id is null then return jsonb_build_object('status', 'auth_required'); end if;
  if p_nickname is null or length(p_nickname) > 80 then
    return jsonb_build_object('status', 'invalid_name');
  end if;
  clean := btrim(regexp_replace(p_nickname, '[[:space:]]+', ' ', 'g'));
  if clean !~ '^[A-Za-z0-9][A-Za-z0-9 _-]{1,18}[A-Za-z0-9]$' then
    return jsonb_build_object('status', 'invalid_name');
  end if;
  folded := regexp_replace(translate(lower(clean), '013457', 'oieast'), '[^a-z]', '', 'g');
  if folded ~ '(fuck|shit|bitch|cunt|nigger|faggot|whore|nazi|killyourself)'
      or folded in ('admin', 'administrator', 'moderator', 'staff', 'system', 'official', 'retrieverrun', 'supabase', 'github') then
    return jsonb_build_object('status', 'invalid_name');
  end if;

  -- Serialize the first claim, renames, and retries for this identity.
  perform pg_advisory_xact_lock(hashtextextended(caller_id::text, 412096));
  select * into old from retriever_camp.players where player_id = caller_id;
  if old.nickname = clean then
    return jsonb_build_object('status', 'ok', 'nickname', old.nickname);
  end if;
  if old.renamed_at > stamp - interval '1 hour' then
    return jsonb_build_object('status', 'rename_wait');
  end if;
  begin
    insert into retriever_camp.players as player (player_id, nickname, renamed_at)
    values (caller_id, clean, stamp)
    on conflict (player_id) do update set nickname = excluded.nickname, renamed_at = excluded.renamed_at;
  exception when unique_violation then
    return jsonb_build_object('status', 'name_taken');
  end;
  return jsonb_build_object('status', 'ok', 'nickname', clean);
end
$$;

create function public.rr_camp_submit(
  p_run_id uuid, p_score integer, p_distance integer, p_retrieves integer, p_duration_ms integer
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  caller_id uuid := retriever_camp.caller();
  stamp timestamptz := statement_timestamp();
  length_seconds numeric := p_duration_ms / 1000.0;
  records retriever_camp.players%rowtype;
  receipt_owner uuid;
begin
  if caller_id is null then return jsonb_build_object('status', 'auth_required'); end if;
  if p_run_id is null or p_run_id::text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
      or p_score is null or p_distance is null or p_retrieves is null or p_duration_ms is null
      or p_duration_ms not between 2000 and 14400000
      or p_distance < 11 * length_seconds - 2
      or p_distance > least(29 * length_seconds, 11 * length_seconds + .14 * length_seconds ^ 2) + 2
      or p_retrieves < 0 or p_retrieves > floor(length_seconds / .85) + 1
      or p_score < p_distance + p_retrieves::bigint * 75
      or p_score > p_distance + 450 * ceil(length_seconds) + 350
      or (p_score::bigint - p_distance) % 5 <> 0 then
    return jsonb_build_object('status', 'invalid_run');
  end if;

  -- Lock the player's row before the receipt/rate checks and personal best update.
  select * into records from retriever_camp.players where player_id = caller_id for update;
  if not found then return jsonb_build_object('status', 'profile_required'); end if;
  select player_id into receipt_owner from retriever_camp.receipts where run_id = p_run_id;
  if receipt_owner is null then
    if (select count(*) from retriever_camp.receipts
        where player_id = caller_id and submitted_at > stamp - interval '1 minute') >= 12 then
      return jsonb_build_object('status', 'rate_limited');
    end if;

    insert into retriever_camp.receipts (run_id, player_id, submitted_at)
    values (p_run_id, caller_id, stamp) on conflict (run_id) do nothing;
    if found then
      update retriever_camp.players set
        score_at = case when score_at is null or p_score > score then stamp else score_at end,
        distance_at = case when distance_at is null or p_distance > distance then stamp else distance_at end,
        retrieves_at = case when retrieves_at is null or p_retrieves > retrieves then stamp else retrieves_at end,
        score = greatest(score, p_score),
        distance = greatest(distance, p_distance),
        retrieves = greatest(retrieves, p_retrieves)
      where player_id = caller_id returning * into records;
      return jsonb_build_object('status', 'ok', 'score', records.score,
        'distance', records.distance, 'retrieves', records.retrieves);
    end if;
    select player_id into receipt_owner from retriever_camp.receipts where run_id = p_run_id;
  end if;
  if receipt_owner is distinct from caller_id then return jsonb_build_object('status', 'invalid_run'); end if;
  return jsonb_build_object('status', 'duplicate', 'score', records.score,
    'distance', records.distance, 'retrieves', records.retrieves);
end
$$;

create function public.rr_camp_board(p_metric text, p_offset integer default 0, p_limit integer default 25)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  caller_id uuid := retriever_camp.caller();
  start_at integer := greatest(0, least(100, coalesce(p_offset, 0)));
  page_size integer := least(100 - start_at, greatest(1, least(25, coalesce(p_limit, 25))));
  stamp_column text;
  page_rows jsonb;
  own_row jsonb;
begin
  if p_metric is null or p_metric not in ('score', 'distance', 'retrieves') then
    return jsonb_build_object('status', 'invalid_metric');
  end if;
  stamp_column := p_metric || '_at';
  -- Identifiers come exclusively from the allowlist above. Caller values are bound.
  execute format(
    'select coalesce(jsonb_agg(to_jsonb(rows) order by rows.rank), ''[]''::jsonb)
     from (
       select ($1 + row_number() over (order by %1$I desc, %2$I, player_id)) as rank,
         nickname, score, distance, retrieves, %2$I as recorded_at
       from (
         select player_id, nickname, score, distance, retrieves, %2$I
         from retriever_camp.players where score_at is not null
         order by %1$I desc, %2$I, player_id offset $1 limit $2
       ) page
     ) rows', p_metric, stamp_column) into page_rows using start_at, page_size + (start_at + page_size < 100)::integer;
  if caller_id is not null then
    execute format(
      'select jsonb_build_object(
         ''rank'', 1 + (select count(*) from retriever_camp.players a where a.score_at is not null
           and (-a.%1$I, a.%2$I, a.player_id) < (-p.%1$I, p.%2$I, p.player_id)),
         ''nickname'', p.nickname, ''score'', p.score, ''distance'', p.distance,
         ''retrieves'', p.retrieves, ''recorded_at'', p.%2$I)
       from retriever_camp.players p where p.player_id = $1 and p.score_at is not null',
      p_metric, stamp_column) into own_row using caller_id;
  end if;
  return jsonb_build_object('status', 'ok', 'rows', page_rows - page_size, 'mine', own_row,
    'has_more', jsonb_array_length(page_rows) > page_size);
end
$$;

revoke all on function public.rr_camp_nickname(text) from public, anon, authenticated;
revoke all on function public.rr_camp_submit(uuid, integer, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.rr_camp_board(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rr_camp_nickname(text) to authenticated;
grant execute on function public.rr_camp_submit(uuid, integer, integer, integer, integer) to authenticated;
grant execute on function public.rr_camp_board(text, integer, integer) to anon, authenticated;

-- Source: 202611220002_camp_rivals.sql
-- SHA-256 before removing transaction wrappers: b4db47980c7ff06fda76a62a8aab89deba6b006699585e7492789cbca3c67c9b
-- Uses the same ordering and indexed metrics as rr_camp_board. The optional
-- comparison is a public nickname and record timestamp from a previous card.
create function public.rr_camp_rival(p_metric text, p_compare_name text default null,
  p_compare_at timestamptz default null)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  caller_id uuid := retriever_camp.caller();
  stamp_column text;
  mine jsonb;
  rival jsonb;
  ahead bigint;
  my_value integer;
  my_stamp timestamptz;
  passed boolean;
begin
  if caller_id is null then return jsonb_build_object('status', 'auth_required'); end if;
  if p_metric is null or p_metric not in ('score', 'distance', 'retrieves') then
    return jsonb_build_object('status', 'invalid_metric');
  end if;
  stamp_column := p_metric || '_at';
  execute format('select jsonb_build_object(''nickname'', nickname, ''score'', score,
      ''distance'', distance, ''retrieves'', retrieves, ''recorded_at'', %2$I), %1$I, %2$I
    from retriever_camp.players where player_id = $1 and score_at is not null',
    p_metric, stamp_column) into mine, my_value, my_stamp using caller_id;
  if mine is null then return jsonb_build_object('status', 'ok', 'mine', null, 'rival', null, 'passed', null); end if;

  execute format(
    'select (select count(*) from retriever_camp.players where score_at is not null and %1$I > $1)
          + (select count(*) from retriever_camp.players where score_at is not null and %1$I = $1
            and (%2$I, player_id) < ($2, $3))', p_metric, stamp_column)
    into ahead using my_value, my_stamp, caller_id;
  if ahead > 0 then
    -- Check tied scores first. Only if there are none, seek the smallest
    -- higher score and use its last timestamp and stable identity.
    execute format(
      'select jsonb_build_object(''nickname'', nickname, ''score'', score,
        ''distance'', distance, ''retrieves'', retrieves, ''recorded_at'', %2$I)
       from retriever_camp.players where score_at is not null and %1$I = $1
         and (%2$I, player_id) < ($2, $3)
       order by %2$I desc, player_id desc limit 1', p_metric, stamp_column)
      into rival using my_value, my_stamp, caller_id;
    if rival is null then
      execute format(
        'select jsonb_build_object(''nickname'', nickname, ''score'', score,
          ''distance'', distance, ''retrieves'', retrieves, ''recorded_at'', %2$I)
         from retriever_camp.players where score_at is not null and %1$I > $1
         order by %1$I asc, %2$I desc, player_id desc limit 1', p_metric, stamp_column)
        into rival using my_value;
    end if;
    rival := rival || jsonb_build_object('rank', ahead);
  end if;
  if p_compare_at is not null and p_compare_name is not null and length(p_compare_name) between 3 and 20 then
    execute format(
      'select ($1 > %1$I or ($1 = %1$I and ($2, $3) < (%2$I, player_id)))
       from retriever_camp.players where score_at is not null and lower(nickname) = lower($4)
         and %2$I = $5 and player_id <> $3', p_metric, stamp_column)
      into passed using my_value, my_stamp, caller_id, p_compare_name, p_compare_at;
  end if;
  return jsonb_build_object('status', 'ok', 'mine', mine || jsonb_build_object('rank', ahead + 1),
    'rival', rival, 'passed', passed);
end
$$;

revoke all on function public.rr_camp_rival(text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.rr_camp_rival(text, text, timestamptz) to authenticated;

-- Source: 202611230001_season_one.sql
-- SHA-256 before removing transaction wrappers: e8ad2b823f57a3611ede589d0a2e9833f315bec4d8f01ce5df6267b1814fcaa7
-- Installation alone leaves both the deployed game and rankings in Preseason.
create table retriever_camp.season_control (
  singleton boolean primary key default true check (singleton),
  active text not null default 'preseason' check (active in ('preseason', 'season-one')),
  generation bigint not null default 0 check (generation >= 0)
);
insert into retriever_camp.season_control default values;

create function retriever_camp.advance_season_generation() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.active is distinct from old.active then new.generation := old.generation + 1; end if;
  return new;
end
$$;
create trigger rr_camp_new_generation before update of active on retriever_camp.season_control
  for each row execute function retriever_camp.advance_season_generation();
revoke all on function retriever_camp.advance_season_generation() from public, anon, authenticated;

create table retriever_camp.season_one_records (
  player_id uuid primary key references retriever_camp.players(player_id) on delete cascade,
  score integer not null,
  distance integer not null,
  retrieves integer not null,
  score_at timestamptz not null,
  distance_at timestamptz not null,
  retrieves_at timestamptz not null
);
create index rr_season_one_score_idx on retriever_camp.season_one_records (score desc, score_at, player_id);
create index rr_season_one_distance_idx on retriever_camp.season_one_records (distance desc, distance_at, player_id);
create index rr_season_one_retrieves_idx on retriever_camp.season_one_records (retrieves desc, retrieves_at, player_id);

create view retriever_camp.season_one_rankings as
  select r.*, p.nickname from retriever_camp.season_one_records r
  join retriever_camp.players p using (player_id);

create table retriever_camp.season_one_tickets (
  run_id uuid primary key default gen_random_uuid(),
  player_id uuid not null references retriever_camp.players(player_id) on delete cascade,
  generation bigint not null,
  issued_at timestamptz not null,
  submitted_at timestamptz
);
create index rr_season_one_ticket_player_idx on retriever_camp.season_one_tickets (player_id, issued_at desc);
create index rr_season_one_submitted_idx on retriever_camp.season_one_tickets (player_id, submitted_at desc)
  where submitted_at is not null;

alter table retriever_camp.season_control enable row level security;
alter table retriever_camp.season_one_records enable row level security;
alter table retriever_camp.season_one_tickets enable row level security;
revoke all on all tables in schema retriever_camp from public, anon, authenticated;

-- Preserve the deployed code and records as a rollback path and Preseason archive.
alter function public.rr_camp_submit(uuid, integer, integer, integer, integer) set schema retriever_camp;
alter function public.rr_camp_board(text, integer, integer) set schema retriever_camp;
alter function public.rr_camp_rival(text, text, timestamptz) set schema retriever_camp;
revoke all on function retriever_camp.rr_camp_submit(uuid, integer, integer, integer, integer),
  retriever_camp.rr_camp_board(text, integer, integer), retriever_camp.rr_camp_rival(text, text, timestamptz)
  from public, anon, authenticated;

create function public.rr_camp_season() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('status', 'ok', 'season', active, 'generation', generation)
  from retriever_camp.season_control where singleton
$$;

create function public.rr_camp_start_run() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  caller_id uuid := retriever_camp.caller();
  state retriever_camp.season_control%rowtype;
  ticket_id uuid;
  stamp timestamptz := statement_timestamp();
begin
  if caller_id is null then return jsonb_build_object('status', 'auth_required'); end if;
  select * into strict state from retriever_camp.season_control where singleton for share;
  if state.active = 'preseason' then return jsonb_build_object('status', 'ok', 'season', state.active, 'generation', state.generation); end if;

  perform 1 from retriever_camp.players where player_id = caller_id for update;
  if not found then return jsonb_build_object('status', 'profile_required', 'season', state.active, 'generation', state.generation); end if;
  if (select count(*) from retriever_camp.season_one_tickets
      where player_id = caller_id and issued_at > stamp - interval '1 minute') >= 16
      or (select count(*) from retriever_camp.season_one_tickets
      where player_id = caller_id and issued_at > stamp - interval '24 hours') >= 480 then
    return jsonb_build_object('status', 'rate_limited', 'season', state.active, 'generation', state.generation);
  end if;
  insert into retriever_camp.season_one_tickets (player_id, generation, issued_at)
  values (caller_id, state.generation, stamp) returning run_id into ticket_id;
  return jsonb_build_object('status', 'ok', 'season', state.active, 'generation', state.generation, 'run_id', ticket_id);
end
$$;

create function public.rr_camp_submit(
  p_run_id uuid, p_score integer, p_distance integer, p_retrieves integer, p_duration_ms integer
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  caller_id uuid := retriever_camp.caller();
  state retriever_camp.season_control%rowtype;
  chosen retriever_camp.season_one_tickets%rowtype;
  records retriever_camp.season_one_records%rowtype;
  stamp timestamptz := statement_timestamp();
  length_seconds numeric := p_duration_ms / 1000.0;
begin
  if caller_id is null then return jsonb_build_object('status', 'auth_required'); end if;
  -- Serializes writes with the owner-operated switch, including queued 5.0 clients.
  select * into strict state from retriever_camp.season_control where singleton for share;
  if state.active = 'preseason' then
    if exists (select from retriever_camp.season_one_tickets where run_id = p_run_id) then
      return jsonb_build_object('status', 'season_changed', 'season', state.active, 'generation', state.generation);
    end if;
    return retriever_camp.rr_camp_submit(p_run_id, p_score, p_distance, p_retrieves, p_duration_ms)
      || jsonb_build_object('season', state.active, 'generation', state.generation);
  end if;
  if p_run_id is null or p_run_id::text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
      or p_score is null or p_distance is null or p_retrieves is null or p_duration_ms is null
      or p_duration_ms not between 2000 and 14400000
      or p_distance < 11 * length_seconds - 2
      or p_distance > least(29 * length_seconds, 11 * length_seconds + .14 * length_seconds ^ 2) + 2
      or p_retrieves < 0 or p_retrieves > floor(length_seconds / .85) + 1
      or p_score < p_distance + p_retrieves::bigint * 75
      or p_score > p_distance + 450 * ceil(length_seconds) + 350
      or (p_score::bigint - p_distance) % 5 <> 0 then
    return jsonb_build_object('status', 'invalid_run');
  end if;


  perform 1 from retriever_camp.players where player_id = caller_id for update;
  if not found then return jsonb_build_object('status', 'profile_required', 'season', state.active, 'generation', state.generation); end if;

  if exists(select from retriever_camp.receipts where run_id = p_run_id) then
    return jsonb_build_object('status', 'season_changed', 'season', state.active, 'generation', state.generation);
  end if;
  select * into chosen from retriever_camp.season_one_tickets where run_id = p_run_id and player_id = caller_id;
  if not found then return jsonb_build_object('status', 'season_changed', 'season', state.active, 'generation', state.generation); end if;
  if chosen.submitted_at is not null then
    select * into strict records from retriever_camp.season_one_records where player_id = caller_id;
    return jsonb_build_object('status', 'duplicate', 'season', state.active, 'generation', state.generation, 'score', records.score,
      'distance', records.distance, 'retrieves', records.retrieves);
  end if;
  if chosen.generation <> state.generation or chosen.issued_at < stamp - interval '72 hours' then
    return jsonb_build_object('status', 'season_changed', 'season', state.active, 'generation', state.generation);
  end if;
  -- The ticket is acquired as play begins. Allow the transport's latency, but
  -- do not accept a long run from a ticket just issued.
  if stamp + interval '7 seconds' < chosen.issued_at + p_duration_ms * interval '1 millisecond' then
    return jsonb_build_object('status', 'invalid_run', 'season', state.active, 'generation', state.generation);
  end if;
  if (select count(*) from retriever_camp.season_one_tickets where player_id = caller_id
       and submitted_at > stamp - interval '1 minute') >= 12 then
    return jsonb_build_object('status', 'rate_limited', 'season', state.active, 'generation', state.generation);
  end if;

  update retriever_camp.season_one_tickets set submitted_at = stamp where run_id = p_run_id;
  insert into retriever_camp.season_one_records as stored
    (player_id, score, distance, retrieves, score_at, distance_at, retrieves_at)
    values (caller_id, p_score, p_distance, p_retrieves, stamp, stamp, stamp)
  on conflict (player_id) do update set
    score_at = case when excluded.score > stored.score then stamp else stored.score_at end,
    distance_at = case when excluded.distance > stored.distance then stamp else stored.distance_at end,
    retrieves_at = case when excluded.retrieves > stored.retrieves then stamp else stored.retrieves_at end,
    score = greatest(stored.score, excluded.score),
    distance = greatest(stored.distance, excluded.distance),
    retrieves = greatest(stored.retrieves, excluded.retrieves)
  returning * into records;
  return jsonb_build_object('status', 'ok', 'season', state.active, 'generation', state.generation, 'score', records.score,
    'distance', records.distance, 'retrieves', records.retrieves);
end
$$;

create function retriever_camp.season_one_board(p_metric text, p_offset integer default 0, p_limit integer default 25)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  caller_id uuid := retriever_camp.caller();
  start_at integer := greatest(0, least(100, coalesce(p_offset, 0)));
  page_size integer := least(100 - start_at, greatest(1, least(25, coalesce(p_limit, 25))));
  stamp_column text;
  page_rows jsonb;
  own_row jsonb;
begin
  if p_metric is null or p_metric not in ('score', 'distance', 'retrieves') then
    return jsonb_build_object('status', 'invalid_metric');
  end if;
  stamp_column := p_metric || '_at';
  -- Identifiers come exclusively from the allowlist above. Caller values are bound.
  execute format(
    'select coalesce(jsonb_agg(to_jsonb(rows) order by rows.rank), ''[]''::jsonb)
     from (
       select ($1 + row_number() over (order by %1$I desc, %2$I, player_id)) as rank,
         nickname, score, distance, retrieves, %2$I as recorded_at
       from (
         select player_id, nickname, score, distance, retrieves, %2$I
         from retriever_camp.season_one_rankings where score_at is not null
         order by %1$I desc, %2$I, player_id offset $1 limit $2
       ) page
     ) rows', p_metric, stamp_column) into page_rows using start_at, page_size + (start_at + page_size < 100)::integer;
  if caller_id is not null then
    execute format(
      'select jsonb_build_object(
         ''rank'', 1 + (select count(*) from retriever_camp.season_one_rankings a where a.score_at is not null
           and (-a.%1$I, a.%2$I, a.player_id) < (-p.%1$I, p.%2$I, p.player_id)),
         ''nickname'', p.nickname, ''score'', p.score, ''distance'', p.distance,
         ''retrieves'', p.retrieves, ''recorded_at'', p.%2$I)
       from retriever_camp.season_one_rankings p where p.player_id = $1 and p.score_at is not null',
      p_metric, stamp_column) into own_row using caller_id;
  end if;
  return jsonb_build_object('status', 'ok', 'rows', page_rows - page_size, 'mine', own_row,
    'has_more', jsonb_array_length(page_rows) > page_size);
end
$$;

create function retriever_camp.season_one_rival(p_metric text, p_compare_name text default null,
  p_compare_at timestamptz default null)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  caller_id uuid := retriever_camp.caller();
  stamp_column text;
  mine jsonb;
  rival jsonb;
  ahead bigint;
  my_value integer;
  my_stamp timestamptz;
  passed boolean;
begin
  if caller_id is null then return jsonb_build_object('status', 'auth_required'); end if;
  if p_metric is null or p_metric not in ('score', 'distance', 'retrieves') then
    return jsonb_build_object('status', 'invalid_metric');
  end if;
  stamp_column := p_metric || '_at';
  execute format('select jsonb_build_object(''nickname'', nickname, ''score'', score,
      ''distance'', distance, ''retrieves'', retrieves, ''recorded_at'', %2$I), %1$I, %2$I
    from retriever_camp.season_one_rankings where player_id = $1 and score_at is not null',
    p_metric, stamp_column) into mine, my_value, my_stamp using caller_id;
  if mine is null then return jsonb_build_object('status', 'ok', 'mine', null, 'rival', null, 'passed', null); end if;

  execute format(
    'select (select count(*) from retriever_camp.season_one_rankings where score_at is not null and %1$I > $1)
          + (select count(*) from retriever_camp.season_one_rankings where score_at is not null and %1$I = $1
            and (%2$I, player_id) < ($2, $3))', p_metric, stamp_column)
    into ahead using my_value, my_stamp, caller_id;
  if ahead > 0 then
    -- Check tied scores first. Only if there are none, seek the smallest
    -- higher score and use its last timestamp and stable identity.
    execute format(
      'select jsonb_build_object(''nickname'', nickname, ''score'', score,
        ''distance'', distance, ''retrieves'', retrieves, ''recorded_at'', %2$I)
       from retriever_camp.season_one_rankings where score_at is not null and %1$I = $1
         and (%2$I, player_id) < ($2, $3)
       order by %2$I desc, player_id desc limit 1', p_metric, stamp_column)
      into rival using my_value, my_stamp, caller_id;
    if rival is null then
      execute format(
        'select jsonb_build_object(''nickname'', nickname, ''score'', score,
          ''distance'', distance, ''retrieves'', retrieves, ''recorded_at'', %2$I)
         from retriever_camp.season_one_rankings where score_at is not null and %1$I > $1
         order by %1$I asc, %2$I desc, player_id desc limit 1', p_metric, stamp_column)
        into rival using my_value;
    end if;
    rival := rival || jsonb_build_object('rank', ahead);
  end if;
  if p_compare_at is not null and p_compare_name is not null and length(p_compare_name) between 3 and 20 then
    execute format(
      'select ($1 > %1$I or ($1 = %1$I and ($2, $3) < (%2$I, player_id)))
       from retriever_camp.season_one_rankings where score_at is not null and lower(nickname) = lower($4)
         and %2$I = $5 and player_id <> $3', p_metric, stamp_column)
      into passed using my_value, my_stamp, caller_id, p_compare_name, p_compare_at;
  end if;
  return jsonb_build_object('status', 'ok', 'mine', mine || jsonb_build_object('rank', ahead + 1),
    'rival', rival, 'passed', passed);
end
$$;

create function public.rr_camp_board(p_metric text, p_offset integer default 0, p_limit integer default 25)
returns jsonb language sql stable security definer set search_path = '' as $$
  select case active
    when 'season-one' then retriever_camp.season_one_board(p_metric, p_offset, p_limit)
    else retriever_camp.rr_camp_board(p_metric, p_offset, p_limit)
  end || jsonb_build_object('season', active, 'generation', generation)
  from retriever_camp.season_control where singleton
$$;

create function public.rr_camp_rival(p_metric text, p_compare_name text default null,
  p_compare_at timestamptz default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  select case active
    when 'season-one' then retriever_camp.season_one_rival(p_metric, p_compare_name, p_compare_at)
    else retriever_camp.rr_camp_rival(p_metric, p_compare_name, p_compare_at)
  end || jsonb_build_object('season', active, 'generation', generation)
  from retriever_camp.season_control where singleton
$$;

revoke all on function retriever_camp.season_one_board(text, integer, integer),
  retriever_camp.season_one_rival(text, text, timestamptz) from public, anon, authenticated;
revoke all on function public.rr_camp_season(), public.rr_camp_start_run(),
  public.rr_camp_submit(uuid, integer, integer, integer, integer), public.rr_camp_board(text, integer, integer),
  public.rr_camp_rival(text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.rr_camp_season(), public.rr_camp_board(text, integer, integer) to anon, authenticated;
grant execute on function public.rr_camp_start_run(), public.rr_camp_submit(uuid, integer, integer, integer, integer),
  public.rr_camp_rival(text, text, timestamptz) to authenticated;
notify pgrst, 'reload schema';

-- Source: 202611250001_verified_camp.sql
-- SHA-256 before removing transaction wrappers: 398ec9ccbdd50575a506c5158b17cf4cb196017abe35bb6e16514277c2449fed
-- A separate namespace. Installing this migration never opens ranked play.
create table retriever_camp.ranked_control (
  season text primary key check (season = 'great-migration-1'),
  course text not null check (course = 'migration-30-phase-05'),
  active boolean not null default false
);
insert into retriever_camp.ranked_control (season, course)
values ('great-migration-1', 'migration-30-phase-05');

create table retriever_camp.ranked_tickets (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references retriever_camp.players on delete cascade,
  season text not null references retriever_camp.ranked_control,
  seed bigint not null check (seed between 0 and 4294967295),
  issued_at timestamptz not null default clock_timestamp(),
  lease_until timestamptz,
  lease uuid,
  checked_at timestamptz,
  accepted boolean,
  new_best text[],
  new_honors text[]
);
create index ranked_ticket_owner_time on retriever_camp.ranked_tickets (player_id, issued_at desc);
create index ranked_ticket_retention on retriever_camp.ranked_tickets (issued_at);

create table retriever_camp.ranked_bests (
  season text references retriever_camp.ranked_control,
  metric text check (metric in ('score','duration','distance','retrieves','combo')),
  player_id uuid references retriever_camp.players on delete cascade,
  value integer not null check (value > 0),
  recorded_at timestamptz not null,
  primary key (season, metric, player_id)
);
create index ranked_best_order on retriever_camp.ranked_bests
  (season, metric, value desc, recorded_at, player_id);

create table retriever_camp.verified_honors (
  player_id uuid references retriever_camp.players on delete cascade,
  id text,
  earned_at timestamptz not null default statement_timestamp(),
  primary key (player_id, id)
);

alter table retriever_camp.ranked_control enable row level security;
alter table retriever_camp.ranked_tickets enable row level security;
alter table retriever_camp.ranked_bests enable row level security;
alter table retriever_camp.verified_honors enable row level security;
revoke all on retriever_camp.ranked_control, retriever_camp.ranked_tickets, retriever_camp.ranked_bests,
  retriever_camp.verified_honors from public, anon, authenticated;

create function public.rr_ranked_ticket(p_course text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  owner_id uuid := retriever_camp.caller();
  ticket retriever_camp.ranked_tickets;
  settings retriever_camp.ranked_control;
  stamp timestamptz := clock_timestamp();
begin
  if owner_id is null then return jsonb_build_object('status','auth_required'); end if;
  select * into settings from retriever_camp.ranked_control where season = 'great-migration-1';
  if not settings.active then return jsonb_build_object('status','closed'); end if;
  if p_course is distinct from settings.course then return jsonb_build_object('status','wrong_course'); end if;
  perform 1 from retriever_camp.players where player_id = owner_id for update;
  if not found then return jsonb_build_object('status','profile_required'); end if;
  if (select count(*) from retriever_camp.ranked_tickets
      where player_id = owner_id and issued_at > stamp - interval '1 minute') >= 4
     or (select count(*) from retriever_camp.ranked_tickets
      where player_id = owner_id and issued_at > stamp - interval '1 day') >= 60 then
    return jsonb_build_object('status','rate_limited');
  end if;
  -- No auth or member identifier is derived from the seed.
  insert into retriever_camp.ranked_tickets(player_id,season,seed,issued_at)
  values (owner_id, settings.season, ('x' || left(replace(gen_random_uuid()::text,'-',''),8))::bit(32)::bigint, stamp)
  returning * into ticket;
  return jsonb_build_object('status','ok','id',ticket.id,'seed',ticket.seed,'season',ticket.season,
    'course',settings.course,'expires',stamp + interval '48 hours');
end $$;

-- Service-only calls. The Edge verifier supplies the identity from Auth, never
-- from the request body, and derives the metrics by replay.
create function public.rr_ranked_claim(p_player uuid, p_ticket uuid, p_ticks integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  ticket retriever_camp.ranked_tickets;
  stamp timestamptz := clock_timestamp();
begin
  if p_ticks is null or p_ticks not between 240 and 108000 then return jsonb_build_object('status','invalid_run'); end if;
  select * into ticket from retriever_camp.ranked_tickets where id = p_ticket and player_id = p_player for update;
  if not found then return jsonb_build_object('status','invalid_ticket'); end if;
  if ticket.checked_at is not null then
    return jsonb_build_object('status',case when ticket.accepted then 'duplicate' else 'invalid_run' end,
      'improved',ticket.new_best,'honors',ticket.new_honors);
  end if;
  if ticket.issued_at < stamp - interval '48 hours' then return jsonb_build_object('status','expired'); end if;
  if not exists (select 1 from retriever_camp.ranked_control where season = ticket.season and active)
    then return jsonb_build_object('status','closed'); end if;
  if stamp - ticket.issued_at + interval '2 seconds' < p_ticks * interval '1 second' / 120
    then return jsonb_build_object('status','invalid_run'); end if;
  if ticket.lease_until > stamp then return jsonb_build_object('status','pending'); end if;
  update retriever_camp.ranked_tickets set lease = gen_random_uuid(), lease_until = stamp + interval '30 seconds'
  where id = p_ticket returning * into ticket;
  return jsonb_build_object('status','ok','seed',ticket.seed,'lease',ticket.lease);
end $$;

create function public.rr_ranked_commit(p_player uuid, p_ticket uuid, p_lease uuid, p_metrics jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  ticket retriever_camp.ranked_tickets;
  m text;
  previous integer;
  amount integer;
  stamp timestamptz := clock_timestamp();
  targets integer[];
  improved text[] := array[]::text[];
  eligible text[] := array['camp-first-hunt'];
  awarded text[];
  index integer;
begin
  -- Serialize personal best and award processing across tickets for one hunter.
  perform 1 from retriever_camp.players where player_id = p_player for update;
  if not found then return jsonb_build_object('status','invalid_ticket'); end if;
  select * into ticket from retriever_camp.ranked_tickets where id = p_ticket and player_id = p_player for update;
  if not found then return jsonb_build_object('status','invalid_ticket'); end if;
  if ticket.checked_at is not null then
    return jsonb_build_object('status',case when ticket.accepted then 'duplicate' else 'invalid_run' end,
      'improved',ticket.new_best,'honors',ticket.new_honors);
  end if;
  if ticket.lease is null or ticket.lease is distinct from p_lease or ticket.lease_until < stamp then
    return jsonb_build_object('status','pending');
  end if;
  if not exists (select 1 from retriever_camp.ranked_control where season = ticket.season and active for share)
    then return jsonb_build_object('status','closed'); end if;
  update retriever_camp.ranked_tickets set checked_at = stamp, accepted = p_metrics is not null, lease = null, lease_until = null
    where id = ticket.id;
  if p_metrics is null then return jsonb_build_object('status','invalid_run'); end if;
  -- A malformed verifier payload aborts the transaction, including the receipt.
  foreach m in array array['score','distance','duration','retrieves','combo'] loop
    if jsonb_typeof(p_metrics->m) is distinct from 'number' or p_metrics->>m !~ '^[0-9]{1,7}$' then
      raise exception 'Invalid verifier metrics';
    end if;
    amount := (p_metrics->>m)::integer;
    if amount > 0 then
      select value into previous from retriever_camp.ranked_bests
      where season = ticket.season and metric = m and player_id = p_player;
      if previous is null or amount > previous then
        insert into retriever_camp.ranked_bests values (ticket.season, m, p_player, amount, stamp)
        on conflict (season, metric, player_id) do update set value = excluded.value, recorded_at = excluded.recorded_at;
        improved := array_append(improved,m);
      end if;
    end if;
    targets := case m when 'score' then array[2500,10000,25000,50000]
      when 'distance' then array[500,2000,5000,10000]
      when 'retrieves' then array[1,5,10,25] end;
    if targets is not null then
      for index in 1..4 loop
        if amount >= targets[index] then eligible := array_append(eligible,'camp-'||m||'-'||index); end if;
      end loop;
    end if;
  end loop;
  if (select count(*) from retriever_camp.ranked_bests where season = ticket.season and player_id = p_player
    and metric in ('score','distance','retrieves')) = 3 then
    eligible := array_append(eligible,'camp-all-boards');
  end if;
  with awards as (
    insert into retriever_camp.verified_honors (player_id,id)
    select p_player, item from unnest(eligible) item on conflict do nothing returning id
  ) select coalesce(array_agg(id order by id),array[]::text[]) into awarded from awards;
  update retriever_camp.ranked_tickets set new_best = improved, new_honors = awarded where id = ticket.id;
  return jsonb_build_object('status','ok','improved',improved,'honors',awarded);
end $$;

create function public.rr_ranked_prune() returns integer
language sql security definer set search_path = '' as $$
  with stale as (select id from retriever_camp.ranked_tickets
    where issued_at < statement_timestamp() - interval '7 days' order by issued_at limit 5000),
  removed as (delete from retriever_camp.ranked_tickets t using stale where t.id = stale.id returning 1)
  select count(*)::integer from removed
$$;

revoke all on function public.rr_ranked_ticket(text), public.rr_ranked_claim(uuid,uuid,integer),
  public.rr_ranked_commit(uuid,uuid,uuid,jsonb), public.rr_ranked_prune() from public, anon, authenticated;
grant execute on function public.rr_ranked_ticket(text) to authenticated;
grant execute on function public.rr_ranked_claim(uuid,uuid,integer), public.rr_ranked_commit(uuid,uuid,uuid,jsonb),
  public.rr_ranked_prune() to service_role;

-- Source: 202611250002_camp_social.sql
-- SHA-256 before removing transaction wrappers: 7782437bfa025e9e0a9d83c072be86d12c796bea7205611f173229ebee5dea44
create table retriever_camp.friend_codes (
  player_id uuid primary key references retriever_camp.players on delete cascade,
  code uuid unique not null default gen_random_uuid()
);
create table retriever_camp.friends (
  first_id uuid references retriever_camp.players on delete cascade,
  second_id uuid references retriever_camp.players on delete cascade,
  requested_by uuid not null,
  request_key uuid unique not null default gen_random_uuid(),
  accepted boolean not null default false,
  primary key (first_id, second_id),
  check (first_id < second_id and requested_by in (first_id,second_id))
);
create index camp_friends_second on retriever_camp.friends(second_id);
create table retriever_camp.private_camps (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references retriever_camp.players on delete cascade,
  name text not null check(char_length(name) between 3 and 20),
  invite uuid unique not null default gen_random_uuid()
);
create table retriever_camp.private_members (
  camp_id uuid references retriever_camp.private_camps on delete cascade,
  player_id uuid references retriever_camp.players on delete cascade,
  member_key uuid unique not null default gen_random_uuid(),
  primary key (camp_id,player_id)
);
create index camp_private_member_owner on retriever_camp.private_members(player_id,camp_id);
create table retriever_camp.social_budget (
  player_id uuid references retriever_camp.players on delete cascade,
  kind text,
  bucket bigint not null,
  uses integer not null,
  primary key (player_id,kind)
);
alter table retriever_camp.friend_codes enable row level security;
alter table retriever_camp.friends enable row level security;
alter table retriever_camp.private_camps enable row level security;
alter table retriever_camp.private_members enable row level security;
alter table retriever_camp.social_budget enable row level security;
revoke all on retriever_camp.friend_codes,retriever_camp.friends,retriever_camp.private_camps,
  retriever_camp.private_members,retriever_camp.social_budget from public, anon, authenticated;

create function retriever_camp.social_allow(p_owner uuid,p_kind text,p_limit integer,p_window integer) returns boolean
language sql volatile set search_path = '' as $$
  with pulse as (
    insert into retriever_camp.social_budget as existing values
      (p_owner,p_kind,floor(extract(epoch from statement_timestamp()) / p_window)::bigint,1)
    on conflict (player_id,kind) do update set bucket = excluded.bucket,
      uses = case when existing.bucket = excluded.bucket then existing.uses + 1 else 1 end
    where existing.bucket <> excluded.bucket or existing.uses < p_limit returning 1
  ) select exists(select 1 from pulse)
$$;
revoke all on function retriever_camp.social_allow(uuid,text,integer,integer) from public, anon, authenticated;

create function public.rr_camp_social(p_action text,p_camp uuid default null,p_value text default null,p_target uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  mine uuid := retriever_camp.caller();
  other uuid;
  group_row retriever_camp.private_camps;
  code uuid;
  rows jsonb;
  clean text;
begin
  if mine is null then return jsonb_build_object('status','auth_required'); end if;
  if not exists (select 1 from retriever_camp.players where player_id = mine)
    then return jsonb_build_object('status','profile_required'); end if;

  case p_action
  when 'profile' then
    select coalesce(jsonb_object_agg(b.metric,b.value),'{}'::jsonb) into rows
    from retriever_camp.ranked_bests b where b.player_id = mine and b.season = 'great-migration-1';
    return jsonb_build_object('status','ok','nickname',(select nickname from retriever_camp.players where player_id=mine),
      'records',rows, 'honors', (select coalesce(jsonb_agg(id order by id),'[]'::jsonb)
        from retriever_camp.verified_honors where player_id=mine));
  when 'friends' then
    insert into retriever_camp.friend_codes (player_id) values (mine) on conflict do nothing;
    select f.code into code from retriever_camp.friend_codes f where f.player_id=mine;
    select coalesce(jsonb_agg(jsonb_build_object('key',f.request_key,'nickname',p.nickname,'state',
      case when f.accepted then 'friend' when f.requested_by = mine then 'outgoing' else 'incoming' end)
      order by f.accepted desc,p.nickname),'[]'::jsonb) into rows
    from retriever_camp.friends f join retriever_camp.players p
      on p.player_id = case when f.first_id = mine then f.second_id else f.first_id end
    where mine in (f.first_id,f.second_id);
    return jsonb_build_object('status','ok','code',code,'rows',rows);
  when 'friend_request' then
    if not retriever_camp.social_allow(mine,'friend_attempt',12,3600) then return jsonb_build_object('status','rate_limited'); end if;
    if p_value is null or p_value !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      then return jsonb_build_object('status','invalid_code'); end if;
    select player_id into other from retriever_camp.friend_codes where friend_codes.code = p_value::uuid;
    if other is null or other = mine then return jsonb_build_object('status','invalid_code'); end if;
    -- Serialize reciprocal requests and protect both players' inbox limits.
    perform player_id from retriever_camp.players where player_id in (mine,other) order by player_id for update;
    if exists(select 1 from retriever_camp.friends where first_id = least(mine,other) and second_id = greatest(mine,other))
      then return jsonb_build_object('status','already_exists'); end if;
    if (select count(*) from retriever_camp.friends where mine in (first_id,second_id)) >= 50 or
       (select count(*) from retriever_camp.friends where other in (first_id,second_id)) >= 50
      then return jsonb_build_object('status','limit'); end if;
    insert into retriever_camp.friends (first_id,second_id,requested_by)
    values (least(mine,other),greatest(mine,other),mine);
  when 'friend_accept' then
    update retriever_camp.friends set accepted=true where request_key=p_target and mine in (first_id,second_id)
      and requested_by <> mine;
    if not found then return jsonb_build_object('status','not_found'); end if;
  when 'friend_remove' then
    delete from retriever_camp.friends where request_key=p_target and mine in (first_id,second_id);
    if not found then return jsonb_build_object('status','not_found'); end if;
  when 'camps' then
    select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'owner',c.owner_id=mine) order by c.name,c.id),'[]'::jsonb)
    into rows from retriever_camp.private_members m join retriever_camp.private_camps c on c.id=m.camp_id
    where m.player_id=mine;
    return jsonb_build_object('status','ok','rows',rows);
  when 'camp_create' then
    if not retriever_camp.social_allow(mine,'create',3,86400) then return jsonb_build_object('status','rate_limited'); end if;
    clean := regexp_replace(trim(left(p_value,81)),'[[:space:]]+',' ','g');
    if clean is null or clean !~ '^[A-Za-z0-9][A-Za-z0-9 _-]{1,18}[A-Za-z0-9]$' or
      regexp_replace(translate(lower(clean),'013457','oieast'),'[^a-z]','','g') ~ '(fuck|shit|bitch|cunt|nigger|faggot|whore|nazi|killyourself)'
      then return jsonb_build_object('status','invalid_name'); end if;
    perform player_id from retriever_camp.players where player_id=mine for update;
    if (select count(*) from retriever_camp.private_members where player_id=mine) >= 5
      then return jsonb_build_object('status','limit'); end if;
    insert into retriever_camp.private_camps (name,owner_id) values (clean,mine) returning * into group_row;
    insert into retriever_camp.private_members (camp_id,player_id) values (group_row.id,mine);
    return jsonb_build_object('status','ok','id',group_row.id);
  when 'camp_join' then
    if not retriever_camp.social_allow(mine,'invite_attempt',20,3600) then return jsonb_build_object('status','rate_limited'); end if;
    if p_value is null or p_value !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      then return jsonb_build_object('status','invalid_code'); end if;
    perform player_id from retriever_camp.players where player_id=mine for update;
    select * into group_row from retriever_camp.private_camps where invite=p_value::uuid for update;
    if not found then return jsonb_build_object('status','invalid_code'); end if;
    if exists(select 1 from retriever_camp.private_members where camp_id=group_row.id and player_id=mine)
      then return jsonb_build_object('status','ok','id',group_row.id); end if;
    if (select count(*) from retriever_camp.private_members where player_id=mine) >= 5 or
       (select count(*) from retriever_camp.private_members where camp_id=group_row.id) >= 32
      then return jsonb_build_object('status','limit'); end if;
    insert into retriever_camp.private_members (camp_id,player_id) values (group_row.id,mine);
    insert into retriever_camp.verified_honors (player_id,id) values (mine,'camp-private-camp') on conflict do nothing;
    return jsonb_build_object('status','ok','id',group_row.id);
  when 'camp_detail' then
    select c.* into group_row from retriever_camp.private_members m
      join retriever_camp.private_camps c on c.id=m.camp_id where m.player_id=mine and c.id=p_camp;
    if not found then return jsonb_build_object('status','not_found'); end if;
    select coalesce(jsonb_agg(jsonb_build_object('key',m.member_key,'nickname',p.nickname,
      'owner',m.player_id=group_row.owner_id,'self',m.player_id=mine) order by p.nickname),'[]'::jsonb) into rows
    from retriever_camp.private_members m join retriever_camp.players p on p.player_id=m.player_id where m.camp_id=p_camp;
    return jsonb_build_object('status','ok','name',group_row.name,'owner',mine=group_row.owner_id,
      'invite',case when mine=group_row.owner_id then group_row.invite end,'rows',rows);
  else
    if p_action not in ('camp_rotate','camp_leave','camp_remove','camp_transfer','camp_delete') or p_action is null
      then return jsonb_build_object('status','invalid_action'); end if;
    select c.* into group_row from retriever_camp.private_members m
      join retriever_camp.private_camps c on c.id=m.camp_id where m.player_id=mine and c.id=p_camp for update of c;
    if not found then return jsonb_build_object('status','not_found'); end if;
    if p_action='camp_leave' then
      if mine=group_row.owner_id then return jsonb_build_object('status','owner_must_transfer'); end if;
      delete from retriever_camp.private_members where camp_id=p_camp and player_id=mine;
    elsif mine <> group_row.owner_id then return jsonb_build_object('status','not_found');
    elsif p_action='camp_rotate' then
      if not retriever_camp.social_allow(mine,'rotate',12,3600) then return jsonb_build_object('status','rate_limited'); end if;
      update retriever_camp.private_camps set invite=gen_random_uuid() where id=p_camp returning invite into code;
      return jsonb_build_object('status','ok','invite',code);
    elsif p_action='camp_delete' then
      delete from retriever_camp.private_camps where id=p_camp;
    else
      select player_id into other from retriever_camp.private_members where camp_id=p_camp and member_key=p_target;
      if other is null or other=mine then return jsonb_build_object('status','not_found'); end if;
      if p_action='camp_transfer' then update retriever_camp.private_camps set owner_id=other where id=p_camp;
      else delete from retriever_camp.private_members where camp_id=p_camp and player_id=other; end if;
    end if;
  end case;
  return jsonb_build_object('status','ok');
end $$;

create function public.rr_camp_erase(p_confirm text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare mine uuid := retriever_camp.caller();
begin
  if mine is null then return jsonb_build_object('status','auth_required'); end if;
  if p_confirm is distinct from 'DELETE MY CAMP PROFILE' then return jsonb_build_object('status','confirmation_required'); end if;
  delete from retriever_camp.players where player_id=mine;
  return jsonb_build_object('status','ok');
end $$;

revoke all on function public.rr_camp_social(text,uuid,text,uuid),public.rr_camp_erase(text) from public, anon, authenticated;
grant execute on function public.rr_camp_social(text,uuid,text,uuid),public.rr_camp_erase(text) to authenticated;

-- Source: 202611250003_ranked_board.sql
-- SHA-256 before removing transaction wrappers: 198aa9d7fb3605d150bc842735e006dcc9467eaa75a4a667d99a5ebac0456d3d
create function public.rr_ranked_board(p_metric text,p_offset integer default 0,p_scope text default 'worldwide',p_camp uuid default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  mine_id uuid := retriever_camp.caller();
  settings retriever_camp.ranked_control;
  my_best retriever_camp.ranked_bests;
  mine jsonb;
  rivals jsonb := '[]'::jsonb;
  result jsonb;
  ordinal integer;
  skip integer := least(75,greatest(0,coalesce(p_offset,0)));
begin
  if p_metric is null or p_metric not in ('score','distance','duration','retrieves','combo') then
    return jsonb_build_object('status','invalid_metric');
  end if;
  if p_scope is null or p_scope not in ('worldwide','friends','camp') then return jsonb_build_object('status','not_found'); end if;
  if p_scope <> 'worldwide' and mine_id is null then return jsonb_build_object('status','auth_required'); end if;
  if p_scope='camp' and not exists(select 1 from retriever_camp.private_members where player_id=mine_id and camp_id=p_camp)
    then return jsonb_build_object('status','not_found'); end if;
  select * into settings from retriever_camp.ranked_control where season='great-migration-1';
  if p_scope='worldwide' then
    select * into my_best from retriever_camp.ranked_bests
      where season=settings.season and metric=p_metric and player_id=mine_id;
    if found then
      select 1+count(*) into ordinal from retriever_camp.ranked_bests b
      where b.season=settings.season and b.metric=p_metric and
        (-b.value,b.recorded_at,b.player_id)<(-my_best.value,my_best.recorded_at,my_best.player_id);
      select jsonb_build_object('rank',ordinal,'nickname',nickname,'value',my_best.value,'recorded_at',my_best.recorded_at)
      into mine from retriever_camp.players where player_id=mine_id;
      with ahead as (
        select b.* from retriever_camp.ranked_bests b where b.season=settings.season and b.metric=p_metric and
          (-b.value,b.recorded_at,b.player_id)<(-my_best.value,my_best.recorded_at,my_best.player_id)
        order by b.value asc,b.recorded_at desc,b.player_id desc limit 1
      ), behind as (
        select b.* from retriever_camp.ranked_bests b where b.season=settings.season and b.metric=p_metric and
          (-b.value,b.recorded_at,b.player_id)>(-my_best.value,my_best.recorded_at,my_best.player_id)
        order by b.value desc,b.recorded_at,b.player_id limit 1
      ), nearby as (
        select ahead.*,ordinal-1 as rank from ahead union all select behind.*,ordinal+1 from behind
      )
      select coalesce(jsonb_agg(jsonb_build_object('rank',n.rank,'nickname',p.nickname,'value',n.value,
        'recorded_at',n.recorded_at) order by n.rank),'[]'::jsonb) into rivals
      from nearby n join retriever_camp.players p on p.player_id=n.player_id;
    end if;
  end if;
  with scoped as (
    select mine_id as player_id where p_scope='friends'
    union select case when f.first_id=mine_id then f.second_id else f.first_id end
      from retriever_camp.friends f where p_scope='friends' and f.accepted and mine_id in (f.first_id,f.second_id)
    union select m.player_id from retriever_camp.private_members m where p_scope='camp' and m.camp_id=p_camp
  ), page as (
    select b.player_id,b.value,b.recorded_at from retriever_camp.ranked_bests b
    where b.season=settings.season and b.metric=p_metric and
      (p_scope='worldwide' or b.player_id in (select player_id from scoped))
    order by b.value desc,b.recorded_at,b.player_id offset skip limit 26
  ), numbered as (
    select p.nickname, page.value,page.recorded_at,
      skip + row_number() over (order by page.value desc,page.recorded_at,page.player_id) as rank
    from page join retriever_camp.players p on p.player_id=page.player_id
  )
  select jsonb_build_object('status','ok','season',settings.season,'course',settings.course,'open',settings.active,
    'mine',mine,'rivals',rivals,'as_of',statement_timestamp(),
    'rows',coalesce(jsonb_agg(to_jsonb(numbered) order by rank) filter(where rank <= skip+25),'[]'::jsonb),
    'has_more',skip<75 and count(*)>25) into result from numbered;
  return result;
end $$;
create index ranked_best_rank_key on retriever_camp.ranked_bests (season,metric,(-value),recorded_at,player_id);
create function public.rr_ranked_profile(p_nickname text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce((select jsonb_build_object('status','ok','nickname',p.nickname,'records',jsonb_object_agg(b.metric,b.value))
    from retriever_camp.players p join retriever_camp.ranked_bests b on b.player_id = p.player_id
    where lower(p.nickname) = lower(p_nickname) and p.nickname = p_nickname and b.season = 'great-migration-1'
    group by p.player_id),'{"status":"not_found"}'::jsonb)
$$;
revoke all on function public.rr_ranked_board(text,integer,text,uuid) from public, anon, authenticated;
grant execute on function public.rr_ranked_board(text,integer,text,uuid) to anon, authenticated;
revoke all on function public.rr_ranked_profile(text) from public, anon, authenticated;
grant execute on function public.rr_ranked_profile(text) to anon, authenticated;

-- Source: 202611260001_worldwide_rank_summary.sql
-- SHA-256 before removing transaction wrappers: 21d8b459493eaebb164460f556a16c9fd2fd67fdeb050637ff638b7cb0be4289
create or replace function public.rr_ranked_board(p_metric text,p_offset integer default 0,p_scope text default 'worldwide',p_camp uuid default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  mine_id uuid := retriever_camp.caller();
  settings retriever_camp.ranked_control;
  my_best retriever_camp.ranked_bests;
  mine jsonb;
  rivals jsonb := '[]'::jsonb;
  result jsonb;
  ordinal integer;
  population bigint;
  skip integer := least(75,greatest(0,coalesce(p_offset,0)));
begin
  if p_metric is null or p_metric not in ('score','distance','duration','retrieves','combo') then
    return jsonb_build_object('status','invalid_metric');
  end if;
  if p_scope is null or p_scope not in ('worldwide','friends','camp') then return jsonb_build_object('status','not_found'); end if;
  if p_scope <> 'worldwide' and mine_id is null then return jsonb_build_object('status','auth_required'); end if;
  if p_scope='camp' and not exists(select 1 from retriever_camp.private_members where player_id=mine_id and camp_id=p_camp)
    then return jsonb_build_object('status','not_found'); end if;
  select * into settings from retriever_camp.ranked_control where season='great-migration-1';
  if p_scope='worldwide' and skip=0 then
    select count(*) into population from retriever_camp.ranked_bests
      where season=settings.season and metric=p_metric;
    select * into my_best from retriever_camp.ranked_bests
      where season=settings.season and metric=p_metric and player_id=mine_id;
    if found then
      select 1+count(*) into ordinal from retriever_camp.ranked_bests b
      where b.season=settings.season and b.metric=p_metric and
        (-b.value,b.recorded_at,b.player_id)<(-my_best.value,my_best.recorded_at,my_best.player_id);
      select jsonb_build_object('rank',ordinal,'nickname',nickname,'value',my_best.value,'recorded_at',my_best.recorded_at)
      into mine from retriever_camp.players where player_id=mine_id;
      with ahead as (
        select b.* from retriever_camp.ranked_bests b where b.season=settings.season and b.metric=p_metric and
          (-b.value,b.recorded_at,b.player_id)<(-my_best.value,my_best.recorded_at,my_best.player_id)
        order by b.value asc,b.recorded_at desc,b.player_id desc limit 1
      ), behind as (
        select b.* from retriever_camp.ranked_bests b where b.season=settings.season and b.metric=p_metric and
          (-b.value,b.recorded_at,b.player_id)>(-my_best.value,my_best.recorded_at,my_best.player_id)
        order by b.value desc,b.recorded_at,b.player_id limit 1
      ), nearby as (
        select ahead.*,ordinal-1 as rank from ahead union all select behind.*,ordinal+1 from behind
      )
      select coalesce(jsonb_agg(jsonb_build_object('rank',n.rank,'nickname',p.nickname,'value',n.value,
        'recorded_at',n.recorded_at) order by n.rank),'[]'::jsonb) into rivals
      from nearby n join retriever_camp.players p on p.player_id=n.player_id;
    end if;
  end if;
  with scoped as (
    select mine_id as player_id where p_scope='friends'
    union select case when f.first_id=mine_id then f.second_id else f.first_id end
      from retriever_camp.friends f where p_scope='friends' and f.accepted and mine_id in (f.first_id,f.second_id)
    union select m.player_id from retriever_camp.private_members m where p_scope='camp' and m.camp_id=p_camp
  ), page as (
    select b.player_id,b.value,b.recorded_at from retriever_camp.ranked_bests b
    where b.season=settings.season and b.metric=p_metric and
      (p_scope='worldwide' or b.player_id in (select player_id from scoped))
    order by b.value desc,b.recorded_at,b.player_id offset skip limit 26
  ), numbered as (
    select p.nickname, page.value,page.recorded_at,
      skip + row_number() over (order by page.value desc,page.recorded_at,page.player_id) as rank
    from page join retriever_camp.players p on p.player_id=page.player_id
  )
  select jsonb_build_object('status','ok','season',settings.season,'course',settings.course,'open',settings.active,
    'mine',mine,'rivals',rivals,'as_of',statement_timestamp(),'total_ranked',population,
    'percentile',case when population > 1 and ordinal is not null
      then round((population - ordinal) * 100.0 / (population - 1),1) end,
    'rows',coalesce(jsonb_agg(to_jsonb(numbered) order by rank) filter(where rank <= skip+25),'[]'::jsonb),
    'has_more',skip<75 and count(*)>25) into result from numbered;
  return result;
end $$;

-- Source: 202611270001_opening_day_standings.sql
-- SHA-256 before removing transaction wrappers: c1136e0e1c36b00ec3a5ba2fd8cc39c3e66b389163af2c0d349d71f527079666
-- Opening Day requires the already-installed Phase 09 schema.

create or replace function public.rr_worldwide_standings(p_offset integer default 0)
returns jsonb language sql stable security definer set search_path = '' as $$
  with board as materialized (
    select public.rr_ranked_board('score',p_offset,'worldwide',null) as result
  ), standings as (
    select entry_row.value || jsonb_build_object('bests', coalesce(m.bests,'{}'::jsonb)) as entry, entry_row.position
    from board cross join lateral jsonb_array_elements(board.result->'rows') with ordinality as entry_row(value,position)
    join retriever_camp.players p on lower(p.nickname)=lower(entry_row.value->>'nickname')
    cross join lateral (
      select jsonb_object_agg(b.metric,b.value) as bests
      from retriever_camp.ranked_bests b
      where b.player_id=p.player_id and b.season=board.result->>'season'
        and b.metric in ('score','distance','duration','retrieves','combo')
    ) m
  )
  select jsonb_set(board.result,'{rows}',coalesce((
    select jsonb_agg(entry order by position) from standings
  ),'[]'::jsonb)) from board;
$$;

revoke all on function public.rr_worldwide_standings(integer) from public, anon, authenticated;
grant execute on function public.rr_worldwide_standings(integer) to anon, authenticated;
notify pgrst, 'reload schema';

-- Source: 202611280001_command_center.sql
-- SHA-256 before removing transaction wrappers: ba6cd52d448767041733a5d4d8fa928268af52ad88e1561cd8f9f1fd1eefc7b5
create schema rr_support;
revoke all on schema rr_support from public, anon, authenticated;

create table rr_support.control (
  singleton boolean primary key check (singleton),
  accepting boolean not null default false
);
insert into rr_support.control(singleton) values (true);
alter table rr_support.control enable row level security;

create table rr_support.developers (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table rr_support.reports (
  id uuid primary key,
  receipt_hash bytea not null,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('bug','suggestion','note','unfair')),
  subject text not null,
  message text not null,
  topic text not null,
  version text not null,
  build text not null,
  updates boolean not null,
  diagnostics jsonb,
  screenshot bytea,
  state text not null default 'new',
  state_history jsonb not null default '[]'::jsonb,
  severity text not null default 'unclassified',
  classification text not null default 'unreviewed',
  developer_note text not null default '',
  issue text not null default '',
  changed_at timestamptz not null default now()
);
create index reports_recent on rr_support.reports(created_at desc, id);
create table rr_support.submissions (
  actor uuid not null,
  sent_at timestamptz not null default now()
);
create index submissions_time on rr_support.submissions(sent_at);
create index submissions_actor_time on rr_support.submissions(actor,sent_at);
alter table rr_support.submissions enable row level security;
alter table rr_support.developers enable row level security;
alter table rr_support.reports enable row level security;
revoke all on all tables in schema rr_support from public, anon, authenticated;

create function rr_support.authorized() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((auth.jwt() ->> 'is_anonymous') = 'false', false)
    and exists (select 1 from rr_support.developers where user_id = auth.uid());
$$;

-- Validate the bounded header before accepting an image. The browser
-- re-encodes the pixels. This keeps executable/non-JPEG types and large
-- decoded dimensions out of the private viewer even for direct API calls.
create function rr_support.jpeg_supported(data bytea) returns boolean
language plpgsql immutable set search_path = '' as $$
declare
  n integer := octet_length(data);
  cursor_at integer := 2;
  marker integer;
  span integer;
  have_frame boolean := false;
begin
  if n not between 64 and 196608 or substr(data,1,2) <> decode('ffd8','hex')
    or substr(data,n-1,2) <> decode('ffd9','hex') then return false; end if;
  while cursor_at+4<n loop
    if get_byte(data,cursor_at)<>255 then return false; end if;
    cursor_at := cursor_at+1;
    while cursor_at<n and get_byte(data,cursor_at)=255 loop cursor_at := cursor_at+1; end loop;
    if cursor_at+2>=n then return false; end if;
    marker := get_byte(data,cursor_at);
    cursor_at := cursor_at+1;
    span := get_byte(data,cursor_at)*256 + get_byte(data,cursor_at+1);
    if span<2 or cursor_at+span>=n then return false; end if;
    if marker in (192,193,194) then
      if span<8 or get_byte(data,cursor_at+2)<>8
        or get_byte(data,cursor_at+3)*256+get_byte(data,cursor_at+4) not between 1 and 800
        or get_byte(data,cursor_at+5)*256+get_byte(data,cursor_at+6) not between 1 and 800
        then return false; end if;
      have_frame := true;
    elsif marker=218 then
      return have_frame and span>=6 and cursor_at+span<n-2;
    end if;
    cursor_at := cursor_at+span;
  end loop;
  return false;
end;
$$;

create function public.rr_support_status() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('status',case when accepting then 'ok' else 'closed' end)
    from rr_support.control where singleton;
$$;

create function public.rr_support_submit(p_record jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := auth.uid();
  report_id uuid;
  proof bytea;
  image bytea;
  details jsonb;
  reference text;
  key text;
begin
  if caller is null then return jsonb_build_object('status','denied'); end if;
  if not coalesce((select accepting from rr_support.control where singleton),false)
    then return jsonb_build_object('status','closed'); end if;
  if jsonb_typeof(p_record) is distinct from 'object' or octet_length(p_record::text) > 290000
    then return jsonb_build_object('status','invalid'); end if;
  if p_record - array['id','secret','kind','subject','message','topic','version','build','updates','diagnostics','screenshot'] <> '{}'::jsonb
    or coalesce(p_record->>'id','') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    or coalesce(p_record->>'secret','') !~ '^[0-9a-f]{64}$'
    or coalesce(p_record->>'kind','') not in ('bug','suggestion','note','unfair')
    or coalesce(p_record->>'version','') !~ '^[A-Za-z0-9.-]{1,48}$'
    or coalesce(p_record->>'build','') !~ '^[A-Za-z0-9.-]{1,48}$'
    or jsonb_typeof(p_record->'updates') is distinct from 'boolean'
    then return jsonb_build_object('status','invalid'); end if;
  foreach key in array array['subject','message','topic'] loop
    if jsonb_typeof(p_record->key) is distinct from 'string' then return jsonb_build_object('status','invalid'); end if;
  end loop;
  if length(p_record->>'subject') > 120 or length(p_record->>'message') > 2000
    or length(p_record->>'topic') > 80 or btrim(concat(p_record->>'subject',p_record->>'message',p_record->>'topic')) = ''
    then return jsonb_build_object('status','invalid'); end if;

  details := p_record->'diagnostics';
  if details is not null and (jsonb_typeof(details) is distinct from 'object' or octet_length(details::text) > 12000
    or details - array['graphics','timing','incident','performance'] <> '{}'::jsonb)
    then return jsonb_build_object('status','invalid'); end if;
  if p_record ? 'screenshot' then
    if jsonb_typeof(p_record->'screenshot') is distinct from 'string'
      or length(p_record->>'screenshot') > 262144 or (p_record->>'screenshot') !~ '^/9j/[A-Za-z0-9+/]+={0,2}$'
      then return jsonb_build_object('status','invalid'); end if;
    begin image := decode(p_record->>'screenshot','base64');
    exception when invalid_parameter_value or data_exception then return jsonb_build_object('status','invalid'); end;
    if not rr_support.jpeg_supported(image)
      then return jsonb_build_object('status','invalid'); end if;
  end if;

  report_id := (p_record->>'id')::uuid;
  reference := upper(left(report_id::text, 8));
  proof := sha256(convert_to(p_record->>'secret','UTF8'));
  perform pg_advisory_xact_lock(192911,11);
  if exists (select 1 from rr_support.reports where id=report_id and receipt_hash=proof)
    then return jsonb_build_object('status','ok','reference',reference); end if;
  if exists (select 1 from rr_support.reports where id=report_id)
    then return jsonb_build_object('status','invalid'); end if;
  delete from rr_support.submissions where sent_at <= now()-interval '1 day';
  if (select count(*) from rr_support.submissions where actor=caller and sent_at > now()-interval '1 hour') >= 3
    or (select count(*) from rr_support.submissions where actor=caller and sent_at > now()-interval '1 day') >= 10
    or (select count(*) from rr_support.submissions where sent_at > now()-interval '1 hour') >= 100
    or (select count(*) from rr_support.reports) >= 10000
    or (image is not null and (select count(*) from rr_support.reports where screenshot is not null) >= 1000)
    then return jsonb_build_object('status','rate_limited'); end if;
  insert into rr_support.submissions(actor) values (caller);
  insert into rr_support.reports(id,receipt_hash,kind,subject,message,topic,version,build,updates,diagnostics,screenshot)
  values (report_id,proof,p_record->>'kind',p_record->>'subject',p_record->>'message',p_record->>'topic',
    p_record->>'version',p_record->>'build',(p_record->>'updates')::boolean,details,image);
  return jsonb_build_object('status','ok','reference',reference);
end;
$$;

create function public.rr_support_receipt(p_id uuid, p_secret text, p_action text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  proof bytea;
  available boolean;
begin
  if coalesce(p_secret,'') !~ '^[0-9a-f]{64}$' then return jsonb_build_object('status','unknown'); end if;
  proof := sha256(convert_to(p_secret,'UTF8'));
  if p_action='delete' then
    delete from rr_support.reports where id=p_id and receipt_hash=proof;
    if found then return jsonb_build_object('status','deleted'); end if;
  elsif p_action='status' then
    select updates and state='verified' into available from rr_support.reports where id=p_id and receipt_hash=proof;
    if found then return jsonb_build_object('status',case when available then 'verified' else 'received' end); end if;
  end if;
  return jsonb_build_object('status','unknown');
end;
$$;

create function public.rr_support_inbox(p_filters jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  rows jsonb;
  start_at integer;
begin
  if not rr_support.authorized() then return jsonb_build_object('status','denied'); end if;
  start_at := case when p_filters->>'offset' ~ '^[0-9]{1,5}$' then least(10000,(p_filters->>'offset')::integer) else 0 end;
  select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) into rows from (
    select id, created_at, kind, subject, topic, version, build, state, severity, classification, issue,
      diagnostics is not null as has_diagnostics, screenshot is not null as has_screenshot,
      diagnostics->'incident'->>'territory' as territory,
      case when jsonb_typeof(diagnostics#>'{timing,averageMs}')='number'
        then diagnostics#>'{timing,averageMs}' else null end as timing_average_ms
    from rr_support.reports
    where (coalesce(p_filters->>'kind','')='' or kind=p_filters->>'kind')
      and (coalesce(p_filters->>'state','')='' or state=p_filters->>'state')
      and (coalesce(p_filters->>'version','')='' or version=p_filters->>'version')
      and (coalesce(p_filters->>'severity','')='' or severity=p_filters->>'severity')
      and (coalesce(p_filters->>'query','')='' or strpos(lower(concat_ws(' ',subject,message,topic,issue,id::text)),
        lower(left(p_filters->>'query',120)))>0)
    order by created_at desc, id limit 26 offset start_at
  ) r;
  return jsonb_build_object('status','ok','reports',rows);
end;
$$;

create function public.rr_support_detail(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  data jsonb;
begin
  if not rr_support.authorized() then return jsonb_build_object('status','denied'); end if;
  select (to_jsonb(r) - array['receipt_hash','screenshot']) ||
    jsonb_build_object('screenshot',replace(encode(screenshot,'base64'),chr(10),''))
    into data from rr_support.reports r where id=p_id;
  if not found then return jsonb_build_object('status','unknown'); end if;
  return jsonb_build_object('status','ok','report',data);
end;
$$;

create function public.rr_support_triage(p_id uuid,p_change jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not rr_support.authorized() then return jsonb_build_object('status','denied'); end if;
  if coalesce(p_change->>'state','') not in ('new','review','reproduce','confirmed','development','fix_review',
      'released','verified','duplicate','archived')
    or coalesce(p_change->>'severity','') not in ('unclassified','critical','high','medium','low','suggestion')
    or coalesce(p_change->>'classification','unreviewed') not in ('unreviewed','valid_failure','possible_input',
      'possible_visibility','possible_collision','possible_generation','possible_performance','confirmed_defect','insufficient')
    or length(coalesce(p_change->>'developer_note',''))>4000
    or coalesce(p_change->>'issue','') !~ '^[a-zA-Z0-9#._/-]{0,100}$'
    then return jsonb_build_object('status','invalid'); end if;
  update rr_support.reports set state=p_change->>'state', severity=p_change->>'severity',
    state_history=case when state=p_change->>'state' then state_history
      else (case when jsonb_array_length(state_history)>=20 then state_history-0 else state_history end)
        || jsonb_build_object('from',state,'to',p_change->>'state','at',now()) end,
    classification=coalesce(p_change->>'classification','unreviewed'),
    developer_note=coalesce(p_change->>'developer_note',''), issue=coalesce(p_change->>'issue',''), changed_at=now()
    where id=p_id;
  return jsonb_build_object('status',case when found then 'ok' else 'unknown' end);
end;
$$;

create function public.rr_support_owner_delete(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not rr_support.authorized() then return jsonb_build_object('status','denied'); end if;
  delete from rr_support.reports where id=p_id;
  return jsonb_build_object('status',case when found then 'deleted' else 'unknown' end);
end;
$$;

-- Call from the SQL editor on the owner's approved retention schedule.
create function rr_support.prune() returns void language plpgsql set search_path = '' as $$
begin
  delete from rr_support.submissions where sent_at <= now()-interval '1 day';
  update rr_support.reports set screenshot=null, diagnostics=null
    where created_at < now()-interval '30 days' and (screenshot is not null or diagnostics is not null);
  delete from rr_support.reports where created_at < now()-interval '180 days'
    or (state in ('verified','archived') and changed_at < now()-interval '60 days');
end;
$$;

revoke all on all functions in schema rr_support from public, anon, authenticated;
revoke all on function public.rr_support_status(), public.rr_support_submit(jsonb), public.rr_support_receipt(uuid,text,text),
  public.rr_support_inbox(jsonb), public.rr_support_detail(uuid), public.rr_support_triage(uuid,jsonb),
  public.rr_support_owner_delete(uuid) from public, anon, authenticated;
grant execute on function public.rr_support_submit(jsonb), public.rr_support_inbox(jsonb),
  public.rr_support_detail(uuid), public.rr_support_triage(uuid,jsonb), public.rr_support_owner_delete(uuid) to authenticated;
grant execute on function public.rr_support_status(), public.rr_support_receipt(uuid,text,text) to anon, authenticated;

-- Source: 202611280002_connected.sql
-- SHA-256 before removing transaction wrappers: d3f11bbbddebd959c865913359605a3ba754b1a6fdde0fdf43f26b1a08ae6495
-- Keep the historical functions on their original tickets and season.
alter table retriever_camp.ranked_control
  drop constraint ranked_control_season_check, drop constraint ranked_control_course_check;
alter table retriever_camp.ranked_control add column public_career_enabled boolean not null default false;
alter table retriever_camp.ranked_control add constraint ranked_control_season_course check (
  (season,course) in (('great-migration-1','migration-30-phase-05'),
    ('one-more-hunt-1','migration-30-mastery-1')));
insert into retriever_camp.ranked_control(season,course,active)
values ('one-more-hunt-1','migration-30-mastery-1',false);

create table retriever_camp.mastery_tickets (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references retriever_camp.players on delete cascade,
  season text not null references retriever_camp.ranked_control,
  seed bigint not null check (seed between 0 and 4294967295),
  issued_at timestamptz not null default clock_timestamp(),
  lease_until timestamptz,
  lease uuid,
  claimed_ticks integer,
  checked_at timestamptz,
  accepted boolean,
  new_best text[],
  new_honors text[]
);
create index mastery_ticket_owner_time on retriever_camp.mastery_tickets (player_id, issued_at desc);
create index mastery_ticket_retention on retriever_camp.mastery_tickets (issued_at);

alter table retriever_camp.mastery_tickets enable row level security;
revoke all on retriever_camp.mastery_tickets from public, anon, authenticated;
create index mastery_tickets_active_lease on retriever_camp.mastery_tickets (lease_until) where lease_until is not null;

create function public.rr_mastery_ticket(p_course text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  owner_id uuid := retriever_camp.caller();
  ticket retriever_camp.mastery_tickets;
  settings retriever_camp.ranked_control;
  stamp timestamptz := clock_timestamp();
begin
  if owner_id is null then return jsonb_build_object('status','auth_required'); end if;
  select * into settings from retriever_camp.ranked_control where season = 'one-more-hunt-1';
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

-- Service-only calls. The Edge verifier supplies the identity from Auth, never
-- from the request body, and derives the metrics by replay.
create function public.rr_mastery_claim(p_player uuid, p_ticket uuid, p_ticks integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  ticket retriever_camp.mastery_tickets;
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
  if not exists (select 1 from retriever_camp.ranked_control where season = ticket.season and active)
    then return jsonb_build_object('status','closed'); end if;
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
    'season',ticket.season,'course','migration-30-mastery-1');
end $$;

create function public.rr_mastery_commit(p_player uuid, p_ticket uuid, p_lease uuid, p_metrics jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  ticket retriever_camp.mastery_tickets;
  m text;
  previous integer;
  amount integer;
  stamp timestamptz := clock_timestamp();
  targets integer[];
  improved text[] := array[]::text[];
  eligible text[] := array['camp-first-hunt'];
  awarded text[];
  index integer;
begin
  -- Serialize personal best and award processing across tickets for one hunter.
  perform 1 from retriever_camp.players where player_id = p_player for update;
  if not found then return jsonb_build_object('status','invalid_ticket'); end if;
  select * into ticket from retriever_camp.mastery_tickets where id = p_ticket and player_id = p_player for update;
  if not found then return jsonb_build_object('status','invalid_ticket'); end if;
  if ticket.checked_at is not null then
    return jsonb_build_object('status',case when ticket.accepted then 'duplicate' else 'invalid_run' end,
      'improved',ticket.new_best,'honors',ticket.new_honors);
  end if;
  if ticket.lease is null or ticket.lease is distinct from p_lease or ticket.lease_until < stamp then
    return jsonb_build_object('status','pending');
  end if;
  if not exists (select 1 from retriever_camp.ranked_control where season = ticket.season and active for share)
    then return jsonb_build_object('status','closed'); end if;
  update retriever_camp.mastery_tickets set checked_at = stamp, accepted = p_metrics is not null, lease = null, lease_until = null
    where id = ticket.id;
  if p_metrics is null then return jsonb_build_object('status','invalid_run'); end if;
  -- A malformed verifier payload aborts the transaction, including the receipt.
  if not (p_metrics ?& array['score','distance','duration','retrieves','combo','nearMisses','cleanStreak'])
    or p_metrics - array['score','distance','duration','retrieves','combo','nearMisses','cleanStreak'] <> '{}'::jsonb
    then raise exception 'Invalid verifier metrics'; end if;
  if coalesce(p_metrics->>'duration','') !~ '^[0-9]{1,7}$'
    or abs((p_metrics->>'duration')::integer - ticket.claimed_ticks * (1000.0/120)) > 10
    then raise exception 'Invalid verifier duration'; end if;
  foreach m in array array['score','distance','duration','retrieves','combo'] loop
    if jsonb_typeof(p_metrics->m) is distinct from 'number' or p_metrics->>m !~ '^[0-9]{1,7}$' then
      raise exception 'Invalid verifier metrics';
    end if;
    amount := (p_metrics->>m)::integer;
    if amount > 0 then
      select value into previous from retriever_camp.ranked_bests
      where season = ticket.season and metric = m and player_id = p_player;
      if previous is null or amount > previous then
        insert into retriever_camp.ranked_bests values (ticket.season, m, p_player, amount, stamp)
        on conflict (season, metric, player_id) do update set value = excluded.value, recorded_at = excluded.recorded_at;
        improved := array_append(improved,m);
      end if;
    end if;
    targets := case m when 'score' then array[2500,10000,25000,50000]
      when 'distance' then array[500,2000,5000,10000]
      when 'retrieves' then array[1,5,10,25] end;
    if targets is not null then
      for index in 1..4 loop
        if amount >= targets[index] then eligible := array_append(eligible,'camp-'||m||'-'||index); end if;
      end loop;
    end if;
  end loop;
  if (select count(*) from retriever_camp.ranked_bests where season = ticket.season and player_id = p_player
    and metric in ('score','distance','retrieves')) = 3 then
    eligible := array_append(eligible,'camp-all-boards');
  end if;
  with awards as (
    insert into retriever_camp.verified_honors (player_id,id)
    select p_player, item from unnest(eligible) item on conflict do nothing returning id
  ) select coalesce(array_agg(id order by id),array[]::text[]) into awarded from awards;
  update retriever_camp.mastery_tickets set new_best = improved, new_honors = awarded where id = ticket.id;
  return jsonb_build_object('status','ok','improved',improved,'honors',awarded);
end $$;

create function public.rr_mastery_prune() returns integer
language sql security definer set search_path = '' as $$
  with stale as (select id from retriever_camp.mastery_tickets
    where issued_at < statement_timestamp() - interval '7 days' order by issued_at limit 5000),
  removed as (delete from retriever_camp.mastery_tickets t using stale where t.id = stale.id returning 1)
  select count(*)::integer from removed
$$;

revoke all on function public.rr_mastery_ticket(text), public.rr_mastery_claim(uuid,uuid,integer),
  public.rr_mastery_commit(uuid,uuid,uuid,jsonb), public.rr_mastery_prune() from public, anon, authenticated;
grant execute on function public.rr_mastery_ticket(text) to authenticated;
grant execute on function public.rr_mastery_claim(uuid,uuid,integer), public.rr_mastery_commit(uuid,uuid,uuid,jsonb),
  public.rr_mastery_prune() to service_role;


create function public.rr_connected_standings(p_scope text default 'worldwide', p_camp uuid default null,
  p_offset integer default 0, p_season text default 'one-more-hunt-1')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  caller uuid := retriever_camp.caller();
  settings retriever_camp.ranked_control;
  start_at integer := least(75,greatest(0,coalesce(p_offset,0)));
  result jsonb;
begin
  if p_scope is null or p_scope not in ('worldwide','friends','camp') then return jsonb_build_object('status','not_found'); end if;
  if p_scope <> 'worldwide' and caller is null then return jsonb_build_object('status','auth_required'); end if;
  if p_scope='camp' and not exists (
    select 1 from retriever_camp.private_members where camp_id=p_camp and player_id=caller
  ) then return jsonb_build_object('status','not_found'); end if;
  select * into settings from retriever_camp.ranked_control where season=p_season;
  if not found then return jsonb_build_object('status','wrong_version'); end if;

  with members as (
    select caller as player_id where p_scope='friends'
    union select case when first_id=caller then second_id else first_id end
      from retriever_camp.friends where p_scope='friends' and accepted and caller in (first_id,second_id)
    union select player_id from retriever_camp.private_members where p_scope='camp' and camp_id=p_camp
  ), eligible as not materialized (
    select b.player_id,b.value,b.recorded_at from retriever_camp.ranked_bests b
    where b.season=settings.season and b.metric='score'
      and (p_scope='worldwide' or b.player_id in (select player_id from members))
  ), page as (
    select * from eligible order by value desc,recorded_at,player_id offset start_at limit 26
  ), numbered as (
    select page.*, start_at+row_number() over (order by value desc,recorded_at,player_id) as rank from page
  ), page_data as (
    select n.rank, p.nickname, n.value, n.recorded_at,
      (select jsonb_object_agg(metric,b.value) from retriever_camp.ranked_bests b
        where b.season=settings.season and b.player_id=n.player_id) as bests
    from numbered n join retriever_camp.players p using(player_id)
  ), mine as (
    select e.*, p.nickname,
      1+(select count(*) from eligible v where (-v.value,v.recorded_at,v.player_id)<(-e.value,e.recorded_at,e.player_id)) as rank,
      (select count(*) from eligible v where v.value < e.value) as beaten
    from eligible e join retriever_camp.players p using(player_id) where e.player_id=caller and start_at=0
  ), summary as (
    select count(*) as population from eligible where start_at=0
  ), neighbor as (
    (select e.*,m.rank-1 as rank from eligible e cross join mine m
      where (-e.value,e.recorded_at,e.player_id)<(-m.value,m.recorded_at,m.player_id)
      order by e.value,e.recorded_at desc,e.player_id desc limit 1)
    union all
    (select e.*,m.rank+1 as rank from eligible e cross join mine m
      where (-e.value,e.recorded_at,e.player_id)>(-m.value,m.recorded_at,m.player_id)
      order by e.value desc,e.recorded_at,e.player_id limit 1)
  )
  select jsonb_build_object('status','ok','season',settings.season,'course',settings.course,'open',settings.active,
    'as_of',statement_timestamp(),'total_ranked',case when start_at=0 then summary.population end,
    'mine',(select (to_jsonb(m) - array['player_id','beaten']) ||
      jsonb_build_object('bests', (select jsonb_object_agg(metric,b.value) from retriever_camp.ranked_bests b
        where b.season=settings.season and b.player_id=m.player_id)) from mine m),
    'percentile',(select round(m.beaten*100.0/nullif(summary.population-1,0)) from mine m),
    'rivals',coalesce((select jsonb_agg(jsonb_build_object('rank',n.rank,'nickname',p.nickname,
      'value',n.value,'recorded_at',n.recorded_at) order by n.rank)
      from neighbor n join retriever_camp.players p using(player_id)),'[]'::jsonb),
    'rows',coalesce((select jsonb_agg(to_jsonb(d) order by d.rank) from page_data d where rank<=start_at+25),'[]'::jsonb),
    'has_more',start_at<75 and (select count(*) from page)>25)
    into result from summary;
  return result;
end $$;

-- Career details are local and unverified. Absence of a row means private.
create table retriever_camp.public_careers (
  player_id uuid primary key references retriever_camp.players on delete cascade,
  level integer not null check (level between 1 and 100),
  migration_complete boolean not null
);
alter table retriever_camp.public_careers enable row level security;
revoke all on retriever_camp.public_careers from public,anon,authenticated;

create function public.rr_connected_visibility(p_publish boolean,p_level integer default null,p_migration boolean default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare caller uuid := retriever_camp.caller();
begin
  if caller is null then return jsonb_build_object('status','auth_required'); end if;
  if p_publish is false then
    delete from retriever_camp.public_careers where player_id=caller;
  elsif p_publish is true and not exists(select 1 from retriever_camp.ranked_control
    where season='one-more-hunt-1' and public_career_enabled)
    then return jsonb_build_object('status','feature_closed');
  elsif p_publish is true and p_level between 1 and 100 and p_migration is not null
    and exists(select 1 from retriever_camp.players where player_id=caller) then
    insert into retriever_camp.public_careers values (caller,p_level,p_migration)
    on conflict(player_id) do update set level=excluded.level,migration_complete=excluded.migration_complete;
  else return jsonb_build_object('status','invalid'); end if;
  return jsonb_build_object('status','ok');
end $$;

create function public.rr_connected_profile(p_nickname text,p_season text default 'one-more-hunt-1')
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
      and p_season in ('one-more-hunt-1','great-migration-1')
  ),'{"status":"not_found"}'::jsonb)
$$;

create function public.rr_friend_rotate() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare caller uuid := retriever_camp.caller();
begin
  if caller is null then return jsonb_build_object('status','auth_required'); end if;
  if not exists(select 1 from retriever_camp.players where player_id=caller)
    then return jsonb_build_object('status','profile_required'); end if;
  if not retriever_camp.social_allow(caller,'friend_rotate',4,3600)
    then return jsonb_build_object('status','rate_limited'); end if;
  insert into retriever_camp.friend_codes(player_id) values(caller)
    on conflict(player_id) do update set code=excluded.code;
  return jsonb_build_object('status','ok');
end $$;

revoke all on function public.rr_connected_standings(text,uuid,integer,text), public.rr_connected_profile(text,text),
  public.rr_connected_visibility(boolean,integer,boolean), public.rr_friend_rotate() from public,anon,authenticated;
grant execute on function public.rr_connected_standings(text,uuid,integer,text),public.rr_connected_profile(text,text)
  to anon,authenticated;
grant execute on function public.rr_connected_visibility(boolean,integer,boolean),public.rr_friend_rotate()
  to authenticated;
notify pgrst,'reload schema';

-- Source: 202612050001_gauntlet_season.sql
-- SHA-256 before removing transaction wrappers: 39cedfab4aae9fbe8f14ea0a717f3176874df2b3bf4c46fefad139654fb6ae5e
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

do $rr_closed_install$
begin
  if (select count(*) from retriever_camp.ranked_control) <> 3
    or exists (select 1 from retriever_camp.ranked_control where active or public_career_enabled)
    or not exists (select 1 from retriever_camp.ranked_control
      where season = 'the-gauntlet-1' and course = 'migration-30-gauntlet-1' and not active)
    or exists (select 1 from retriever_camp.ranked_bests)
    or not exists (select 1 from rr_support.control where singleton and not accepting) then
    raise exception 'Initial closed-season or feedback checks failed. The installation was rolled back.';
  end if;
end
$rr_closed_install$;

commit;

select 'installed' as result,
       (select jsonb_object_agg(season, active order by season)
        from retriever_camp.ranked_control) as ranked_seasons_open,
       (select course from retriever_camp.ranked_control where season = 'the-gauntlet-1') as gauntlet_course,
       (select count(*) from retriever_camp.ranked_bests) as ranked_records,
       (select accepting from rr_support.control where singleton) as feedback_intake_open;
