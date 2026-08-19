import type { PlayerPosition } from './gameTypes';
import { MATERIAL_INFO } from './inventory';
import type { WorldResource } from './worldResources';

function normalizeAngle(angle: number) {
  let result = angle;
  while (result > Math.PI) result -= Math.PI * 2;
  while (result < -Math.PI) result += Math.PI * 2;
  return result;
}

export function drawWorldResources(ctx: CanvasRenderingContext2D, width: number, height: number, viewer: PlayerPosition, resources: WorldResource[], fov: number) {
  resources.forEach((resource) => {
    const distance = Math.hypot(resource.x - viewer.x, resource.y - viewer.y);
    const relative = normalizeAngle(Math.atan2(resource.y - viewer.y, resource.x - viewer.x) - viewer.angle);
    if (Math.abs(relative) > fov * 0.62 || distance < 0.3 || distance > 20) return;
    const screenX = width / 2 + (relative / fov) * width;
    const size = Math.max(18, Math.min(78, 220 / Math.max(1, distance)));
    const groundY = height / 2 + size * 0.55;
    ctx.save();
    ctx.translate(screenX, groundY);
    ctx.fillStyle = '#07100d99';
    ctx.beginPath(); ctx.ellipse(0, 4, size * 0.5, size * 0.14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.font = `${size * 0.72}px serif`; ctx.textAlign = 'center';
    ctx.fillText(MATERIAL_INFO[resource.material].icon, 0, 0);
    if (distance < 5) {
      ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.max(9, size * 0.16)}px Inter`;
      ctx.fillText(`${MATERIAL_INFO[resource.material].name} · ${distance.toFixed(0)} м`, 0, size * 0.28);
    }
    ctx.restore();
  });
}
