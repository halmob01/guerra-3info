-- Prova locale della migrazione save (partita salvata sul server) su PostgreSQL 16 con stub minimi di Supabase (auth.uid, ruoli, tabelle).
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
\i supabase/guerra-classroom-save.sql
set role anon;set test.uid='';
-- Studente A ha già finito (20 turni, prima della migrazione): ricomincia e salva due turni con la partita.
insert into out select 'restart',public.guerra_student('guerra-totale',1,'restart',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec)));
insert into out select 'bad-len',public.guerra_student('guerra-totale',1,'update',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'revision',22,'cycle',1,'score',0,'status','playing','save',jsonb_build_object('rules',2,'commands',(select jsonb_agg(jsonb_build_object('ids',jsonb_build_array('balanced','tax'),'decision',null)) from generate_series(1,2)))));
insert into out select 'bad-id',public.guerra_student('guerra-totale',1,'update',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'revision',22,'cycle',1,'score',0,'status','playing','save','{"rules":2,"commands":[{"ids":["DROP TABLE","x"],"decision":null}]}'::jsonb));
insert into out select 's2',public.guerra_student('guerra-totale',1,'update',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'revision',23,'cycle',2,'score',0,'status','playing','save',jsonb_build_object('rules',2,'commands',(select jsonb_agg(jsonb_build_object('ids',jsonb_build_array('balanced','tax'),'decision',null)) from generate_series(1,2)))));
-- Client vecchio senza save: il progresso passa, il salvataggio precedente resta.
insert into out select 'old-client',public.guerra_student('guerra-totale',1,'update',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'revision',24,'cycle',3,'score',0,'status','playing'));
insert into out select 's20',public.guerra_student('guerra-totale',1,'update',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'revision',41,'cycle',20,'score',0,'status','ended','save',jsonb_build_object('rules',2,'commands',(select jsonb_agg(jsonb_build_object('ids',jsonb_build_array('balanced','tax'),'decision',null)) from generate_series(1,20)))));
insert into out select 'join-ended',public.guerra_student('guerra-totale',1,'join',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'alias','3B-01'));
insert into out select 'restart2',public.guerra_student('guerra-totale',1,'restart',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec)));
insert into out select 'join-new',public.guerra_student('guerra-totale',1,'join',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'alias','3B-01'));
insert into out select 'b-join',public.guerra_student('guerra-totale',1,'join',jsonb_build_object('code','0123456789ABCDEF','alias','3B-02','secret',(select b from sec)));
reset role;
select k,left(v::text,160) from out where k<>'add' order by k;
do $$begin
 assert (select v->>'error' from out where k='bad-len')='invalid-save','salvataggio di lunghezza sbagliata accettato';
 assert (select v->>'error' from out where k='bad-id')='invalid-save','ordine non valido accettato';
 assert (select v->>'ok' from out where k='s2')='true' and (select v->>'ok' from out where k='old-client')='true';
 assert jsonb_array_length((select v->'save'->'commands' from out where k='join-ended'))=20,'partita finita non restituita';
 assert (select v->'save' from out where k='join-new')='null'::jsonb,'partita non azzerata da restart';
 assert jsonb_array_length((select v->'endedSave'->'commands' from out where k='join-new'))=20,'partita finita persa con restart';
 assert (select v->>'cycle' from out where k='b-join')='5' and (select v->'save' from out where k='b-join')='null'::jsonb,'progressi esistenti modificati';
 raise notice 'TUTTO OK';
end$$;
