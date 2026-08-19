import type { DayLoot, SurvivorTask, TaskTarget } from './gameTypes';
import { palmPositions } from './islandMap';

type TargetTemplate = Omit<TaskTarget, 'completed' | 'progress'>;

const fixedTargets: Record<Exclude<SurvivorTask, 'Строительство лагеря'>, TargetTemplate[]> = {
  'Рыбалка': [
    { id: 'fish-south', x: 48, y: 92, icon: '🎣', label: 'Южная отмель', action: 'Заброс удочки', requiredProgress: 2 },
    { id: 'fish-west', x: 4, y: 67, icon: '🐟', label: 'Западный косяк', action: 'Заброс удочки', requiredProgress: 2 },
    { id: 'fish-east', x: 91, y: 45, icon: '🐟', label: 'Восточный косяк', action: 'Заброс удочки', requiredProgress: 2 },
    { id: 'fish-north', x: 42, y: 4, icon: '🎣', label: 'Северная бухта', action: 'Заброс удочки', requiredProgress: 2 },
    { id: 'fish-cove', x: 6, y: 18, icon: '🐟', label: 'Тихая заводь', action: 'Заброс удочки', requiredProgress: 2 },
  ],
  'Поиск припасов': [
    { id: 'supply-1', x: 42, y: 82, icon: '💧', label: 'Запас воды', action: 'Набрать воду', requiredProgress: 1 },
    { id: 'supply-2', x: 63, y: 70, icon: '🥫', label: 'Ящик еды', action: 'Забрать еду', requiredProgress: 1 },
    { id: 'supply-3', x: 26, y: 58, icon: '💧', label: 'Родник', action: 'Набрать воду', requiredProgress: 1 },
    { id: 'supply-4', x: 75, y: 35, icon: '🥫', label: 'Старый склад', action: 'Обыскать склад', requiredProgress: 1 },
    { id: 'supply-5', x: 47, y: 17, icon: '💧', label: 'Чистая вода', action: 'Набрать воду', requiredProgress: 1 },
    { id: 'supply-6', x: 14, y: 31, icon: '🥫', label: 'Брошенный рюкзак', action: 'Забрать еду', requiredProgress: 1 },
  ],
  'Исследование': [
    { id: 'place-1', x: 54, y: 77, icon: '🗿', label: 'Каменный идол', action: 'Изучить место', requiredProgress: 1 },
    { id: 'place-2', x: 23, y: 66, icon: '🏕️', label: 'Заброшенный лагерь', action: 'Осмотреть лагерь', requiredProgress: 1 },
    { id: 'place-3', x: 76, y: 53, icon: '✈️', label: 'Обломки самолёта', action: 'Осмотреть обломки', requiredProgress: 1 },
    { id: 'place-4', x: 37, y: 34, icon: '📡', label: 'Старая вышка', action: 'Проверить вышку', requiredProgress: 1 },
    { id: 'place-5', x: 61, y: 12, icon: '⛰️', label: 'Высокая скала', action: 'Нанести на карту', requiredProgress: 1 },
    { id: 'place-6', x: 12, y: 13, icon: '🧭', label: 'Северо-западный мыс', action: 'Нанести на карту', requiredProgress: 1 },
  ],
};

export function createTaskTargets(task?: SurvivorTask): TaskTarget[] {
  if (!task) return [];
  const templates = task === 'Строительство лагеря'
    ? [...palmPositions]
      .sort((a, b) => Math.hypot(a.x - 48, a.y - 88) - Math.hypot(b.x - 48, b.y - 88))
      .slice(0, 10)
      .map((tree, index) => ({
        ...tree, id: `tree-${index}`, icon: '🌴', label: 'Дерево',
        action: 'Удар топором', requiredProgress: 3,
      }))
    : fixedTargets[task];
  return templates.map((target) => ({ ...target, progress: 0, completed: false }));
}

export function rewardForTarget(task: SurvivorTask, target: TaskTarget): DayLoot {
  if (task === 'Рыбалка') return { water: 0, food: 5, radio: 0, boat: 0 };
  if (task === 'Исследование') return { water: 0, food: 0, radio: 1, boat: 0 };
  if (task === 'Строительство лагеря') return { water: 0, food: 0, radio: 0, boat: 1 };
  return target.icon === '💧'
    ? { water: 6, food: 0, radio: 0, boat: 0 }
    : { water: 0, food: 5, radio: 0, boat: 0 };
}
