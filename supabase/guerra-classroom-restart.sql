-- Ricomincia in modalità classe (da applicare dopo guerra-classroom.sql e guerra-classroom-roster.sql).
-- Lo studente può azzerare la propria partita: il turno torna a 0, la revisione continua a crescere
-- (così i salvataggi vecchi restano rifiutati). I progressi delle partite precedenti non si perdono:
-- restano il turno più alto raggiunto (best_cycle), le partite finite (finished) e il numero di ripartenze (restarts).
-- Idempotente: si può eseguire più volte. Aggiunge solo colonne: non cancella né modifica i progressi esistenti.

alter table classroom_private.guerra_players add column if not exists restarts integer not null default 0 check(restarts between 0 and 10000);
alter table classroom_private.guerra_players add column if not exists best_cycle integer not null default 0 check(best_cycle between 0 and 10000);
alter table classroom_private.guerra_players add column if not exists finished integer not null default 0 check(finished between 0 and 10000);

create or replace function classroom_private.guerra_rows(p_session uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('player',player_id,'alias',alias,'revision',revision,'cycle',cycle,'score',score,'status',status,'ticket',ticket,'restarts',restarts,'bestCycle',greatest(best_cycle,cycle),'finished',finished+(status='ended')::int) order by alias,player_id),'[]'::jsonb)
 from classroom_private.guerra_players where session_id=p_session;
$$;
revoke all on function classroom_private.guerra_rows(uuid) from public,anon,authenticated;

create or replace function classroom_private.guerra_student(p_game text,p_version integer,p_op text,p_data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s classroom_private.guerra_sessions%rowtype; p classroom_private.guerra_players%rowtype;
 digest bytea; alias_text text; rev integer; cyc integer; pts integer; stat text;
begin
 if auth.uid() is not null or p_game is distinct from 'guerra-totale' or p_version is null or p_data is null or jsonb_typeof(p_data)<>'object'
 or pg_column_size(p_data)>2048 or coalesce(p_data->>'code','') !~ '^[A-F0-9]{16}$'
 or coalesce(p_data->>'secret','') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
 return '{"ok":false,"error":"invalid-request"}'; end if;
 digest:=pg_catalog.sha256(pg_catalog.convert_to(p_data->>'secret','UTF8'));
 select * into s from classroom_private.guerra_sessions where code=p_data->>'code' and game_key=p_game and version=p_version for update;
 if not found or s.closed_at is not null or s.expires_at<=now() then return '{"ok":false,"error":"session-unavailable"}';end if;
 select * into p from classroom_private.guerra_players where session_id=s.id and secret_hash=digest;
 if p_op='join' then
  alias_text:=btrim(p_data->>'alias');
  if alias_text is null or char_length(alias_text) not between 1 and 24 or alias_text ~ '[[:cntrl:]]' then return '{"ok":false,"error":"invalid-alias"}';end if;
  if p.player_id is not null and p.alias<>alias_text then return '{"ok":false,"error":"identity-conflict"}';end if;
  if p.player_id is null then
   if not s.enrollment_open then return '{"ok":false,"error":"enrollment-paused"}';end if;
   if (select count(*) from classroom_private.guerra_players where session_id=s.id)>=60 then return '{"ok":false,"error":"class-full"}';end if;
   insert into classroom_private.guerra_players(session_id,secret_hash,alias) values(s.id,digest,alias_text) returning * into p;
  end if;
  return jsonb_build_object('ok',true,'player',p.player_id,'session',s.id,'seed',s.seed,'revision',p.revision,'cycle',p.cycle);
 end if;
 if p.player_id is null then return '{"ok":false,"error":"not-joined"}';end if;
 if p_op='board' then return '{"ok":false,"error":"unauthorized"}';end if;
 if p_op='update' then
  if coalesce(p_data->>'revision','') !~ '^[0-9]{1,5}$' or coalesce(p_data->>'cycle','') !~ '^[0-9]{1,5}$'
   or coalesce(p_data->>'score','') !~ '^[0-9]{1,5}$' then return '{"ok":false,"error":"invalid-progress"}';end if;
  rev:=(p_data->>'revision')::integer;cyc:=(p_data->>'cycle')::integer;pts:=(p_data->>'score')::integer;stat:=p_data->>'status';
  if rev>30000 or cyc>20 or pts<>0 or stat is null or stat not in ('playing','interrupted','ended') then return '{"ok":false,"error":"invalid-progress"}';end if;
  if rev=p.revision and cyc=p.cycle and pts=p.score and stat=p.status then return '{"ok":true}';end if;
  if rev<=p.revision or cyc<p.cycle or p.status='ended' then return '{"ok":false,"error":"stale-progress"}';end if;
  update classroom_private.guerra_players set revision=rev,cycle=cyc,score=pts,status=stat where session_id=s.id and player_id=p.player_id;
  return '{"ok":true}';
 end if;
 -- Nuova partita: turno a 0, revisione +1 (i progressi successivi ripartono da qui); la partita lasciata resta in best_cycle e finished.
 if p_op='restart' then
  if p.revision>=30000 or p.restarts>=10000 or p.finished>=10000 then return '{"ok":false,"error":"invalid-progress"}';end if;
  update classroom_private.guerra_players set revision=revision+1,cycle=0,score=0,status='playing',restarts=restarts+1,
   best_cycle=greatest(best_cycle,cycle),finished=finished+(status='ended')::int
   where session_id=s.id and player_id=p.player_id returning * into p;
  return jsonb_build_object('ok',true,'revision',p.revision,'restarts',p.restarts);
 end if;
 return '{"ok":false,"error":"invalid-operation"}';
end;$$;
revoke all on function classroom_private.guerra_student(text,integer,text,jsonb) from public,anon,authenticated;
grant execute on function classroom_private.guerra_student(text,integer,text,jsonb) to anon;
