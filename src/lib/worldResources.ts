import type { Material } from './inventory';
import { canWalk } from './islandMap';

export type WorldResource = { id: string; x: number; y: number; material: Material; amount: number };

const materials: Material[] = ['wood', 'stone', 'fiber', 'herb', 'scrap'];

export function createWorldResources(day: number): WorldResource[] {
  const resources: WorldResource[] = [];
  for (let index = 0; index < 34; index += 1) {
    const x = 5 + ((index * 23 + day * 7) % 84);
    const y = 7 + ((index * 37 + day * 11) % 80);
    if (!canWalk(x, y) || Math.hypot(x - 48, y - 88) < 5) continue;
    resources.push({ id: `resource-${day}-${index}`, x, y, material: materials[(index + day) % materials.length], amount: index % 6 === 0 ? 2 : 1 });
  }
  return resources;
}
