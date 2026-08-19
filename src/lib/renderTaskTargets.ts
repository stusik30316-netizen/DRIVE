import type { PlayerPosition, TaskTarget } from './gameTypes';

function normalizeAngle(angle: number) {
  let result = angle;
  while (result > Math.PI) result -= Math.PI * 2;
  while (result < -Math.PI) result += Math.PI * 2;
  return result;
}

export function drawTaskTargets(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  viewer: PlayerPosition,
  targets: TaskTarget[],
  fov: number,
) {
  targets.filter((target) => !target.completed).forEach((target) => {
    const dx = target.x - viewer.x;
    const dy = target.y - viewer.y;
    const distance = Math.hypot(dx, dy);
    const relative = normalizeAngle(Math.atan2(dy, dx) - viewer.angle);
    if (Math.abs(relative) > fov * 0.62 || distance < 0.4) return;
    const screenX = width / 2 + (relative / fov) * width;
    const size = Math.max(25, Math.min(70, 280 / Math.max(1, distance)));
    const y = height / 2 - size * 0.8;
    ctx.textAlign = 'center';
    ctx.font = `${size}px sans-serif`;
    ctx.fillText(target.icon, screenX, y);
    ctx.font = `700 ${Math.max(11, size * 0.25)}px Inter`;
    ctx.fillStyle = '#fff7d6';
    const progress = target.requiredProgress > 1 ? ` · ${target.progress}/${target.requiredProgress}` : '';
    ctx.fillText(`${target.label}${progress} · ${distance.toFixed(0)} м`, screenX, y + size * 0.38);
  });
}
