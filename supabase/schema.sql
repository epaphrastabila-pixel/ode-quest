-- ODE Quest: online features (class leaderboard + 1v1 duels) for Supabase.
-- Run this whole file once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- Then enable Authentication → Sign In / Providers → "Allow anonymous sign-ins".
--
-- Security model: the tables have Row Level Security switched ON with NO policies, so the browser can never
-- read or write them directly. Everything goes through the SECURITY DEFINER functions below, which check
-- auth.uid() (every player gets an anonymous Supabase account automatically) and validate every value.
-- Safe to re-run: it only creates what is missing and replaces the functions.

create table if not exists public.players (
  id            uuid primary key references auth.users (id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 24),
  class_code    text not null default '' check (char_length(class_code) <= 24),
  xp            integer not null default 0 check (xp >= 0),
  stars         integer not null default 0 check (stars >= 0),
  duels_played  integer not null default 0,
  duels_won     integer not null default 0,
  updated_at    timestamptz not null default now()
);
create index if not exists players_class_xp on public.players (class_code, xp desc);

create table if not exists public.duels (
  code            text primary key,
  host            uuid not null references public.players (id) on delete cascade,
  guest           uuid references public.players (id) on delete cascade,
  world           text not null check (char_length(world) <= 16),
  seed            integer not null,
  rounds          integer not null default 5 check (rounds between 3 and 10),
  status          text not null default 'waiting' check (status in ('waiting', 'active', 'finished')),
  host_score      integer not null default 0,
  guest_score     integer not null default 0,
  host_answered   integer not null default 0,
  guest_answered  integer not null default 0,
  host_ms         integer not null default 0,
  guest_ms        integer not null default 0,
  created_at      timestamptz not null default now()
);

alter table public.players enable row level security;
alter table public.duels   enable row level security;
revoke all on public.players, public.duels from anon, authenticated;

-- ---------- internal helper: a duel as JSON, from the caller's point of view ----------
create or replace function public._duel_json(p_code text)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'code', d.code, 'world', d.world, 'seed', d.seed, 'rounds', d.rounds, 'status', d.status,
    'you', case when d.host = auth.uid() then 'host' else 'guest' end,
    'host', json_build_object('name', h.name, 'score', d.host_score, 'answered', d.host_answered, 'ms', d.host_ms),
    'guest', case when d.guest is null then null
                  else json_build_object('name', g.name, 'score', d.guest_score, 'answered', d.guest_answered, 'ms', d.guest_ms) end)
  from public.duels d
  join public.players h on h.id = d.host
  left join public.players g on g.id = d.guest
  where d.code = p_code;
$$;

-- ---------- save my name, class and progress ----------
create or replace function public.save_player(p_name text, p_class text, p_xp integer, p_stars integer)
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  nm  text := left(btrim(coalesce(p_name, '')), 24);
  cls text := left(upper(btrim(coalesce(p_class, ''))), 24);
begin
  if uid is null then raise exception 'Not signed in'; end if;
  if nm = '' then raise exception 'Please enter a name'; end if;
  insert into public.players (id, name, class_code, xp, stars)
  values (uid, nm, cls, least(greatest(coalesce(p_xp, 0), 0), 1000000), least(greatest(coalesce(p_stars, 0), 0), 10000))
  on conflict (id) do update
    set name = excluded.name, class_code = excluded.class_code, xp = excluded.xp, stars = excluded.stars, updated_at = now();
  return json_build_object('ok', true);
end;
$$;

-- ---------- leaderboard (whole class, or everyone when p_class is empty) ----------
create or replace function public.leaderboard(p_class text, p_limit integer)
returns json language plpgsql stable security definer set search_path = public as $$
declare cls text := upper(btrim(coalesce(p_class, '')));
begin
  return (
    select coalesce(json_agg(t), '[]'::json) from (
      select p.name, p.xp, p.stars, p.duels_won, p.duels_played, (p.id = auth.uid()) as me
      from public.players p
      where cls = '' or p.class_code = cls
      order by p.xp desc, p.stars desc, p.updated_at asc
      limit least(greatest(coalesce(p_limit, 50), 1), 100)
    ) t);
end;
$$;

-- ---------- duels ----------
create or replace function public.create_duel(p_world text, p_rounds integer)
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  abc text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; -- no 0/O, 1/I/L: easy to read out loud
  c   text;
  tries integer := 0;
begin
  if uid is null then raise exception 'Not signed in'; end if;
  if not exists (select 1 from public.players where id = uid) then raise exception 'Save your name first'; end if;
  delete from public.duels where created_at < now() - interval '1 day';
  loop
    c := '';
    for k in 1..5 loop c := c || substr(abc, 1 + floor(random() * length(abc))::integer, 1); end loop;
    exit when not exists (select 1 from public.duels where code = c);
    tries := tries + 1;
    if tries > 30 then raise exception 'Could not create a duel code, try again'; end if;
  end loop;
  insert into public.duels (code, host, world, seed, rounds)
  values (c, uid, left(coalesce(p_world, 'w1'), 16), floor(random() * 2147483646)::integer + 1,
          least(greatest(coalesce(p_rounds, 5), 3), 10));
  return public._duel_json(c);
end;
$$;

create or replace function public.join_duel(p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  cc  text := upper(btrim(coalesce(p_code, '')));
  d   public.duels;
begin
  if uid is null then raise exception 'Not signed in'; end if;
  if not exists (select 1 from public.players where id = uid) then raise exception 'Save your name first'; end if;
  select * into d from public.duels where code = cc for update;
  if not found then raise exception 'No duel with that code'; end if;
  if d.host = uid or d.guest = uid then return public._duel_json(cc); end if;
  if d.guest is not null then raise exception 'That duel is already full'; end if;
  if d.created_at < now() - interval '1 hour' then raise exception 'That duel code has expired'; end if;
  update public.duels set guest = uid, status = 'active' where code = cc;
  return public._duel_json(cc);
end;
$$;

create or replace function public.duel_state(p_code text)
returns json language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  cc  text := upper(btrim(coalesce(p_code, '')));
begin
  if not exists (select 1 from public.duels where code = cc and (host = uid or guest = uid)) then
    raise exception 'You are not in this duel';
  end if;
  return public._duel_json(cc);
end;
$$;

-- report my progress: score so far, questions answered, total thinking time (ms)
create or replace function public.submit_duel(p_code text, p_score integer, p_answered integer, p_ms integer)
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  cc  text := upper(btrim(coalesce(p_code, '')));
  d   public.duels;
  n   integer;
  s   integer;
  ms  integer := least(greatest(coalesce(p_ms, 0), 0), 86400000);
begin
  select * into d from public.duels where code = cc for update;
  if not found then raise exception 'No duel with that code'; end if;
  if uid is null or (d.host is distinct from uid and d.guest is distinct from uid) then raise exception 'You are not in this duel'; end if;
  if d.status = 'waiting' then raise exception 'Waiting for an opponent'; end if;
  if d.status = 'finished' then return public._duel_json(cc); end if;
  n := least(greatest(coalesce(p_answered, 0), 0), d.rounds);
  s := least(greatest(coalesce(p_score, 0), 0), d.rounds * 150, n * 150);
  if d.host = uid then
    if n >= d.host_answered then update public.duels set host_score = s, host_answered = n, host_ms = ms where code = cc; end if;
  else
    if n >= d.guest_answered then update public.duels set guest_score = s, guest_answered = n, guest_ms = ms where code = cc; end if;
  end if;

  select * into d from public.duels where code = cc;
  if d.host_answered = d.rounds and d.guest_answered = d.rounds then
    update public.duels set status = 'finished' where code = cc;
    update public.players set duels_played = duels_played + 1 where id in (d.host, d.guest);
    if d.host_score > d.guest_score or (d.host_score = d.guest_score and d.host_ms < d.guest_ms) then
      update public.players set duels_won = duels_won + 1 where id = d.host;
    elsif d.guest_score > d.host_score or (d.host_score = d.guest_score and d.guest_ms < d.host_ms) then
      update public.players set duels_won = duels_won + 1 where id = d.guest;
    end if;
  end if;
  return public._duel_json(cc);
end;
$$;

-- only signed-in players (anonymous accounts count) may call the API; the helper is internal
revoke execute on function public._duel_json(text) from public, anon, authenticated;
revoke execute on function public.save_player(text, text, integer, integer), public.leaderboard(text, integer),
  public.create_duel(text, integer), public.join_duel(text), public.duel_state(text),
  public.submit_duel(text, integer, integer, integer) from public, anon;
grant execute on function public.save_player(text, text, integer, integer), public.leaderboard(text, integer),
  public.create_duel(text, integer), public.join_duel(text), public.duel_state(text),
  public.submit_duel(text, integer, integer, integer) to authenticated;

notify pgrst, 'reload schema';
