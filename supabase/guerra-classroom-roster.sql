-- Classi e studenti creati dal docente (da applicare dopo guerra-classroom.sql e guerra-owner-activation.sql).
-- Aggiunge la chiave personale degli studenti, l'elenco con la chiave per il docente, le operazioni add-players ed extend.
-- Idempotente: si può eseguire più volte. Non cancella né modifica dati esistenti.

alter table classroom_private.guerra_players add column if not exists ticket uuid unique;

create or replace function classroom_private.guerra_rows(p_session uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('player',player_id,'alias',alias,'revision',revision,'cycle',cycle,'score',score,'status',status,'ticket',ticket) order by alias,player_id),'[]'::jsonb)
 from classroom_private.guerra_players where session_id=p_session;
$$;
revoke all on function classroom_private.guerra_rows(uuid) from public,anon,authenticated;

create or replace function classroom_private.guerra_teacher(p_game text,p_version integer,p_op text,p_data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();s classroom_private.guerra_sessions%rowtype; lab text; days integer; code_text text; seed_value bigint;
 alias_text text; ticket_value uuid; added integer:=0;
begin
 if uid is null or not exists(select 1 from public.classroom_teachers where user_id=uid)
 or p_game is distinct from 'guerra-totale' or p_game !~ '^[a-z][a-z0-9_-]{0,63}$' or p_version is null or p_version<1
 or p_data is null or jsonb_typeof(p_data)<>'object' or pg_column_size(p_data)>4096 then return '{"ok":false,"error":"unauthorized"}';end if;
 if p_op='list' then
  return jsonb_build_object('ok',true,'sessions',coalesce((select jsonb_agg(jsonb_build_object('id',id,'label',label,'code',code,'expires',expires_at,'closed',closed_at,'enrollmentOpen',enrollment_open) order by created_at desc) from (select * from classroom_private.guerra_sessions where teacher_id=uid and game_key=p_game and version=p_version order by created_at desc limit 100) q),'[]'::jsonb));
 end if;
 if p_op='create' then
  lab:=btrim(p_data->>'label');code_text:=p_data->>'code';
  if lab is null or char_length(lab) not between 1 and 80 or lab ~ '[[:cntrl:]]' or coalesce(code_text,'') !~ '^[A-F0-9]{16}$' or coalesce(p_data->>'days','') !~ '^[0-9]{1,2}$' or coalesce(p_data->>'seed','') !~ '^[0-9]{1,10}$' then return '{"ok":false,"error":"invalid-session"}';end if;
  days:=(p_data->>'days')::integer;seed_value:=(p_data->>'seed')::bigint;
  if days not between 1 and 30 or seed_value>4294967295 then return '{"ok":false,"error":"invalid-session"}';end if;
  insert into classroom_private.guerra_sessions(teacher_id,game_key,version,label,code,seed,expires_at) values(uid,p_game,p_version,lab,code_text,seed_value,now()+make_interval(days=>days)) returning * into s;
  return jsonb_build_object('ok',true,'id',s.id);
 end if;
 select * into s from classroom_private.guerra_sessions where id::text=p_data->>'id' and teacher_id=uid and game_key=p_game and version=p_version;
 if not found then return '{"ok":false,"error":"session-unavailable"}';end if;
 if p_op='board' then return jsonb_build_object('ok',true,'rows',classroom_private.guerra_rows(s.id));end if;
 if p_op='pause-enrollment' or p_op='resume-enrollment' then
  if s.closed_at is not null or s.expires_at<=now() then return '{"ok":false,"error":"session-unavailable"}';end if;
  update classroom_private.guerra_sessions set enrollment_open=(p_op='resume-enrollment') where id=s.id and teacher_id=uid and closed_at is null and expires_at>now();
  return '{"ok":true}';
 end if;
 if p_op='remove-player' then
  delete from classroom_private.guerra_players where session_id=s.id and player_id::text=p_data->>'player';
  return '{"ok":true}';
 end if;
 if p_op='delete' then
  if s.closed_at is null and s.expires_at>now() then return '{"ok":false,"error":"close-first"}';end if;
  delete from classroom_private.guerra_sessions where id=s.id and teacher_id=uid;
  return '{"ok":true}';
 end if;
 -- Studenti creati dal docente: ogni studente riceve una chiave personale (uuid v4) che finisce nel suo QR.
 -- Nel database resta l'hash usato dal gioco per riconoscerlo e la chiave in chiaro, leggibile solo dal docente proprietario.
 if p_op='add-players' then
  if s.closed_at is not null or s.expires_at<=now() then return '{"ok":false,"error":"session-unavailable"}';end if;
  if jsonb_typeof(p_data->'aliases')<>'array' or jsonb_array_length(p_data->'aliases') not between 1 and 60 then return '{"ok":false,"error":"invalid-players"}';end if;
  for alias_text in select btrim(value) from jsonb_array_elements_text(p_data->'aliases') loop
   if alias_text is null or char_length(alias_text) not between 1 and 24 or alias_text ~ '[[:cntrl:]]' then return '{"ok":false,"error":"invalid-alias"}';end if;
   if exists(select 1 from classroom_private.guerra_players where session_id=s.id and alias=alias_text) then continue;end if;
   if (select count(*) from classroom_private.guerra_players where session_id=s.id)>=60 then return '{"ok":false,"error":"class-full"}';end if;
   ticket_value:=gen_random_uuid();
   insert into classroom_private.guerra_players(session_id,secret_hash,alias,ticket) values(s.id,pg_catalog.sha256(pg_catalog.convert_to(ticket_value::text,'UTF8')),alias_text,ticket_value);
   added:=added+1;
  end loop;
  return jsonb_build_object('ok',true,'added',added,'rows',classroom_private.guerra_rows(s.id));
 end if;
 if p_op='extend' then
  if s.closed_at is not null then return '{"ok":false,"error":"session-unavailable"}';end if;
  update classroom_private.guerra_sessions set expires_at=now()+make_interval(days=>30) where id=s.id and teacher_id=uid;
  return '{"ok":true}';
 end if;
 if p_op='close' then update classroom_private.guerra_sessions set closed_at=coalesce(closed_at,now()) where id=s.id;return '{"ok":true}';end if;
 return '{"ok":false,"error":"invalid-operation"}';
end;$$;
revoke all on function classroom_private.guerra_teacher(text,integer,text,jsonb) from public,anon,authenticated;
grant execute on function classroom_private.guerra_teacher(text,integer,text,jsonb) to authenticated;
