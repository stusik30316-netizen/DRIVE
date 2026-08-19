import type { PlayerPosition } from './gameTypes';

type WallDistance = (x: number, y: number, angle: number) => { distance: number };
type Rock = { x: number; y: number; size: number };

const rocks: Rock[] = Array.from({ length: 24 }, (_, index) => ({
  x: 7 + ((index * 31) % 82),
  y: 8 + ((index * 43) % 79),
  size: 0.7 + (index % 5) * 0.16,
}));

function normalizeAngle(angle: number) {
  let result = angle;
  while (result > Math.PI) result -= Math.PI * 2;
  while (result < -Math.PI) result += Math.PI * 2;
  return result;
}

function drawRock(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, seed: number) {
  ctx.save();
  ctx.translate(x, y);
  const stone = ctx.createLinearGradient(-size * 0.4, -size, size * 0.5, size * 0.2);
  stone.addColorStop(0, '#9c9683');
  stone.addColorStop(0.45, '#5d6258');
  stone.addColorStop(1, '#292f2a');
  ctx.fillStyle = stone;
  ctx.shadowColor = '#07100b88';
  ctx.shadowBlur = size * 0.08;
  ctx.beginPath();
  ctx.moveTo(-size * 0.48, 0);
  ctx.lineTo(-size * 0.34, -size * (0.48 + seed % 3 * 0.08));
  ctx.lineTo(size * 0.02, -size * 0.7);
  ctx.lineTo(size * 0.46, -size * 0.35);
  ctx.lineTo(size * 0.55, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#bac0aa33';
  ctx.lineWidth = Math.max(1, size * 0.025);
  ctx.beginPath();
  ctx.moveTo(-size * 0.3, -size * 0.4);
  ctx.lineTo(size * 0.04, -size * 0.56);
  ctx.lineTo(size * 0.28, -size * 0.3);
  ctx.stroke();
  ctx.restore();
}

export function drawIslandRocks(ctx: CanvasRenderingContext2D, width: number, height: number, viewer: PlayerPosition, fov: number, wallDistance: WallDistance) {
  rocks.map((rock) => ({ rock, distance: Math.hypot(rock.x - viewer.x, rock.y - viewer.y) }))
    .filter(({ distance }) => distance > 0.4 && distance < 22)
    .sort((a, b) => b.distance - a.distance)
    .forEach(({ rock, distance }, index) => {
      const angle = Math.atan2(rock.y - viewer.y, rock.x - viewer.x);
      const relative = normalizeAngle(angle - viewer.angle);
      if (Math.abs(relative) > fov * 0.7 || wallDistance(viewer.x, viewer.y, angle).distance < distance) return;
      const screenX = width / 2 + (relative / fov) * width;
      const size = Math.min(height * 0.58, height * rock.size / distance);
      drawRock(ctx, screenX, height / 2 + size * 0.48, size, index);
    });
}
