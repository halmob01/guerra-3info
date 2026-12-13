-- Prova locale della migrazione del percorso dopo la partita su PostgreSQL 16 con stub minimi di Supabase (auth.uid, ruoli, tabelle).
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
\i supabase/guerra-percorso.sql
-- Classe di un secondo docente, per l'isolamento.
set role authenticated;set test.uid='22222222-2222-4222-8222-222222222222';
insert into out select 'create2',public.guerra_teacher('guerra-totale',1,'create','{"label":"4C","code":"FEDCBA9876543210","days":30,"seed":9}');
reset role;set role anon;set test.uid='';
insert into out select 'a-ans',public.guerra_percorso_student('answer',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'item','T1.1','stage',1,'answer','1917','correct',false,'attempts',1));
insert into out select 'a-ans2',public.guerra_percorso_student('answer',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'item','T1.1','stage',1,'answer','1916','correct',true,'attempts',2,'solutionSeen',false));
insert into out select 'a-open',public.guerra_percorso_student('answer',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'item','R1','stage',1,'answer','Nel 1917 ho razionato il cibo e la tensione è salita.'));
insert into out select 'a-open-bad',public.guerra_percorso_student('answer',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'item','R1','stage',1,'answer',repeat('x',4001)));
insert into out select 'a-item-bad',public.guerra_percorso_student('answer',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'item','R9','stage',1,'answer','x'));
insert into out select 'a-st1',public.guerra_percorso_student('stage',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'stage',1,'seconds',600));
insert into out select 'a-st2',public.guerra_percorso_student('stage',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec),'stage',1,'seconds',5000,'done',true));
insert into out select 'stranger',public.guerra_percorso_student('load',jsonb_build_object('code','0123456789ABCDEF','secret','99999999-9999-4999-8999-999999999999'));
reset role;
set role authenticated;set test.uid='11111111-1111-4111-8111-111111111111';
insert into out select 'answers',public.guerra_percorso_teacher('answers',jsonb_build_object('id',(select v->>'id' from out where k='create')));
insert into out select 'grade',public.guerra_percorso_teacher('grade',jsonb_build_object('id',(select v->>'id' from out where k='create'),'player',(select r->>'player' from out,jsonb_array_elements(v->'rows') r where k='answers' and r->>'alias'='3B-01'),'item','R1','grade','7½','comment','Buon esempio, manca il perché.'));
reset role;
set role authenticated;set test.uid='22222222-2222-4222-8222-222222222222';
insert into out select 'other-teacher',public.guerra_percorso_teacher('answers',jsonb_build_object('id',(select v->>'id' from out where k='create')));
insert into out select 'other-grade',public.guerra_percorso_teacher('grade',jsonb_build_object('id',(select v->>'id' from out where k='create2'),'player',(select r->>'player' from out,jsonb_array_elements(v->'rows') r where k='answers' and r->>'alias'='3B-01'),'item','R1','grade','2'));
reset role;set role anon;set test.uid='';
insert into out select 'anon-teacher',to_jsonb(has_function_privilege('anon','public.guerra_percorso_teacher(text,jsonb)','execute'));
insert into out select 'a-load',public.guerra_percorso_student('load',jsonb_build_object('code','0123456789ABCDEF','secret',(select a from sec)));
insert into out select 'b-load',public.guerra_percorso_student('load',jsonb_build_object('code','0123456789ABCDEF','secret',(select b from sec)));
reset role;
select k,left(v::text,200) from out where k<>'add' order by k;
do $$declare r jsonb;begin
 select x into r from out,jsonb_array_elements(v->'rows') x where k='answers' and x->>'alias'='3B-01';
 assert (select v->>'ok' from out where k='a-ans2')='true';
 assert r->'answers'->'T1.1'->>'answer'='1916' and r->'answers'->'T1.1'->>'attempts'='2' and r->'answers'->'T1.1'->>'correct'='true','risposta aggiornata male';
 assert (select v->>'error' from out where k='a-open-bad')='invalid-answer' and (select v->>'error' from out where k='a-item-bad')='invalid-answer';
 assert r->'stages'->'1'->>'seconds'='1500' and r->'stages'->'1'->>'done'='true','tempo della tappa';
 assert (select v->>'error' from out where k='stranger')='not-joined';
 assert (select v->>'ok' from out where k='grade')='true';
 assert (select v->>'error' from out where k='other-teacher')='unauthorized' and (select v->>'error' from out where k='other-grade')='unauthorized','isolamento fra docenti';
 assert (select v from out where k='anon-teacher')='false'::jsonb,'anonimo con accesso alla funzione docente';
 assert (select v->'comments'->>'R1' from out where k='a-load')='Buon esempio, manca il perché.','commento non visibile allo studente';
 assert (select v::text from out where k='a-load') not like '%7½%','voto visibile allo studente';
 assert (select v->'answers' from out where k='b-load')='{}'::jsonb,'risposte di un altro studente visibili';
 assert (select v->>'cycle' from out where k='a-load') is null;
 raise notice 'TUTTO OK';
end$$;
