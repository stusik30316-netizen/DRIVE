import { isSupabaseConfigured, supabase } from './supabase';
import { unlockedRewardIds } from './gameRewards';

export type LeaderboardEntry = { display_name: string; best_score: number; wins: number; games_played: number };
export type PlayerProfile = {
  totalScore: number;
  selectedReward: string;
  gamesPlayed: number;
  wins: number;
  dailyKey: string;
  dailyGames: number;
  dailyDays: number;
  dailyScore: number;
};

const PROFILE_KEY = 'island-player-profile-v1';

export function loadLocalProfile(): PlayerProfile {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? '{}') as Partial<PlayerProfile>;
    const sameDay = saved.dailyKey === today;
    return {
      totalScore: saved.totalScore ?? 0,
      selectedReward: saved.selectedReward ?? 'explorer',
      gamesPlayed: saved.gamesPlayed ?? 0,
      wins: saved.wins ?? 0,
      dailyKey: today,
      dailyGames: sameDay ? saved.dailyGames ?? 0 : 0,
      dailyDays: sameDay ? saved.dailyDays ?? 0 : 0,
      dailyScore: sameDay ? saved.dailyScore ?? 0 : 0,
    };
  } catch {
    return { totalScore: 0, selectedReward: 'explorer', gamesPlayed: 0, wins: 0, dailyKey: today, dailyGames: 0, dailyDays: 0, dailyScore: 0 };
  }
}

export function selectReward(rewardId: string) {
  const profile = loadLocalProfile();
  if (!unlockedRewardIds(profile.totalScore).includes(rewardId)) return profile;
  const next = { ...profile, selectedReward: rewardId };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
  return next;
}

export async function loadLeaderboard(): Promise<LeaderboardEntry[]> {
  if (!isSupabaseConfigured) return [];
  const { data } = await supabase.rpc('get_island_leaderboard');
  return Array.isArray(data) ? data as LeaderboardEntry[] : [];
}

export async function recordGame(name: string, room: string, score: number, won: boolean, days: number) {
  const old = loadLocalProfile();
  const next: PlayerProfile = {
    totalScore: old.totalScore + score,
    selectedReward: old.selectedReward,
    gamesPlayed: old.gamesPlayed + 1,
    wins: old.wins + (won ? 1 : 0),
    dailyKey: old.dailyKey,
    dailyGames: old.dailyGames + 1,
    dailyDays: old.dailyDays + days,
    dailyScore: old.dailyScore + score,
  };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
  if (!isSupabaseConfigured) return next;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return next;
  const { data: profile } = await supabase.from('player_game_profiles').select('best_score,total_score,games_played,wins').eq('user_id', user.id).maybeSingle();
  const totalScore = (profile?.total_score ?? 0) + score;
  await Promise.all([
    supabase.from('game_results').insert({ user_id: user.id, room_code: room, score, won, days_survived: days }),
    supabase.from('player_game_profiles').upsert({
      user_id: user.id, display_name: name, best_score: Math.max(profile?.best_score ?? 0, score),
      total_score: totalScore, games_played: (profile?.games_played ?? 0) + 1,
      wins: (profile?.wins ?? 0) + (won ? 1 : 0), selected_reward: next.selectedReward,
      unlocked_rewards: unlockedRewardIds(totalScore), updated_at: new Date().toISOString(),
    }),
    updateDailyProgress(user.id, score, days),
  ]);
  return next;
}

async function updateDailyProgress(userId: string, score: number, days: number) {
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await supabase.from('daily_challenge_progress').select('games_played,days_survived,score_earned').eq('user_id', userId).eq('challenge_date', today).maybeSingle();
  return supabase.from('daily_challenge_progress').upsert({
    user_id: userId, challenge_date: today, games_played: (data?.games_played ?? 0) + 1,
    days_survived: (data?.days_survived ?? 0) + days, score_earned: (data?.score_earned ?? 0) + score,
  });
}
