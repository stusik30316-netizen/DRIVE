export type CampUpgrades = { shelter: number; storage: number; signalFire: number };
export type GameStats = { materialsFound: number; itemsCrafted: number; decisionsMade: number };

export const SIGNAL_FIRE_GOAL = 3;
export const EMPTY_CAMP: CampUpgrades = { shelter: 0, storage: 0, signalFire: 0 };
export const EMPTY_STATS: GameStats = { materialsFound: 0, itemsCrafted: 0, decisionsMade: 0 };

export function achievementTitles(stats: GameStats, trust: number, camp: CampUpgrades) {
  const titles: string[] = [];
  if (stats.materialsFound >= 10) titles.push('🧭 Исследователь');
  if (stats.itemsCrafted >= 3) titles.push('🛠️ Мастер выживания');
  if (stats.decisionsMade >= 2) titles.push('🎲 Смелый лидер');
  if (trust >= 65) titles.push('🤝 Душа команды');
  if (camp.signalFire >= SIGNAL_FIRE_GOAL) titles.push('🔥 Хранитель огня');
  return titles.length ? titles : ['🌱 Новичок острова'];
}
