create table classroom_private.guerra_sessions (
 id uuid primary key default gen_random_uuid(),
 teacher_id uuid not null references auth.users(id) on delete cascade,
 game_key text not null, version integer not null check(version>0),
 label text not null check(char_length(label) between 1 and 80),
 code text not null unique check(code ~ '^[A-F0-9]{16}$'),
 seed bigint not null check(seed between 0 and 4294967295),
 created_at timestamptz not null default now(), expires_at timestamptz not null,
 closed_at timestamptz,
 enrollment_open boolean not null default true
);
create table classroom_private.guerra_players (
 session_id uuid not null references classroom_private.guerra_sessions(id) on delete cascade,
 player_id uuid not null default gen_random_uuid(),
 secret_hash bytea not null check(octet_length(secret_hash)=32),
 alias text not null check(char_length(alias) between 1 and 24),
 revision integer not null default 0 check(revision between 0 and 30000),
 cycle integer not null default 0 check(cycle between 0 and 10000),
 score integer not null default 0 check(score between 0 and 10000),
 status text not null default 'joined' check(status in ('joined','playing','interrupted','ended')),
 primary key(session_id,player_id),unique(session_id,secret_hash)
);
alter table classroom_private.guerra_sessions enable row level security;
alter table classroom_private.guerra_players enable row level security;
revoke all on classroom_private.guerra_sessions,classroom_private.guerra_players from public,anon,authenticated;

create function classroom_private.guerra_rows(p_session uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('player',player_id,'alias',alias,'revision',revision,'cycle',cycle,'score',score,'status',status) order by cycle desc,score desc,player_id),'[]'::jsonb)
 from classroom_private.guerra_players where session_id=p_session;
$$;
revoke all on function classroom_private.guerra_rows(uuid) from public,anon,authenticated;

create function classroom_private.guerra_student(p_game text,p_version integer,p_op text,p_data jsonb)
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
  return jsonb_build_object('ok',true,'player',p.player_id,'session',s.id,'seed',s.seed,'revision',p.revision);
 end if;
 if p.player_id is null then return '{"ok":false,"error":"not-joined"}';end if;
 if p_op='board' then return '{"ok":false,"error":"unauthorized"}';end if;
 if p_op='update' then
  if coalesce(p_data->>'revision','') !~ '^[0-9]{1,5}$' or coalesce(p_data->>'cycle','') !~ '^[0-9]{1,5}$'
   or coalesce(p_data->>'score','') !~ '^[0-9]{1,5}$' then return '{"ok":false,"error":"invalid-progress"}';end if;
  rev:=(p_data->>'revision')::integer;cyc:=(p_data->>'cycle')::integer;pts:=(p_data->>'score')::integer;stat:=p_data->>'status';
  if (p_game='feudo-campaign' and p_version=8 and (cyc>300 or pts>1000)) or rev>30000 or cyc>20 or pts<>0 or stat is null or stat not in ('playing','interrupted','ended') then return '{"ok":false,"error":"invalid-progress"}';end if;
  if rev=p.revision and cyc=p.cycle and pts=p.score and stat=p.status then return '{"ok":true}';end if;
  if rev<=p.revision or cyc<p.cycle or p.status='ended' then return '{"ok":false,"error":"stale-progress"}';end if;
  update classroom_private.guerra_players set revision=rev,cycle=cyc,score=pts,status=stat where session_id=s.id and player_id=p.player_id;
  return '{"ok":true}';
 end if;
 return '{"ok":false,"error":"invalid-operation"}';
end;$$;

create function classroom_private.guerra_teacher(p_game text,p_version integer,p_op text,p_data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();s classroom_private.guerra_sessions%rowtype; lab text; days integer; code_text text; seed_value bigint;
begin
 if uid is null or not exists(select 1 from public.classroom_teachers where user_id=uid)
 or p_game is distinct from 'guerra-totale' or p_game !~ '^[a-z][a-z0-9_-]{0,63}$' or p_version is null or p_version<1
 or p_data is null or jsonb_typeof(p_data)<>'object' or pg_column_size(p_data)>2048 then return '{"ok":false,"error":"unauthorized"}';end if;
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
 if p_op='close' then update classroom_private.guerra_sessions set closed_at=coalesce(closed_at,now()) where id=s.id;return '{"ok":true}';end if;
 return '{"ok":false,"error":"invalid-operation"}';
end;$$;
revoke all on function classroom_private.guerra_student(text,integer,text,jsonb),classroom_private.guerra_teacher(text,integer,text,jsonb) from public,anon,authenticated;
grant execute on function classroom_private.guerra_student(text,integer,text,jsonb) to anon;
grant execute on function classroom_private.guerra_teacher(text,integer,text,jsonb) to authenticated;
create function public.guerra_student(p_game text,p_version integer,p_op text,p_data jsonb)
returns jsonb language sql security invoker set search_path='' as $$select classroom_private.guerra_student(p_game,p_version,p_op,p_data);$$;
create function public.guerra_teacher(p_game text,p_version integer,p_op text,p_data jsonb)
returns jsonb language sql security invoker set search_path='' as $$select classroom_private.guerra_teacher(p_game,p_version,p_op,p_data);$$;
revoke all on function public.guerra_student(text,integer,text,jsonb),public.guerra_teacher(text,integer,text,jsonb) from public,anon,authenticated;
grant execute on function public.guerra_student(text,integer,text,jsonb) to anon;
grant execute on function public.guerra_teacher(text,integer,text,jsonb) to authenticated;
