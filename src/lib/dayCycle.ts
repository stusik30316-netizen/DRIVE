import type { DayLoot, EscapeProgress, NightEvent, NightResult, Supplies } from './gameTypes';

export const SURVIVORS = 16;
export const RADIO_GOAL = 8;
export const BOAT_GOAL = 12;
export const BOAT_WATER_COST = 1;
export const BOAT_FOOD_COST = 2;

export function addLoot(supplies: Supplies, progress: EscapeProgress, loot: DayLoot) {
  return {
    supplies: { water: supplies.water + loot.water, food: supplies.food + loot.food },
    progress: { radio: progress.radio + loot.radio, boat: progress.boat + loot.boat },
  };
}

export function buildBoatAtDayEnd(supplies: Supplies, progress: EscapeProgress) {
  const missingParts = Math.max(0, BOAT_GOAL - progress.boat);
  const affordableParts = Math.min(
    Math.floor(Math.max(0, supplies.water - SURVIVORS) / BOAT_WATER_COST),
    Math.floor(Math.max(0, supplies.food - SURVIVORS) / BOAT_FOOD_COST),
  );
  const built = Math.min(2, missingParts, affordableParts);
  return {
    built,
    spent: { water: built * BOAT_WATER_COST, food: built * BOAT_FOOD_COST },
    supplies: {
      water: supplies.water - built * BOAT_WATER_COST,
      food: supplies.food - built * BOAT_FOOD_COST,
    },
    progress: { ...progress, boat: progress.boat + built },
  };
}

const nightEvents: NightEvent[] = [
  { title: 'Тропический ливень', description: 'Команда собрала дождевую воду.', water: 10, food: 0, strength: 0 },
  { title: 'Звери у лагеря', description: 'Ночью животные утащили часть еды.', water: 0, food: -5, strength: -5 },
  { title: 'Кто-то заболел', description: 'Несколько выживших почти не спали.', water: 0, food: 0, strength: -9 },
  { title: 'Найдены кокосы', description: 'Дежурные пополнили общий запас еды.', water: 0, food: 7, strength: 2 },
  { title: 'Спокойная ночь', description: 'Все хорошо отдохнули и набрались сил.', water: 0, food: 0, strength: 5 },
];

export function createNightEvent(fireLit = true) {
  if (!fireLit) {
    return {
      title: 'Нападение из темноты',
      description: 'Костёр не горел. Хищники ворвались в лагерь, пока все спали.',
      water: 0,
      food: -12,
      strength: -100,
    };
  }
  return nightEvents[Math.floor(Math.random() * nightEvents.length)];
}

export function resolveNight(supplies: Supplies, strength: number, event: NightEvent): NightResult {
  const waterShortage = Math.max(0, SURVIVORS - supplies.water);
  const foodShortage = Math.max(0, SURVIVORS - supplies.food);
  const afterEvent = {
    water: Math.max(0, supplies.water - SURVIVORS + event.water),
    food: Math.max(0, supplies.food - SURVIVORS + event.food),
  };
  const weakness = (waterShortage + foodShortage) * 3;
  return {
    supplies: afterEvent,
    strength: Math.max(0, Math.min(100, strength - weakness + event.strength)),
    shortage: weakness > 0,
  };
}
