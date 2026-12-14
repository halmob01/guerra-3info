-- Accesso dello studente con codice e PIN (da applicare dopo guerra-percorso.sql).
-- Ogni studente creato dal docente riceve un PIN di 8 caratteri (lettere e cifre senza 0, O, 1, I, L), unico in tutto il database.
-- Con codice studente + PIN la funzione restituisce classe e chiave personale: lo studente rientra come con il proprio link o QR.
-- Idempotente: aggiunge una colonna e assegna il PIN solo a chi non lo ha. Non modifica progressi, risposte o salvataggi.

alter table classroom_private.guerra_players add column if not exists pin text unique check(pin ~ '^[A-HJKMNP-Z2-9]{8}$');

create or replace function classroom_private.guerra_new_pin() returns text
language plpgsql volatile security invoker set search_path='' as $$
declare alphabet constant text:='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea; out text;
begin
 loop
  b:=pg_catalog.uuid_send(gen_random_uuid());out:='';
  for i in 0..7 loop out:=out||substr(alphabet,1+(get_byte(b,i)%31),1);end loop;
  exit when not exists(select 1 from classroom_private.guerra_players where pin=out);
 end loop;
 return out;
end;$$;
revoke all on function classroom_private.guerra_new_pin() from public,anon,authenticated;

-- Studenti aggiunti in seguito dal docente: PIN assegnato all'inserimento.
create or replace function classroom_private.guerra_pin_trigger() returns trigger
language plpgsql security invoker set search_path='' as $$
begin if new.ticket is not null and new.pin is null then new.pin:=classroom_private.guerra_new_pin();end if;return new;end;$$;
revoke all on function classroom_private.guerra_pin_trigger() from public,anon,authenticated;
drop trigger if exists guerra_players_pin on classroom_private.guerra_players;
create trigger guerra_players_pin before insert on classroom_private.guerra_players for each row execute function classroom_private.guerra_pin_trigger();

-- Studenti già presenti.
do $$declare r record;begin
 for r in select session_id,player_id from classroom_private.guerra_players where ticket is not null and pin is null loop
  update classroom_private.guerra_players set pin=classroom_private.guerra_new_pin() where session_id=r.session_id and player_id=r.player_id;
 end loop;
end$$;

-- Elenco del docente: come prima, con il PIN.
create or replace function classroom_private.guerra_rows(p_session uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('player',player_id,'alias',alias,'revision',revision,'cycle',cycle,'score',score,'status',status,'ticket',ticket,'pin',pin,'restarts',restarts,'bestCycle',greatest(best_cycle,cycle),'finished',finished+(status='ended')::int) order by alias,player_id),'[]'::jsonb)
 from classroom_private.guerra_players where session_id=p_session;
$$;
revoke all on function classroom_private.guerra_rows(uuid) from public,anon,authenticated;

-- Accesso: codice studente (come scritto dal docente, maiuscole indifferenti) e PIN (trattini e spazi ignorati).
-- Errore unico per codice sbagliato, PIN sbagliato o classe chiusa, così non si scopre quale dei due è giusto.
create or replace function classroom_private.guerra_login(p_data jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare pin_text text; alias_text text; r record;
begin
 if auth.uid() is not null or p_data is null or jsonb_typeof(p_data)<>'object' or pg_column_size(p_data)>512 then return '{"ok":false,"error":"invalid-request"}';end if;
 pin_text:=upper(regexp_replace(coalesce(p_data->>'pin',''),'[\s-]','','g'));alias_text:=btrim(coalesce(p_data->>'alias',''));
 if pin_text !~ '^[A-HJKMNP-Z2-9]{8}$' or char_length(alias_text) not between 1 and 24 then return '{"ok":false,"error":"login-failed"}';end if;
 select s.code,p.alias,p.ticket into r from classroom_private.guerra_players p join classroom_private.guerra_sessions s on s.id=p.session_id
  where p.pin=pin_text and lower(p.alias)=lower(alias_text) and s.closed_at is null and s.expires_at>now();
 if not found or r.ticket is null then return '{"ok":false,"error":"login-failed"}';end if;
 return jsonb_build_object('ok',true,'code',r.code,'alias',r.alias,'secret',r.ticket);
end;$$;
revoke all on function classroom_private.guerra_login(jsonb) from public,anon,authenticated;
grant execute on function classroom_private.guerra_login(jsonb) to anon;
create or replace function public.guerra_login(p_data jsonb)
returns jsonb language sql security invoker set search_path='' as $$select classroom_private.guerra_login(p_data);$$;
revoke all on function public.guerra_login(jsonb) from public,anon,authenticated;
grant execute on function public.guerra_login(jsonb) to anon;
