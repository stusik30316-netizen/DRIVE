import type { SurvivorTask } from './gameTypes';

export type Material = 'wood' | 'stone' | 'fiber' | 'herb' | 'scrap';
export type Inventory = Record<Material, number>;
export type CraftedReward = 'heal' | 'food' | 'water' | 'radio' | 'boat' | 'energy' | 'shelter' | 'storage' | 'signalFire';

export type Recipe = {
  id: string;
  icon: string;
  name: string;
  description: string;
  cost: Partial<Inventory>;
  reward: CraftedReward;
  amount: number;
};

export const MATERIAL_INFO: Record<Material, { icon: string; name: string }> = {
  wood: { icon: '🪵', name: 'дерево' },
  stone: { icon: '🪨', name: 'камень' },
  fiber: { icon: '🧵', name: 'волокно' },
  herb: { icon: '🌿', name: 'трава' },
  scrap: { icon: '⚙️', name: 'металл' },
};

export const EMPTY_INVENTORY: Inventory = { wood: 0, stone: 0, fiber: 0, herb: 0, scrap: 0 };
export const STARTING_INVENTORY: Inventory = { wood: 2, stone: 1, fiber: 2, herb: 1, scrap: 0 };

export function normalizeInventory(value: unknown): Inventory {
  if (!value || typeof value !== 'object') return { ...STARTING_INVENTORY };
  const saved = value as Partial<Record<Material, unknown>>;
  return Object.fromEntries((Object.keys(STARTING_INVENTORY) as Material[]).map((material) => [
    material,
    typeof saved[material] === 'number' ? Math.max(0, saved[material]) : STARTING_INVENTORY[material],
  ])) as Inventory;
}

export const RECIPES: Recipe[] = [
  { id: 'bandage', icon: '🩹', name: 'Бинт', description: '+30 здоровья', cost: { fiber: 2, herb: 2 }, reward: 'heal', amount: 30 },
  { id: 'meal', icon: '🥘', name: 'Походная еда', description: '+1 порция еды', cost: { wood: 1, herb: 2 }, reward: 'food', amount: 1 },
  { id: 'filter', icon: '🫗', name: 'Фильтр', description: '+2 фляги воды', cost: { stone: 2, fiber: 1 }, reward: 'water', amount: 2 },
  { id: 'rest', icon: '🛖', name: 'Навес', description: '+35 энергии', cost: { wood: 3, fiber: 2 }, reward: 'energy', amount: 35 },
  { id: 'shelter', icon: '⛺', name: 'Укрепить укрытие', description: 'Улучшает лагерь', cost: { wood: 4, fiber: 3 }, reward: 'shelter', amount: 1 },
  { id: 'radio', icon: '📻', name: 'Деталь радио', description: '+1 к сигналу', cost: { scrap: 3, stone: 1 }, reward: 'radio', amount: 1 },
  { id: 'boat', icon: '🛶', name: 'Набор для лодки', description: '+1 к лодке', cost: { wood: 4, fiber: 2 }, reward: 'boat', amount: 1 },
  { id: 'storage', icon: '📦', name: 'Склад лагеря', description: 'Улучшает общий склад', cost: { wood: 3, fiber: 2, stone: 1 }, reward: 'storage', amount: 1 },
  { id: 'signal', icon: '🔥', name: 'Сигнальный костёр', description: 'Третий путь спасения', cost: { wood: 5, fiber: 2, herb: 1 }, reward: 'signalFire', amount: 1 },
];

const TASK_REWARDS: Record<SurvivorTask, Partial<Inventory>[]> = {
  Рыбалка: [{ fiber: 2, herb: 1 }, { wood: 1, fiber: 2 }],
  'Поиск припасов': [{ scrap: 2, fiber: 1 }, { herb: 2, stone: 1 }],
  Исследование: [{ stone: 2, herb: 1 }, { scrap: 1, wood: 2 }],
  'Строительство лагеря': [{ wood: 3, fiber: 1 }, { wood: 2, stone: 2 }],
};

export function rewardForCompletedTarget(task: SurvivorTask, completed: number) {
  const rewards = TASK_REWARDS[task];
  return rewards[(completed - 1) % rewards.length];
}

export function canCraft(inventory: Inventory, recipe: Recipe) {
  return Object.entries(recipe.cost).every(([material, amount]) => inventory[material as Material] >= (amount ?? 0));
}

export function changeInventory(inventory: Inventory, change: Partial<Inventory>) {
  const next = { ...inventory };
  (Object.keys(change) as Material[]).forEach((material) => {
    next[material] = Math.max(0, next[material] + (change[material] ?? 0));
  });
  return next;
}

export function spendForRecipe(inventory: Inventory, recipe: Recipe) {
  const cost = Object.fromEntries(Object.entries(recipe.cost).map(([key, value]) => [key, -(value ?? 0)]));
  return changeInventory(inventory, cost);
}
