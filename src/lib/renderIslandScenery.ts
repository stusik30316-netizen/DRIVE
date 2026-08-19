import { palmPositions } from './islandMap';
import type { PlayerPosition } from './gameTypes';

type WallDistance = (x: number, y: number, angle: number) => { distance: number };

function normalizeAngle(angle: number) {
  let result = angle;
  while (result > Math.PI) result -= Math.PI * 2;
  while (result < -Math.PI) result += Math.PI * 2;
  return result;
}

function drawPalmLeaf(ctx: CanvasRenderingContext2D, startY: number, endX: number, endY: number, size: number, light: boolean) {
  ctx.strokeStyle = light ? '#3f8c4d' : '#235d36';
  ctx.lineWidth = Math.max(1.5, size * 0.018);
  ctx.beginPath();
  ctx.moveTo(0, startY);
  ctx.quadraticCurveTo(endX * 0.52, startY - size * 0.07, endX, endY);
  ctx.stroke();
  for (let part = 2; part < 9; part += 1) {
    const progress = part / 10;
    const x = endX * progress;
    const y = startY + (endY - startY) * progress - Math.sin(progress * Math.PI) * size * 0.05;
    const direction = endX < 0 ? -1 : 1;
    ctx.lineWidth = Math.max(1, size * 0.009);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - direction * size * 0.055, y + size * 0.045);
    ctx.moveTo(x, y);
    ctx.lineTo(x + direction * size * 0.04, y + size * 0.055);
    ctx.stroke();
  }
}

function drawPalm(ctx: CanvasRenderingContext2D, screenX: number, groundY: number, size: number, seed: number) {
  ctx.save();
  ctx.translate(screenX, groundY);
  ctx.shadowColor = '#15201445';
  ctx.shadowBlur = size * 0.018;

  const trunk = ctx.createLinearGradient(-size * 0.06, 0, size * 0.07, 0);
  trunk.addColorStop(0, '#5d371f');
  trunk.addColorStop(0.5, '#a8753e');
  trunk.addColorStop(1, '#4d2e1b');
  ctx.strokeStyle = trunk;
  ctx.lineWidth = size * 0.105;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(size * 0.02, -size * 0.25, -size * 0.08, -size * 0.52, size * 0.015, -size * 0.78);
  ctx.stroke();

  for (let ring = 0; ring < 6; ring += 1) {
    const y = -size * (0.1 + ring * 0.11);
    ctx.strokeStyle = '#3d291b88';
    ctx.lineWidth = Math.max(1, size * 0.012);
    ctx.beginPath();
    ctx.moveTo(-size * 0.045, y);
    ctx.lineTo(size * 0.045, y - size * 0.015);
    ctx.stroke();
  }

  const crownY = -size * 0.79;
  for (let leaf = 0; leaf < 10; leaf += 1) {
    const angle = (leaf / 10) * Math.PI * 2 + seed * 0.13;
    const reach = size * (0.27 + (leaf % 3) * 0.035);
    const endX = Math.cos(angle) * reach;
    const endY = crownY + Math.sin(angle) * reach * 0.35 + Math.abs(Math.cos(angle)) * size * 0.08;
    drawPalmLeaf(ctx, crownY, endX, endY, size, leaf % 2 === 0);
  }

  for (let coconut = 0; coconut < 4; coconut += 1) {
    const angle = coconut * 1.7 + seed;
    ctx.fillStyle = coconut % 2 ? '#5b371e' : '#714624';
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * size * 0.055, crownY + size * 0.035 + Math.sin(angle) * size * 0.025, size * 0.035, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPalmTrees(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  viewer: PlayerPosition,
  fov: number,
  wallDistance: WallDistance,
) {
  [...palmPositions]
    .sort((a, b) => Math.hypot(b.x - viewer.x, b.y - viewer.y) - Math.hypot(a.x - viewer.x, a.y - viewer.y))
    .forEach((palm, index) => {
      const dx = palm.x - viewer.x;
      const dy = palm.y - viewer.y;
      const distance = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const relative = normalizeAngle(angle - viewer.angle);
      if (Math.abs(relative) > fov * 0.72 || distance < 0.35) return;
      if (wallDistance(viewer.x, viewer.y, angle).distance < distance - 0.4) return;
      const screenX = width / 2 + (relative / fov) * width;
      const size = Math.min(height * 1.25, height * 1.65 / distance);
      drawPalm(ctx, screenX, height / 2 + size * 0.48, size, index);
    });
}
