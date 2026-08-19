export type PlayerPosition = {
  x: number;
  y: number;
  angle: number;
};

export type OnlinePlayer = PlayerPosition & {
  id: string;
  name: string;
  joinedAt: number;
  appearance?: SurvivorAppearance;
  isNpc?: boolean;
  npcTask?: SurvivorTask;
  npcStatus?: 'Идёт к работе' | 'Работает' | 'Сражается';
  health?: number;
};

export type SurvivorAppearance = 'Рик' | 'Морти' | 'Джессика' | 'Саммер' | 'Бет' | 'Джерри' | 'Выживший';

export type SurvivorTask = 'Рыбалка' | 'Поиск припасов' | 'Исследование' | 'Строительство лагеря';

export type Supplies = { water: number; food: number };
export type EscapeProgress = { radio: number; boat: number };
export type DayLoot = Supplies & EscapeProgress;
export type TaskTarget = {
  id: string;
  x: number;
  y: number;
  icon: string;
  label: string;
  action: string;
  progress: number;
  requiredProgress: number;
  completed: boolean;
};
export type NightEvent = {
  title: string;
  description: string;
  water: number;
  food: number;
  strength: number;
};

export type NightResult = {
  supplies: Supplies;
  strength: number;
  shortage: boolean;
};

export type Weapon = 'Пистолет' | 'Топор' | 'Удочка' | 'Без оружия';
export type AnimalKind = 'Баран' | 'Молодой лев' | 'Кабан' | 'Корова' | 'Гусь' | 'Коза' | 'Краб';
export type Animal = {
  id: string;
  kind: AnimalKind;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  damage: number;
  speed: number;
  detectionRange: number;
  attackRange: number;
  attackCooldown: number;
  meat: number;
};
