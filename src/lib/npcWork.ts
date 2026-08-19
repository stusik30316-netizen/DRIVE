import type { DayLoot, SurvivorTask } from './gameTypes';

export type NpcAssignment = { task: SurvivorTask; names: string; icon: string };

const groups: NpcAssignment[] = [
  { task: 'Рыбалка', names: 'Морти, Джессика, Тим', icon: '🎣' },
  { task: 'Поиск припасов', names: 'Бет, Джерри, Мия, Алекс', icon: '🎒' },
  { task: 'Исследование', names: 'Саммер, Ника, София', icon: '🧭' },
  { task: 'Строительство лагеря', names: 'Данияр, Макс, Лея, Арман, Эмма', icon: '🪓' },
];

export function getNpcAssignments(day: number) {
  const shift = (day - 1) % groups.length;
  return groups.map((_, index) => groups[(index + shift) % groups.length]);
}

export function getNpcTask(name: string, day: number): SurvivorTask {
  return getNpcAssignments(day).find((group) => group.names.split(', ').includes(name))?.task
    ?? 'Поиск припасов';
}

export function collectNpcLoot(day: number): DayLoot {
  return {
    water: 7 + (day % 2),
    food: 8 + (day % 3),
    radio: day % 2,
    boat: day % 2 === 0 ? 2 : 1,
  };
}
