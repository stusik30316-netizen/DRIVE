import type { Animal, AnimalKind, SurvivorTask, Weapon } from './gameTypes';

type AnimalStats = Omit<Animal, 'id' | 'x' | 'y'>;

const PLAYER_SPEED = 3.2;
const ANIMAL_MOVEMENT_INTERVAL_SECONDS = 0.1;
const SLOW_ANIMAL_SPEED = (PLAYER_SPEED / 3) * ANIMAL_MOVEMENT_INTERVAL_SECONDS;

const stats: Record<AnimalKind, AnimalStats> = {
  'Баран': { kind: 'Баран', health: 140, maxHealth: 140, damage: 24, speed: SLOW_ANIMAL_SPEED, detectionRange: 24, attackRange: 1.25, attackCooldown: 850, meat: 5 },
  'Молодой лев': { kind: 'Молодой лев', health: 180, maxHealth: 180, damage: 23, speed: 0.16, detectionRange: 30, attackRange: 1.4, attackCooldown: 650, meat: 6 },
  'Кабан': { kind: 'Кабан', health: 160, maxHealth: 160, damage: 32, speed: SLOW_ANIMAL_SPEED, detectionRange: 28, attackRange: 1.3, attackCooldown: 700, meat: 6 },
  'Корова': { kind: 'Корова', health: 130, maxHealth: 130, damage: 22, speed: SLOW_ANIMAL_SPEED, detectionRange: 22, attackRange: 1.25, attackCooldown: 900, meat: 8 },
  'Гусь': { kind: 'Гусь', health: 60, maxHealth: 60, damage: 14, speed: SLOW_ANIMAL_SPEED, detectionRange: 20, attackRange: 1.1, attackCooldown: 700, meat: 2 },
  'Коза': { kind: 'Коза', health: 80, maxHealth: 80, damage: 19, speed: SLOW_ANIMAL_SPEED, detectionRange: 22, attackRange: 1.2, attackCooldown: 800, meat: 4 },
  'Краб': { kind: 'Краб', health: 40, maxHealth: 40, damage: 10, speed: SLOW_ANIMAL_SPEED, detectionRange: 18, attackRange: 1, attackCooldown: 650, meat: 1 },
};

const hostileKinds = new Set<AnimalKind>(['Молодой лев', 'Кабан']);

export function isHostileAnimal(kind: AnimalKind) {
  return hostileKinds.has(kind);
}

const spawnPoints = Array.from({ length: 72 }, (_, index) => ({
  x: 6 + ((index * 29) % 84),
  y: 6 + ((index * 47) % 84),
}));

export function weaponForTask(task?: SurvivorTask): Weapon {
  if (task === 'Строительство лагеря') return 'Топор';
  if (task === 'Рыбалка') return 'Удочка';
  return 'Пистолет';
}

export function createAnimals(_weapon: Weapon, extraCount = 0): Animal[] {
  const animalKinds: AnimalKind[] = ['Краб', 'Коза', 'Гусь', 'Баран', 'Корова', 'Кабан', 'Коза', 'Молодой лев'];
  const count = 16 + Math.min(extraCount, 8);
  const kinds = Array.from({ length: count }, (_, index) => animalKinds[index % animalKinds.length]);
  return kinds.map((kind, index) => ({
    ...stats[kind], ...spawnPoints[index % spawnPoints.length], id: `${kind}-${index}`,
  }));
}

export function weaponDamage(weapon: Weapon) {
  if (weapon === 'Пистолет') return 55;
  if (weapon === 'Топор') return 38;
  if (weapon === 'Удочка') return 24;
  return 14;
}

export function weaponRange(weapon: Weapon) {
  return weapon === 'Пистолет' ? 14 : 2.1;
}
