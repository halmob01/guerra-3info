-- Salvataggio della partita sul server (da applicare dopo guerra-classroom-restart.sql).
-- La partita si salva come seed della classe + regole + elenco degli ordini: lo studente la riprende da qualsiasi dispositivo.
-- Ricomincia azzera la partita in corso; l'ultima partita finita resta in ended_save (serve al percorso dopo il gioco).
-- Idempotente; aggiunge solo colonne: progressi esistenti intatti. Il client vecchio (senza save) continua a funzionare.

alter table classroom_private.guerra_players add column if not exists save jsonb check(save is null or pg_column_size(save)<=6144);
alter table classroom_private.guerra_players add column if not exists ended_save jsonb check(ended_save is null or pg_column_size(ended_save)<=6144);

-- Forma del salvataggio: {"rules":1|2,"commands":[{"ids":["a","b"],"decision":null|"x"}, ...]} con un comando per turno giocato.
-- Il server controlla la forma, non la legalità delle mosse: il gioco rigioca i comandi con il motore e scarta un salvataggio non valido.
create or replace function classroom_private.guerra_valid_save(p_save jsonb,p_cycle integer) returns boolean
language sql immutable set search_path='' as $$
 select jsonb_typeof(p_save)='object'
  and coalesce(p_save->>'rules','') in ('1','2')
  and jsonb_typeof(p_save->'commands')='array'
  and jsonb_array_length(p_save->'commands')=p_cycle
  and not exists(select 1 from jsonb_array_elements(p_save->'commands') c
   where jsonb_typeof(c)<>'object' or jsonb_typeof(c->'ids')<>'array' or jsonb_array_length(c->'ids')<>2
   or exists(select 1 from jsonb_array_elements(c->'ids') i where jsonb_typeof(i)<>'string' or i#>>'{}' !~ '^[a-z-]{1,24}$')
   or not (jsonb_typeof(c->'decision') in ('null','string')) or coalesce(c->>'decision','x') !~ '^[a-z-]{1,24}$');
$$;
revoke all on function classroom_private.guerra_valid_save(jsonb,integer) from public,anon,authenticated;

create or replace function classroom_private.guerra_student(p_game text,p_version integer,p_op text,p_data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s classroom_private.guerra_sessions%rowtype; p classroom_private.guerra_players%rowtype;
 digest bytea; alias_text text; rev integer; cyc integer; pts integer; stat text; sv jsonb;
begin
 if auth.uid() is not null or p_game is distinct from 'guerra-totale' or p_version is null or p_data is null or jsonb_typeof(p_data)<>'object'
 or pg_column_size(p_data)>6144 or coalesce(p_data->>'code','') !~ '^[A-F0-9]{16}$'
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
  return jsonb_build_object('ok',true,'player',p.player_id,'session',s.id,'seed',s.seed,'revision',p.revision,'cycle',p.cycle,'save',p.save,'endedSave',p.ended_save);
 end if;
 if p.player_id is null then return '{"ok":false,"error":"not-joined"}';end if;
 if p_op='board' then return '{"ok":false,"error":"unauthorized"}';end if;
 if p_op='update' then
  if coalesce(p_data->>'revision','') !~ '^[0-9]{1,5}$' or coalesce(p_data->>'cycle','') !~ '^[0-9]{1,5}$'
   or coalesce(p_data->>'score','') !~ '^[0-9]{1,5}$' then return '{"ok":false,"error":"invalid-progress"}';end if;
  rev:=(p_data->>'revision')::integer;cyc:=(p_data->>'cycle')::integer;pts:=(p_data->>'score')::integer;stat:=p_data->>'status';
  if rev>30000 or cyc>20 or pts<>0 or stat is null or stat not in ('playing','interrupted','ended') then return '{"ok":false,"error":"invalid-progress"}';end if;
  sv:=p_data->'save';
  if sv is not null and not classroom_private.guerra_valid_save(sv,cyc) then return '{"ok":false,"error":"invalid-save"}';end if;
  if rev=p.revision and cyc=p.cycle and pts=p.score and stat=p.status then
   if sv is not null and p.save is distinct from sv then update classroom_private.guerra_players set save=sv where session_id=s.id and player_id=p.player_id;end if;
   return '{"ok":true}';
  end if;
  if rev<=p.revision or cyc<p.cycle or p.status='ended' then return '{"ok":false,"error":"stale-progress"}';end if;
  update classroom_private.guerra_players set revision=rev,cycle=cyc,score=pts,status=stat,save=coalesce(sv,save) where session_id=s.id and player_id=p.player_id;
  return '{"ok":true}';
 end if;
 -- Nuova partita: turno a 0, revisione +1 (i progressi successivi ripartono da qui); la partita lasciata resta in best_cycle e finished.
 if p_op='restart' then
  if p.revision>=30000 or p.restarts>=10000 or p.finished>=10000 then return '{"ok":false,"error":"invalid-progress"}';end if;
  update classroom_private.guerra_players set revision=revision+1,cycle=0,score=0,status='playing',restarts=restarts+1,
   best_cycle=greatest(best_cycle,cycle),finished=finished+(status='ended')::int,
   ended_save=case when status='ended' and save is not null then save else ended_save end,save=null
   where session_id=s.id and player_id=p.player_id returning * into p;
  return jsonb_build_object('ok',true,'revision',p.revision,'restarts',p.restarts);
 end if;
 return '{"ok":false,"error":"invalid-operation"}';
end;$$;
revoke all on function classroom_private.guerra_student(text,integer,text,jsonb) from public,anon,authenticated;
grant execute on function classroom_private.guerra_student(text,integer,text,jsonb) to anon;
