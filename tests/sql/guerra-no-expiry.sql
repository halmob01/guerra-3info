-- Prova locale delle classi senza scadenza su PostgreSQL 16 con stub minimi di Supabase.
\set ON_ERROR_STOP on
do $$begin create role anon nologin;exception when duplicate_object then null;end$$;do $$begin create role authenticated nologin;exception when duplicate_object then null;end$$;
create schema auth;create schema classroom_private;
grant usage on schema classroom_private,auth to anon,authenticated;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
grant execute on function auth.uid() to anon,authenticated;
create table public.classroom_teachers(user_id uuid primary key);
grant select on public.classroom_teachers to authenticated;
insert into auth.users values('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
insert into public.classroom_teachers values('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
\i supabase/guerra-classroom.sql
\i supabase/guerra-classroom-roster.sql
-- Progressi già salvati prima della migrazione: devono restare intatti.
create temp table out(k text,v jsonb);grant all on out to anon,authenticated;
set role authenticated;set test.uid='11111111-1111-4111-8111-111111111111';
insert into out select 'create',public.guerra_teacher('guerra-totale',1,'create','{"label":"3B","code":"0123456789ABCDEF","days":30,"seed":7}');
insert into out select 'add',public.guerra_teacher('guerra-totale',1,'add-players',jsonb_build_object('id',(select v->>'id' from out where k='create'),'aliases','["3B-01","3B-02"]'::jsonb));
reset role;set role anon;set test.uid='';
create temp view sec as select (select v->'rows'->0->>'ticket' from out where k='add') a,(select v->'rows'->1->>'ticket' from out where k='add') b;
grant select on sec to anon;
insert into out select 'u20',public.guerra_student('guerra-totale',1,'update',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'revision',20,'cycle',20,'score',0,'status','ended'));
insert into out select 'u5',public.guerra_student('guerra-totale',1,'update',jsonb_build_object('code','0123456789ABCDEF','secret',(select b from sec),'revision',5,'cycle',5,'score',0,'status','playing'));
reset role;
\i supabase/guerra-classroom-restart.sql
\i supabase/guerra-classroom-save.sql
\i supabase/guerra-percorso.sql
\i supabase/guerra-login.sql
\i supabase/guerra-no-expiry.sql
\i supabase/guerra-no-expiry.sql
set role authenticated;set test.uid='11111111-1111-4111-8111-111111111111';
insert into out select 'create2',public.guerra_teacher('guerra-totale',1,'create','{"label":"3D","code":"FEDCBA9876543210","days":5,"seed":9}');
insert into out select 'extend',public.guerra_teacher('guerra-totale',1,'extend',jsonb_build_object('id',(select v->>'id' from out where k='create')));
reset role;
do $$begin
 if exists(select 1 from classroom_private.guerra_sessions where expires_at<>'2100-01-01 00:00:00+00') then raise exception 'scadenza: %',(select array_agg(expires_at) from classroom_private.guerra_sessions);end if;
 if (select count(*) from classroom_private.guerra_sessions)<>2 then raise exception 'classi';end if;
 if (select (v->>'ok')::boolean from out where k='extend') is not true then raise exception 'proroga';end if;
 if (select revision from classroom_private.guerra_players where alias='3B-01')<>20 then raise exception 'progressi';end if;
 raise notice 'TUTTO OK';
end$$;
