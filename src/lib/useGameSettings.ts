import { useEffect, useState } from 'react';
import { setGameVolume } from './gameSound';

const SETTINGS_KEY = 'island-game-settings';

export type GameSettings = {
  sensitivity: number;
  volume: number;
  controlScale: number;
  reducedEffects: boolean;
  leftHanded: boolean;
};

const DEFAULTS: GameSettings = {
  sensitivity: 1,
  volume: 0.8,
  controlScale: 1,
  reducedEffects: false,
  leftHanded: false,
};

function loadSettings(): GameSettings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') as Partial<GameSettings> };
  } catch {
    return DEFAULTS;
  }
}

export function useGameSettings() {
  const [settings, setSettings] = useState(loadSettings);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    document.documentElement.style.setProperty('--control-scale', String(settings.controlScale));
    document.documentElement.dataset.reducedEffects = String(settings.reducedEffects);
    document.documentElement.dataset.leftHanded = String(settings.leftHanded);
    setGameVolume(settings.volume);
  }, [settings]);

  const update = <Key extends keyof GameSettings>(key: Key, value: GameSettings[Key]) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  return { settings, update };
}
