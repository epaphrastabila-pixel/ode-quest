-- ODE Quest: Explorer accounts (email + password) with a cloud save of each student's progress.
-- Run AFTER schema.sql: Supabase dashboard → SQL Editor → New query → paste this whole file → Run. Safe to re-run.
--
-- Security model (same as schema.sql): Row Level Security is ON with NO policies, so the browser can never read or
-- write the table directly. Everything goes through the SECURITY DEFINER functions below, which only ever touch the
-- caller's own row (auth.uid()) and refuse anonymous (guest) sessions.

create table if not exists public.progress (
  id          uuid primary key references auth.users (id) on delete cascade,
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);
alter table public.progress enable row level security;

-- is the caller a real (email) account, not an anonymous guest device?
create or replace function public._is_account() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false;
$$;

-- the signed-in student's saved progress (null when there is none yet)
create or replace function public.load_progress() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public._is_account() then raise exception 'Sign in to use your cloud save'; end if;
  select data into r from public.progress where id = auth.uid();
  return r;
end;
$$;

-- replace the signed-in student's saved progress (the game merges before saving, so nothing earned is lost)
create or replace function public.save_progress(p_data jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public._is_account() then raise exception 'Sign in to use your cloud save'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'Progress must be an object'; end if;
  if pg_column_size(p_data) > 1000000 then raise exception 'Progress is too large'; end if;
  insert into public.progress (id, data, updated_at) values (auth.uid(), p_data, now())
  on conflict (id) do update set data = excluded.data, updated_at = now();
  return jsonb_build_object('ok', true);
end;
$$;

-- move the leaderboard entry and duel history of this device's anonymous (guest) account into the account that just
-- signed in. Only an anonymous account's entry can be moved; its id is never shown by any API, so only the device that
-- owned it knows it.
create or replace function public.claim_player(p_old uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); o public.players;
begin
  if not public._is_account() then raise exception 'Sign in to use your cloud save'; end if;
  if p_old is null or p_old = uid then return jsonb_build_object('ok', true, 'claimed', false); end if;
  if not exists (select 1 from auth.users where id = p_old and is_anonymous) then return jsonb_build_object('ok', true, 'claimed', false); end if;
  select * into o from public.players where id = p_old for update;
  if not found then return jsonb_build_object('ok', true, 'claimed', false); end if;
  if exists (select 1 from public.players where id = uid) then
    update public.players n set xp = greatest(n.xp, o.xp), stars = greatest(n.stars, o.stars),
      duels_played = n.duels_played + o.duels_played, duels_won = n.duels_won + o.duels_won, updated_at = now() where n.id = uid;
  else
    insert into public.players (id, name, class_code, xp, stars, duels_played, duels_won)
    values (uid, o.name, o.class_code, o.xp, o.stars, o.duels_played, o.duels_won);
  end if;
  update public.duels set host = uid where host = p_old;
  update public.duels set guest = uid where guest = p_old;
  delete from public.players where id = p_old;
  return jsonb_build_object('ok', true, 'claimed', true);
end;
$$;

revoke execute on function public._is_account() from public, anon;
revoke execute on function public.load_progress(), public.save_progress(jsonb), public.claim_player(uuid) from public, anon;
grant execute on function public._is_account(), public.load_progress(), public.save_progress(jsonb), public.claim_player(uuid) to authenticated;

notify pgrst, 'reload schema';
