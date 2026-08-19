export const MAP_SIZE = 96;

function seededValue(x: number, y: number) {
  const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

export const palmPositions = Array.from({ length: MAP_SIZE - 8 }, (_, y) => y + 4)
  .flatMap((y) => Array.from({ length: MAP_SIZE - 8 }, (_, x) => x + 4)
    .filter((x) => seededValue(x, y) > 0.982 && Math.hypot(x - 48, y - 88) > 5)
    .map((x) => ({ x: x + 0.5, y: y + 0.5 })));

const treeTiles = new Set(palmPositions.map(({ x, y }) => `${Math.floor(x)},${Math.floor(y)}`));

export const islandMap = Array.from({ length: MAP_SIZE }, (_, y) => (
  Array.from({ length: MAP_SIZE }, (_, x) => {
    if (x < 2 || y < 2 || x > MAP_SIZE - 3 || y > MAP_SIZE - 3) return '1';
    if (treeTiles.has(`${x},${y}`)) return '2';
    return '0';
  }).join('')
));

export function canWalk(x: number, y: number) {
  const row = islandMap[Math.floor(y)];
  return Boolean(row && row[Math.floor(x)] === '0');
}
