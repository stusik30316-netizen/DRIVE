import type { PlayerPosition } from './gameTypes';

export type IslandZone = 'camp' | 'beach' | 'jungle' | 'cliffs' | 'volcano';

export const zoneNames: Record<IslandZone, string> = {
  camp: 'Лагерь',
  beach: 'Пляж',
  jungle: 'Джунгли',
  cliffs: 'Скалы',
  volcano: 'Вулкан',
};

export function getIslandZone(position: PlayerPosition): IslandZone {
  if (position.y > 79 && position.x > 36 && position.x < 61) return 'camp';
  if (position.y < 31 && position.x > 29 && position.x < 68) return 'volcano';
  if (position.x > 70 && position.y < 72) return 'cliffs';
  if (position.x < 12 || position.x > 84 || position.y < 12 || position.y > 84) return 'beach';
  return 'jungle';
}
