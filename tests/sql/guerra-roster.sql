-- Prova locale della migrazione roster su PostgreSQL 16 con stub minimi di Supabase (auth.uid, ruoli, tabelle).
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
\i supabase/guerra-classroom-roster.sql

create temp table out(k text,v jsonb);grant all on out to anon,authenticated;
-- Docente A crea la classe e aggiunge tre studenti (uno duplicato).
set role authenticated;set test.uid='11111111-1111-4111-8111-111111111111';
insert into out select 'create',public.guerra_teacher('guerra-totale',1,'create','{"label":"3B","code":"0123456789ABCDEF","days":30,"seed":7}');
insert into out select 'add',public.guerra_teacher('guerra-totale',1,'add-players',jsonb_build_object('id',(select v->>'id' from out where k='create'),'aliases','["3B-01","3B-02","3B-01"]'::jsonb));
insert into out select 'extend',public.guerra_teacher('guerra-totale',1,'extend',jsonb_build_object('id',(select v->>'id' from out where k='create')));
-- Docente B non vede né modifica la classe di A.
set test.uid='22222222-2222-4222-8222-222222222222';
insert into out select 'other',public.guerra_teacher('guerra-totale',1,'board',jsonb_build_object('id',(select v->>'id' from out where k='create')));
insert into out select 'other-add',public.guerra_teacher('guerra-totale',1,'add-players',jsonb_build_object('id',(select v->>'id' from out where k='create'),'aliases','["X"]'::jsonb));
-- Lo studente entra con la chiave del suo QR, con iscrizioni sospese.
set test.uid='11111111-1111-4111-8111-111111111111';
insert into out select 'pause',public.guerra_teacher('guerra-totale',1,'pause-enrollment',jsonb_build_object('id',(select v->>'id' from out where k='create')));
reset role;set role anon;set test.uid='';
insert into out select 'join',public.guerra_student('guerra-totale',1,'join',jsonb_build_object('code','0123456789ABCDEF','alias','3B-01','secret',(select v->'rows'->0->>'ticket' from out where k='add')));
insert into out select 'join-wrong-alias',public.guerra_student('guerra-totale',1,'join',jsonb_build_object('code','0123456789ABCDEF','alias','3B-02','secret',(select v->'rows'->0->>'ticket' from out where k='add')));
insert into out select 'join-stranger',public.guerra_student('guerra-totale',1,'join',jsonb_build_object('code','0123456789ABCDEF','alias','ZZ','secret','99999999-9999-4999-8999-999999999999'));
insert into out select 'update',public.guerra_student('guerra-totale',1,'update',jsonb_build_object('code','0123456789ABCDEF','secret',(select v->'rows'->0->>'ticket' from out where k='add'),'revision',1,'cycle',1,'score',0,'status','playing'));
-- L'anonimo non può chiamare la funzione del docente.
reset role;
do $$begin
 set local role anon;
 begin perform public.guerra_teacher('guerra-totale',1,'list','{}');raise exception 'anon ha chiamato guerra_teacher';
 exception when insufficient_privilege then null;end;
end$$;
set role authenticated;set test.uid='11111111-1111-4111-8111-111111111111';
insert into out select 'board',public.guerra_teacher('guerra-totale',1,'board',jsonb_build_object('id',(select v->>'id' from out where k='create')));
reset role;
select k,v->>'ok' ok,coalesce(v->>'error',v->>'added','') info from out order by k;
do $$declare r jsonb;begin
 select v into r from out where k='add';
 assert (r->>'added')::int=2,'duplicato non ignorato';
 assert jsonb_array_length(r->'rows')=2;
 assert (r->'rows'->0->>'ticket') ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$','chiave non uuid v4';
 assert (select v->>'ok' from out where k='extend')='true';
 assert (select v->>'error' from out where k='other')='session-unavailable','altro docente vede la classe';
 assert (select v->>'error' from out where k='other-add')='session-unavailable','altro docente aggiunge studenti';
 assert (select v->>'ok' from out where k='join')='true','studente con QR non entra';
 assert (select v->>'error' from out where k='join-wrong-alias')='identity-conflict';
 assert (select v->>'error' from out where k='join-stranger')='enrollment-paused','iscrizione libera con iscrizioni sospese';
 assert (select v->>'ok' from out where k='update')='true';
 assert (select v->'rows'->0->>'cycle' from out where k='board')='1','progresso non salvato';
 assert (select expires_at>now()+interval '29 days' from classroom_private.guerra_sessions),'proroga non applicata';
 raise notice 'TUTTO OK';
end$$;
