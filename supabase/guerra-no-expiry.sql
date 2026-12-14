-- Classi senza scadenza (da applicare dopo guerra-login.sql): gli studenti devono poter entrare anche da casa, in qualsiasi momento.
-- Ogni classe, nuova o già esistente, scade il 1° gennaio 2100; anche la proroga del docente la lascia lì.
-- La classe si può sempre chiudere a mano dall'area docenti. Idempotente; non tocca studenti né progressi.
create or replace function classroom_private.guerra_no_expiry() returns trigger
language plpgsql security invoker set search_path='' as $$
begin new.expires_at:='2100-01-01 00:00:00+00'::timestamptz;return new;end;$$;
revoke all on function classroom_private.guerra_no_expiry() from public,anon,authenticated;
drop trigger if exists guerra_sessions_no_expiry on classroom_private.guerra_sessions;
create trigger guerra_sessions_no_expiry before insert or update of expires_at on classroom_private.guerra_sessions
 for each row execute function classroom_private.guerra_no_expiry();
update classroom_private.guerra_sessions set expires_at=expires_at where expires_at<'2100-01-01 00:00:00+00'::timestamptz;
