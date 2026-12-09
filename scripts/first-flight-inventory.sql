-- READ ONLY. Paste into the approved existing project's SQL Editor.
-- Return only schema names, migration versions, status, and role access.
begin read only;

select current_database() as database,
       to_regnamespace('retriever_camp') is not null as camp_schema,
       to_regnamespace('rr_support') is not null as support_schema,
       to_regclass('retriever_camp.mastery_tickets') is not null as mastery_tickets,
       to_regclass('retriever_camp.ranked_bests') is not null as ranked_bests;

select case when to_regclass('supabase_migrations.schema_migrations') is not null
  then query_to_xml(
    'select version from supabase_migrations.schema_migrations order by version',
    false, false, '')
end as recorded_migration_versions;

select case when to_regclass('retriever_camp.ranked_control') is not null
  then query_to_xml(
    'select season, course, active, public_career_enabled from retriever_camp.ranked_control order by season',
    false, false, '')
end as season_controls;

select case when to_regclass('rr_support.control') is not null
  then query_to_xml('select accepting from rr_support.control where singleton', false, false, '')
end as feedback_intake,
case when to_regclass('rr_support.developers') is not null
  then query_to_xml('select count(*) as developer_count from rr_support.developers', false, false, '')
end as developer_count;

with reviewed(signature) as (values
  ('public.rr_worldwide_standings(integer)'),
  ('public.rr_ranked_board(text,integer,text,uuid)'),
  ('public.rr_ranked_ticket(text)'),
  ('public.rr_mastery_ticket(text)'),
  ('public.rr_mastery_claim(uuid,uuid,integer)'),
  ('public.rr_mastery_commit(uuid,uuid,uuid,jsonb)'),
  ('public.rr_gauntlet_claim(uuid,uuid,integer,text)'),
  ('public.rr_gauntlet_continue(uuid,uuid,uuid,text,jsonb)'),
  ('public.rr_gauntlet_finish(uuid,uuid,uuid,text,jsonb)'),
  ('public.rr_connected_standings(text,uuid,integer,text)'),
  ('public.rr_connected_profile(text,text)'),
  ('public.rr_friend_rotate()'),
  ('public.rr_camp_social(text,uuid,text,uuid)'),
  ('public.rr_support_status()'),
  ('public.rr_support_submit(jsonb)'),
  ('public.rr_support_inbox(jsonb)'),
  ('public.rr_support_triage(uuid,jsonb)')
), routines as (
  select signature, to_regprocedure(signature) as routine from reviewed
)
select signature, routine is not null as installed,
       has_function_privilege('anon', routine, 'EXECUTE') as anon_execute,
       has_function_privilege('authenticated', routine, 'EXECUTE') as authenticated_execute,
       has_function_privilege('service_role', routine, 'EXECUTE') as service_execute
from routines order by signature;

rollback;
