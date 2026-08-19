import type { Inventory } from './inventory';

export type ExpeditionEffect = {
  inventory?: Partial<Inventory>;
  damage?: number;
  energy?: number;
  trust?: number;
};

export type ExpeditionChoice = {
  label: string;
  outcome: string;
  effect: ExpeditionEffect;
};

export type ExpeditionEvent = {
  id: string;
  icon: string;
  title: string;
  description: string;
  choices: [ExpeditionChoice, ExpeditionChoice];
};

export const EXPEDITION_EVENTS: ExpeditionEvent[] = [
  {
    id: 'crate', icon: '📦', title: 'Ящик среди обломков',
    description: 'Замок проржавел, но внутри что-то металлическое. Открывать руками опасно.',
    choices: [
      { label: 'Вскрыть сейчас', outcome: 'Острый металл порезал руку, зато детали пригодятся.', effect: { inventory: { scrap: 3 }, damage: 12, trust: 2 } },
      { label: 'Обыскать рядом', outcome: 'Под ящиком нашлись крепкие волокна.', effect: { inventory: { fiber: 2 }, trust: 1 } },
    ],
  },
  {
    id: 'tracks', icon: '🐾', title: 'Свежие следы',
    description: 'Следы ведут в густые заросли. Там может быть добыча — или хищник.',
    choices: [
      { label: 'Пойти по следу', outcome: 'Хищника не встретили, а возле логова нашли припасы.', effect: { inventory: { herb: 3, stone: 1 }, energy: -18, trust: 3 } },
      { label: 'Не рисковать', outcome: 'По безопасной дороге удалось собрать немного дерева.', effect: { inventory: { wood: 2 } } },
    ],
  },
  {
    id: 'ravine', icon: '🧗', title: 'Обрыв и короткий путь',
    description: 'Внизу видны редкие детали. Можно спуститься или продолжить задание.',
    choices: [
      { label: 'Спуститься', outcome: 'Подъём отнял силы, но находка того стоила.', effect: { inventory: { scrap: 2, stone: 2 }, energy: -25 } },
      { label: 'Идти дальше', outcome: 'Ты сохранил силы и нашёл лекарственную траву.', effect: { inventory: { herb: 2 } } },
    ],
  },
  {
    id: 'storm', icon: '⛈️', title: 'Ветер усиливается',
    description: 'Часть старого укрытия вот-вот унесёт. Материалы ещё можно спасти.',
    choices: [
      { label: 'Спасти материалы', outcome: 'Укрытие потеряно, но дерево и ткань у тебя.', effect: { inventory: { wood: 3, fiber: 2 }, damage: 7, trust: 4 } },
      { label: 'Переждать', outcome: 'Ты переждал порыв под скалой и сохранил силы.', effect: { energy: 12 } },
    ],
  },
  {
    id: 'cache', icon: '🗺️', title: 'Тайник выживших',
    description: 'Под камнями лежат остатки чужого набора. Брать всё или оставить знак команде?',
    choices: [
      { label: 'Забрать детали', outcome: 'В тайнике нашлись металл и верёвка.', effect: { inventory: { scrap: 2, fiber: 2 } } },
      { label: 'Взять аптечную траву', outcome: 'Ты выбрал то, что поможет пережить ночь.', effect: { inventory: { herb: 4 } } },
    ],
  },
];
