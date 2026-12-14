-- Prova locale dell'accesso con codice e PIN su PostgreSQL 16 con stub minimi di Supabase.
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
create temp table fp as select md5(string_agg(concat_ws(',',player_id,alias,revision,cycle,status,ticket,save),'|' order by player_id)) v from classroom_private.guerra_players;
grant select on fp to anon,authenticated;
\i supabase/guerra-login.sql
\i supabase/guerra-login.sql
-- Studente aggiunto dopo la migrazione.
set role authenticated;set test.uid='11111111-1111-4111-8111-111111111111';
insert into out select 'add2',public.guerra_teacher('guerra-totale',1,'add-players',jsonb_build_object('id',(select v->>'id' from out where k='create'),'aliases','["3B-03"]'::jsonb));
insert into out select 'rows',public.guerra_teacher('guerra-totale',1,'board',jsonb_build_object('id',(select v->>'id' from out where k='create')));
reset role;
create temp table pins as select alias,pin,ticket::text t from classroom_private.guerra_players;
grant select on pins to anon;
set role anon;set test.uid='';
insert into out select 'ok',public.guerra_login(jsonb_build_object('alias','3b-01','pin',(select lower(substr(pin,1,4))||'-'||substr(pin,5) from pins where alias='3B-01')));
insert into out select 'ok3',public.guerra_login(jsonb_build_object('alias','3B-03','pin',(select pin from pins where alias='3B-03')));
insert into out select 'wrongalias',public.guerra_login(jsonb_build_object('alias','3B-02','pin',(select pin from pins where alias='3B-01')));
insert into out select 'wrongpin',public.guerra_login(jsonb_build_object('alias','3B-01','pin','AAAAAAAA'));
insert into out select 'bad',public.guerra_login('{"alias":"3B-01","pin":"0OIL"}');
reset role;
do $$declare o jsonb;begin
 select v into o from out where k='ok';
 if not (o->>'ok')::boolean or o->>'code'<>'0123456789ABCDEF' or o->>'alias'<>'3B-01' or o->>'secret'<>(select t from pins where alias='3B-01') then raise exception 'login: %',o;end if;
 if not ((select v from out where k='ok3')->>'ok')::boolean then raise exception 'pin studente nuovo';end if;
 if (select count(*) from out where k in ('wrongalias','wrongpin','bad') and v->>'error'='login-failed')<>3 then raise exception 'rifiuti';end if;
 if exists(select 1 from pins where pin is null or pin !~ '^[A-HJKMNP-Z2-9]{8}$') then raise exception 'pin mancanti';end if;
 if (select count(distinct pin) from pins)<>(select count(*) from pins) then raise exception 'pin duplicati';end if;
 if (select md5(string_agg(concat_ws(',',player_id,alias,revision,cycle,status,ticket,save),'|' order by player_id)) from classroom_private.guerra_players where alias<>'3B-03')<>(select v from fp) then raise exception 'progressi modificati';end if;
 if jsonb_path_query_first((select v from out where k='rows'),'$.**.pin') is null then raise exception 'pin non nell''elenco docente';end if;
 if has_function_privilege('anon','classroom_private.guerra_new_pin()','execute') then raise exception 'new_pin pubblica';end if;
 if not has_function_privilege('anon','public.guerra_login(jsonb)','execute') then raise exception 'login non accessibile';end if;
 -- Classe chiusa: accesso rifiutato.
 update classroom_private.guerra_sessions set closed_at=now() where code='0123456789ABCDEF';
 if (classroom_private.guerra_login(jsonb_build_object('alias','3B-01','pin',(select pin from pins where alias='3B-01'))))->>'ok'<>'false' then raise exception 'classe chiusa';end if;
 raise notice 'TUTTO OK';
end$$;
