import type { Animal, OnlinePlayer, PlayerPosition } from './gameTypes';

type CombatTarget = PlayerPosition & { id: string; distance: number };

export function findClosestSurvivor(
  animal: Animal,
  player: PlayerPosition,
  npcs: OnlinePlayer[],
  npcHealth: ReadonlyMap<string, number>,
): CombatTarget {
  let closest: CombatTarget = {
    id: 'player',
    x: player.x,
    y: player.y,
    angle: player.angle,
    distance: Math.hypot(player.x - animal.x, player.y - animal.y),
  };
  npcs.forEach((npc) => {
    if ((npcHealth.get(npc.id) ?? 100) <= 0) return;
    const distance = Math.hypot(npc.x - animal.x, npc.y - animal.y);
    if (distance < closest.distance) closest = { ...npc, distance };
  });
  return closest;
}

export function applyNpcAttacks(
  animals: Animal[],
  npcs: OnlinePlayer[],
  npcHealth: ReadonlyMap<string, number>,
  lastAttacks: Map<string, number>,
  now: number,
) {
  let result = animals;
  npcs.forEach((npc) => {
    if ((npcHealth.get(npc.id) ?? 100) <= 0 || now - (lastAttacks.get(npc.id) ?? 0) < 900) return;
    const target = result
      .filter((animal) => animal.health > 0)
      .sort((a, b) => Math.hypot(a.x - npc.x, a.y - npc.y) - Math.hypot(b.x - npc.x, b.y - npc.y))[0];
    if (!target || Math.hypot(target.x - npc.x, target.y - npc.y) > 7) return;
    result = result.map((animal) => animal.id === target.id
      ? { ...animal, health: Math.max(0, animal.health - 26) }
      : animal);
    lastAttacks.set(npc.id, now);
  });
  return result;
}
