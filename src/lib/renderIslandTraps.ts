import { islandTraps, type IslandTrap } from './islandTraps';
import type { PlayerPosition } from './gameTypes';

function normalizeAngle(angle: number) {
  let result = angle;
  while (result > Math.PI) result -= Math.PI * 2;
  while (result < -Math.PI) result += Math.PI * 2;
  return result;
}

function drawBearTrap(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.strokeStyle = '#403b33';
  ctx.lineWidth = Math.max(2, size * 0.07);
  ctx.beginPath();
  ctx.ellipse(x, y, size * 0.4, size * 0.16, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#777065';
  for (let tooth = -4; tooth <= 4; tooth += 1) {
    const toothX = x + tooth * size * 0.075;
    ctx.beginPath();
    ctx.moveTo(toothX, y - size * 0.08);
    ctx.lineTo(toothX + size * 0.04, y - size * 0.24);
    ctx.lineTo(toothX + size * 0.08, y - size * 0.07);
    ctx.fill();
  }
  ctx.fillStyle = '#292721';
  ctx.fillRect(x - size * 0.11, y - size * 0.04, size * 0.22, size * 0.08);
}

function drawSpikePit(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const pit = ctx.createRadialGradient(x, y, size * 0.05, x, y, size * 0.48);
  pit.addColorStop(0, '#100d09');
  pit.addColorStop(0.72, '#2c2116');
  pit.addColorStop(1, '#8c7046');
  ctx.fillStyle = pit;
  ctx.beginPath();
  ctx.ellipse(x, y, size * 0.5, size * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let spike = -3; spike <= 3; spike += 1) {
    const spikeX = x + spike * size * 0.1;
    ctx.fillStyle = spike % 2 ? '#ad8653' : '#d0ae72';
    ctx.beginPath();
    ctx.moveTo(spikeX - size * 0.035, y + size * 0.07);
    ctx.lineTo(spikeX, y - size * (0.18 + Math.abs(spike % 2) * 0.05));
    ctx.lineTo(spikeX + size * 0.035, y + size * 0.07);
    ctx.fill();
  }
}

function drawTrap(ctx: CanvasRenderingContext2D, trap: IslandTrap, x: number, y: number, size: number) {
  ctx.save();
  ctx.shadowColor = '#0008';
  ctx.shadowBlur = size * 0.08;
  if (trap.kind === 'Капкан') drawBearTrap(ctx, x, y, size);
  else drawSpikePit(ctx, x, y, size);
  ctx.restore();
}

export function drawIslandTraps(ctx: CanvasRenderingContext2D, width: number, height: number, viewer: PlayerPosition, fov: number) {
  [...islandTraps]
    .sort((a, b) => Math.hypot(b.x - viewer.x, b.y - viewer.y) - Math.hypot(a.x - viewer.x, a.y - viewer.y))
    .forEach((trap) => {
      const dx = trap.x - viewer.x;
      const dy = trap.y - viewer.y;
      const distance = Math.hypot(dx, dy);
      const relative = normalizeAngle(Math.atan2(dy, dx) - viewer.angle);
      if (Math.abs(relative) > fov * 0.7 || distance < 0.25) return;
      const screenX = width / 2 + (relative / fov) * width;
      const size = Math.min(height * 0.7, height * 0.75 / distance);
      drawTrap(ctx, trap, screenX, height / 2 + size * 0.5, size);
    });
}
