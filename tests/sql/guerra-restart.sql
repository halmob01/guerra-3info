-- Prova locale della migrazione restart (Ricomincia in classe) su PostgreSQL 16 con stub minimi di Supabase (auth.uid, ruoli, tabelle).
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
\i supabase/guerra-classroom-restart.sql
set role anon;set test.uid='';
-- Studente A: partita finita, ricomincia, gioca due turni.
insert into out select 'old-after-end',public.guerra_student('guerra-totale',1,'update',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'revision',21,'cycle',1,'score',0,'status','playing'));
insert into out select 'restart',public.guerra_student('guerra-totale',1,'restart',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec)));
insert into out select 'stale',public.guerra_student('guerra-totale',1,'update',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'revision',20,'cycle',20,'score',0,'status','ended'));
insert into out select 'new2',public.guerra_student('guerra-totale',1,'update',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'revision',23,'cycle',2,'score',0,'status','playing'));
insert into out select 'rejoin',public.guerra_student('guerra-totale',1,'join',jsonb_build_object('code','0123456789ABCDEF','alias','3B-01','secret',(select a from sec)));
insert into out select 'stranger',public.guerra_student('guerra-totale',1,'restart',jsonb_build_object('code','0123456789ABCDEF','secret','99999999-9999-4999-8999-999999999999'));
reset role;
set role authenticated;set test.uid='11111111-1111-4111-8111-111111111111';
insert into out select 'board',public.guerra_teacher('guerra-totale',1,'board',jsonb_build_object('id',(select v->>'id' from out where k='create')));
reset role;
select k,v::text from out where k<>'add' order by k;
do $$declare a jsonb;b jsonb;begin
 select r into a from out,jsonb_array_elements(v->'rows') r where k='board' and r->>'alias'='3B-01';
 select r into b from out,jsonb_array_elements(v->'rows') r where k='board' and r->>'alias'='3B-02';
 assert (select v->>'error' from out where k='old-after-end')='stale-progress','partita finita modificata senza restart';
 assert (select v->>'revision' from out where k='restart')='21','revisione dopo restart';
 assert (select v->>'error' from out where k='stale')='stale-progress','salvataggio vecchio accettato dopo restart';
 assert (select v->>'ok' from out where k='new2')='true','progresso dopo restart rifiutato';
 assert (select v->>'revision' from out where k='rejoin')='23' and (select v->>'cycle' from out where k='rejoin')='2';
 assert (select v->>'error' from out where k='stranger')='not-joined';
 assert a->>'cycle'='2' and a->>'status'='playing' and a->>'restarts'='1','stato attuale dopo restart';
 assert a->>'bestCycle'='20' and a->>'finished'='1','progressi precedenti persi';
 assert b->>'cycle'='5' and b->>'restarts'='0' and b->>'bestCycle'='5' and b->>'finished'='0','progressi esistenti modificati dalla migrazione';
 raise notice 'TUTTO OK';
end$$;
