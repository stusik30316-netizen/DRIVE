create table if not exists public.player_game_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 16),
  best_score integer not null default 0 check (best_score >= 0),
  total_score integer not null default 0 check (total_score >= 0),
  games_played integer not null default 0 check (games_played >= 0),
  wins integer not null default 0 check (wins >= 0),
  selected_reward text not null default 'explorer',
  unlocked_rewards text[] not null default array['explorer'],
  updated_at timestamptz not null default now()
);

alter table public.player_game_profiles enable row level security;

create policy "read own game profile" on public.player_game_profiles
  for select using (auth.uid() = user_id);
create policy "insert own game profile" on public.player_game_profiles
  for insert with check (auth.uid() = user_id);
create policy "update own game profile" on public.player_game_profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.game_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  room_code text not null,
  score integer not null check (score >= 0),
  won boolean not null default false,
  days_survived integer not null check (days_survived between 0 and 7),
  created_at timestamptz not null default now()
);

alter table public.game_results enable row level security;

create policy "read own game results" on public.game_results
  for select using (auth.uid() = user_id);
create policy "insert own game results" on public.game_results
  for insert with check (auth.uid() = user_id);

create table if not exists public.daily_challenge_progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  challenge_date date not null default current_date,
  games_played integer not null default 0,
  days_survived integer not null default 0,
  score_earned integer not null default 0,
  primary key (user_id, challenge_date)
);

alter table public.daily_challenge_progress enable row level security;

create policy "read own daily progress" on public.daily_challenge_progress
  for select using (auth.uid() = user_id);
create policy "insert own daily progress" on public.daily_challenge_progress
  for insert with check (auth.uid() = user_id);
create policy "update own daily progress" on public.daily_challenge_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.get_island_leaderboard()
returns table (display_name text, best_score integer, wins integer, games_played integer)
language sql
security definer
set search_path = public
as $$
  select p.display_name, p.best_score, p.wins, p.games_played
  from public.player_game_profiles p
  order by p.best_score desc, p.wins desc, p.updated_at asc
  limit 10;
$$;

revoke all on function public.get_island_leaderboard() from public;
grant execute on function public.get_island_leaderboard() to anon, authenticated;
