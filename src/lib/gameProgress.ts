import { isSupabaseConfigured, supabase } from './supabase';
import type { EscapeProgress, Supplies, SurvivorTask } from './gameTypes';
import { useEffect, useState } from 'react';
import type { Inventory } from './inventory';
import type { CampUpgrades, GameStats } from './adventureProgress';

const SAVE_KEY = 'island-game-progress-v1';

export type SavedGame = {
  day: number;
  supplies: Supplies;
  progress: EscapeProgress;
  strength: number;
  inventory?: Inventory;
  camp?: CampUpgrades;
  stats?: GameStats;
  trust?: number;
  session?: {
    name: string;
    room: string;
    phase: 'guide' | 'intro' | 'council' | 'election' | 'morning' | 'briefing' | 'mission' | 'game' | 'evening' | 'campfire' | 'sleep' | 'ending';
    task?: SurvivorTask;
    captain?: string;
  };
};

function isSavedGame(value: unknown): value is SavedGame {
  if (!value || typeof value !== 'object') return false;
  const save = value as Partial<SavedGame>;
  return typeof save.day === 'number'
    && typeof save.strength === 'number'
    && typeof save.supplies?.water === 'number'
    && typeof save.supplies.food === 'number'
    && typeof save.progress?.radio === 'number'
    && typeof save.progress.boat === 'number';
}

function prepareRestoredGame(save: SavedGame): SavedGame {
  const phase = save.session?.phase;
  const unfinishedNight = phase === 'evening' || phase === 'campfire' || phase === 'sleep';
  if (!save.session || !unfinishedNight) return save;

  return {
    ...save,
    session: { ...save.session, phase: 'briefing', task: undefined },
  };
}

export function loadLocalGame(): SavedGame | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null');
    return isSavedGame(value) ? prepareRestoredGame(value) : null;
  } catch {
    return null;
  }
}

export async function loadCloudGame() {
  if (!isSupabaseConfigured) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from('game_saves')
    .select('state')
    .eq('user_id', user.id)
    .maybeSingle();
  return isSavedGame(data?.state) ? prepareRestoredGame(data.state) : null;
}

export function saveGame(save: SavedGame) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  if (!isSupabaseConfigured) return;
  void supabase.auth.getUser().then(({ data: { user } }) => {
    if (!user) return;
    void supabase.from('game_saves').upsert({ user_id: user.id, state: save, updated_at: new Date().toISOString() });
  });
}

export function clearGameSave() {
  localStorage.removeItem(SAVE_KEY);
}

export function useGameSaveSync(save: SavedGame, applyCloudSave: (save: SavedGame) => void) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void loadCloudGame().then((cloudSave) => {
      if (active && cloudSave) applyCloudSave(cloudSave);
    }).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, [applyCloudSave]);

  useEffect(() => {
    if (ready) saveGame(save);
  }, [ready, save]);
}
