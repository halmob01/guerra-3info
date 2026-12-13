-- Percorso dopo la partita (docs/PERCORSO.md). Da applicare dopo guerra-classroom-save.sql.
-- Tabelle nuove e isolate: non modifica sessioni, studenti né progressi del gioco. Idempotente.
-- Lo studente salva risposte e tempi per tappa con il codice della classe e la sua chiave (come nel gioco).
-- Il docente proprietario della classe legge tutto e scrive voto e commento sulle risposte aperte; lo studente vede solo il commento.
-- Le domande chiuse sono formative: la correzione avviene nel browser e il risultato arriva qui come informazione, non come voto.

create table if not exists classroom_private.guerra_answers (
 session_id uuid not null, player_id uuid not null,
 item text not null check(item ~ '^[A-Z][0-9]\.[0-9]{1,2}$|^R[1-4]$'),
 stage smallint not null check(stage between 1 and 5),
 answer jsonb not null check(pg_column_size(answer)<=12000),
 correct boolean, attempts smallint not null default 0 check(attempts between 0 and 999),
 solution_seen boolean not null default false,
 updated_at timestamptz not null default now(),
 primary key(session_id,player_id,item),
 foreign key(session_id,player_id) references classroom_private.guerra_players(session_id,player_id) on delete cascade
);
create table if not exists classroom_private.guerra_stages (
 session_id uuid not null, player_id uuid not null,
 stage smallint not null check(stage between 1 and 5),
 seconds integer not null default 0 check(seconds between 0 and 36000),
 done boolean not null default false,
 primary key(session_id,player_id,stage),
 foreign key(session_id,player_id) references classroom_private.guerra_players(session_id,player_id) on delete cascade
);
create table if not exists classroom_private.guerra_grades (
 session_id uuid not null, player_id uuid not null,
 item text not null check(item ~ '^R[1-4]$'),
 grade text check(grade is null or char_length(grade) between 1 and 12),
 comment text check(comment is null or char_length(comment)<=1500),
 updated_at timestamptz not null default now(),
 primary key(session_id,player_id,item),
 foreign key(session_id,player_id) references classroom_private.guerra_players(session_id,player_id) on delete cascade
);
alter table classroom_private.guerra_answers enable row level security;
alter table classroom_private.guerra_stages enable row level security;
alter table classroom_private.guerra_grades enable row level security;
revoke all on classroom_private.guerra_answers,classroom_private.guerra_stages,classroom_private.guerra_grades from public,anon,authenticated;

create or replace function classroom_private.guerra_percorso_student(p_op text,p_data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s classroom_private.guerra_sessions%rowtype; p classroom_private.guerra_players%rowtype; digest bytea; st integer; d integer;
begin
 if auth.uid() is not null or p_data is null or jsonb_typeof(p_data)<>'object' or pg_column_size(p_data)>14000
 or coalesce(p_data->>'code','') !~ '^[A-F0-9]{16}$'
 or coalesce(p_data->>'secret','') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
  return '{"ok":false,"error":"invalid-request"}';end if;
 digest:=pg_catalog.sha256(pg_catalog.convert_to(p_data->>'secret','UTF8'));
 select * into s from classroom_private.guerra_sessions where code=p_data->>'code' and game_key='guerra-totale';
 if not found or s.closed_at is not null or s.expires_at<=now() then return '{"ok":false,"error":"session-unavailable"}';end if;
 select * into p from classroom_private.guerra_players where session_id=s.id and secret_hash=digest;
 if p.player_id is null then return '{"ok":false,"error":"not-joined"}';end if;
 if p_op='load' then
  return jsonb_build_object('ok',true,'alias',p.alias,'seed',s.seed,'save',p.save,'endedSave',p.ended_save,
   'answers',coalesce((select jsonb_object_agg(item,jsonb_build_object('answer',answer,'correct',correct,'attempts',attempts,'solutionSeen',solution_seen))
     from classroom_private.guerra_answers where session_id=s.id and player_id=p.player_id),'{}'::jsonb),
   'stages',coalesce((select jsonb_object_agg(stage::text,jsonb_build_object('seconds',seconds,'done',done))
     from classroom_private.guerra_stages where session_id=s.id and player_id=p.player_id),'{}'::jsonb),
   'comments',coalesce((select jsonb_object_agg(item,comment) from classroom_private.guerra_grades
     where session_id=s.id and player_id=p.player_id and comment is not null),'{}'::jsonb));
 end if;
 if p_op='answer' then
  if coalesce(p_data->>'item','') !~ '^[A-Z][0-9]\.[0-9]{1,2}$|^R[1-4]$' or coalesce(p_data->>'stage','') !~ '^[1-5]$'
   or p_data->'answer' is null or pg_column_size(p_data->'answer')>12000
   or coalesce(p_data->>'attempts','0') !~ '^[0-9]{1,3}$' or jsonb_typeof(coalesce(p_data->'solutionSeen','false'::jsonb))<>'boolean'
   or jsonb_typeof(coalesce(p_data->'correct','null'::jsonb)) not in ('boolean','null') then return '{"ok":false,"error":"invalid-answer"}';end if;
  if (p_data->>'item') ~ '^R' and (jsonb_typeof(p_data->'answer')<>'string' or char_length(p_data->>'answer')>4000) then return '{"ok":false,"error":"invalid-answer"}';end if;
  insert into classroom_private.guerra_answers(session_id,player_id,item,stage,answer,correct,attempts,solution_seen,updated_at)
  values(s.id,p.player_id,p_data->>'item',(p_data->>'stage')::smallint,p_data->'answer',(p_data->>'correct')::boolean,
   coalesce((p_data->>'attempts')::smallint,0),coalesce((p_data->>'solutionSeen')::boolean,false),now())
  on conflict(session_id,player_id,item) do update set answer=excluded.answer,correct=excluded.correct,
   attempts=greatest(classroom_private.guerra_answers.attempts,excluded.attempts),
   solution_seen=classroom_private.guerra_answers.solution_seen or excluded.solution_seen,updated_at=now();
  return '{"ok":true}';
 end if;
 -- Tempo passato in una tappa: il browser invia l'incremento (al massimo 15 minuti per invio), done quando la tappa è finita.
 if p_op='stage' then
  if coalesce(p_data->>'stage','') !~ '^[1-5]$' or coalesce(p_data->>'seconds','') !~ '^[0-9]{1,4}$'
   or jsonb_typeof(coalesce(p_data->'done','false'::jsonb))<>'boolean' then return '{"ok":false,"error":"invalid-stage"}';end if;
  st:=(p_data->>'stage')::integer;d:=least((p_data->>'seconds')::integer,900);
  insert into classroom_private.guerra_stages(session_id,player_id,stage,seconds,done) values(s.id,p.player_id,st,d,coalesce((p_data->>'done')::boolean,false))
  on conflict(session_id,player_id,stage) do update set seconds=least(36000,classroom_private.guerra_stages.seconds+excluded.seconds),
   done=classroom_private.guerra_stages.done or excluded.done;
  return '{"ok":true}';
 end if;
 return '{"ok":false,"error":"invalid-operation"}';
end;$$;

create or replace function classroom_private.guerra_percorso_teacher(p_op text,p_data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); s classroom_private.guerra_sessions%rowtype; pid uuid;
begin
 if uid is null or not exists(select 1 from public.classroom_teachers where user_id=uid)
 or p_data is null or jsonb_typeof(p_data)<>'object' or pg_column_size(p_data)>8192
 or coalesce(p_data->>'id','') !~ '^[0-9a-f-]{36}$' then return '{"ok":false,"error":"unauthorized"}';end if;
 select * into s from classroom_private.guerra_sessions where id=(p_data->>'id')::uuid and teacher_id=uid and game_key='guerra-totale';
 if not found then return '{"ok":false,"error":"unauthorized"}';end if;
 if p_op='answers' then
  return jsonb_build_object('ok',true,'rows',coalesce((select jsonb_agg(jsonb_build_object('player',p.player_id,'alias',p.alias,
   'answers',coalesce((select jsonb_object_agg(a.item,jsonb_build_object('stage',a.stage,'answer',a.answer,'correct',a.correct,'attempts',a.attempts,'solutionSeen',a.solution_seen,'at',a.updated_at))
     from classroom_private.guerra_answers a where a.session_id=s.id and a.player_id=p.player_id),'{}'::jsonb),
   'stages',coalesce((select jsonb_object_agg(g.stage::text,jsonb_build_object('seconds',g.seconds,'done',g.done))
     from classroom_private.guerra_stages g where g.session_id=s.id and g.player_id=p.player_id),'{}'::jsonb),
   'grades',coalesce((select jsonb_object_agg(r.item,jsonb_build_object('grade',r.grade,'comment',r.comment))
     from classroom_private.guerra_grades r where r.session_id=s.id and r.player_id=p.player_id),'{}'::jsonb)) order by p.alias,p.player_id)
   from classroom_private.guerra_players p where p.session_id=s.id),'[]'::jsonb));
 end if;
 if p_op='grade' then
  if coalesce(p_data->>'player','') !~ '^[0-9a-f-]{36}$' or coalesce(p_data->>'item','') !~ '^R[1-4]$'
   or char_length(coalesce(p_data->>'grade',''))>12 or char_length(coalesce(p_data->>'comment',''))>1500 then return '{"ok":false,"error":"invalid-grade"}';end if;
  select player_id into pid from classroom_private.guerra_players where session_id=s.id and player_id=(p_data->>'player')::uuid;
  if pid is null then return '{"ok":false,"error":"unauthorized"}';end if;
  insert into classroom_private.guerra_grades(session_id,player_id,item,grade,comment,updated_at)
  values(s.id,pid,p_data->>'item',nullif(btrim(p_data->>'grade'),''),nullif(btrim(p_data->>'comment'),''),now())
  on conflict(session_id,player_id,item) do update set grade=excluded.grade,comment=excluded.comment,updated_at=now();
  return '{"ok":true}';
 end if;
 return '{"ok":false,"error":"invalid-operation"}';
end;$$;

revoke all on function classroom_private.guerra_percorso_student(text,jsonb),classroom_private.guerra_percorso_teacher(text,jsonb) from public,anon,authenticated;
grant execute on function classroom_private.guerra_percorso_student(text,jsonb) to anon;
grant execute on function classroom_private.guerra_percorso_teacher(text,jsonb) to authenticated;
create or replace function public.guerra_percorso_student(p_op text,p_data jsonb)
returns jsonb language sql security invoker set search_path='' as $$select classroom_private.guerra_percorso_student(p_op,p_data);$$;
create or replace function public.guerra_percorso_teacher(p_op text,p_data jsonb)
returns jsonb language sql security invoker set search_path='' as $$select classroom_private.guerra_percorso_teacher(p_op,p_data);$$;
revoke all on function public.guerra_percorso_student(text,jsonb),public.guerra_percorso_teacher(text,jsonb) from public,anon,authenticated;
grant execute on function public.guerra_percorso_student(text,jsonb) to anon;
grant execute on function public.guerra_percorso_teacher(text,jsonb) to authenticated;
