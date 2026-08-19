import type { PlayerPosition } from './gameTypes';
import type { AmmoPickup } from './useAmmo';

function normalizeAngle(angle: number) {
  let result = angle;
  while (result > Math.PI) result -= Math.PI * 2;
  while (result < -Math.PI) result += Math.PI * 2;
  return result;
}

export function drawAmmoPickups(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  viewer: PlayerPosition,
  pickups: AmmoPickup[],
  fov: number,
) {
  pickups.forEach((pickup) => {
    const distance = Math.hypot(pickup.x - viewer.x, pickup.y - viewer.y);
    const angle = Math.atan2(pickup.y - viewer.y, pickup.x - viewer.x);
    const relative = normalizeAngle(angle - viewer.angle);
    if (Math.abs(relative) > fov * 0.62 || distance < 0.35) return;
    const screenX = width / 2 + (relative / fov) * width;
    const size = Math.max(20, Math.min(95, 260 / Math.max(1, distance)));
    const groundY = height / 2 + size * 0.52;
    ctx.save();
    ctx.translate(screenX, groundY);
    ctx.fillStyle = '#19241bd0';
    ctx.beginPath();
    ctx.ellipse(0, size * 0.08, size * 0.6, size * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5e6d36';
    ctx.fillRect(-size * 0.45, -size * 0.35, size * 0.9, size * 0.45);
    ctx.strokeStyle = '#cad08c';
    ctx.lineWidth = Math.max(2, size * 0.04);
    ctx.strokeRect(-size * 0.45, -size * 0.35, size * 0.9, size * 0.45);
    ctx.fillStyle = '#f1dd78';
    ctx.font = `900 ${size * 0.28}px Inter`;
    ctx.textAlign = 'center';
    ctx.fillText('ПАТРОНЫ', 0, -size * 0.06);
    ctx.fillStyle = '#fff7d6';
    ctx.font = `700 ${Math.max(10, size * 0.18)}px Inter`;
    ctx.fillText(`${distance.toFixed(0)} м`, 0, size * 0.38);
    ctx.restore();
  });
}
