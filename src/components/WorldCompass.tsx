import type { Animal, OnlinePlayer, PlayerPosition, TaskTarget } from '../lib/gameTypes';

type WorldCompassProps = {
  position: PlayerPosition;
  animals: Animal[];
  survivors: OnlinePlayer[];
  targets: TaskTarget[];
};

function directionTo(position: PlayerPosition, x: number, y: number) {
  let angle = Math.atan2(y - position.y, x - position.x) - position.angle;
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  if (Math.abs(angle) < 0.3) return '↑';
  return angle < 0 ? '←' : '→';
}

function heading(angle: number) {
  const names = ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'];
  const degrees = ((angle * 180 / Math.PI + 90) % 360 + 360) % 360;
  return names[Math.round(degrees / 45) % names.length];
}

export function WorldCompass({ position, animals, survivors, targets }: WorldCompassProps) {
  const objective = targets
    .filter((target) => !target.completed)
    .sort((a, b) => Math.hypot(a.x - position.x, a.y - position.y) - Math.hypot(b.x - position.x, b.y - position.y))[0];
  const danger = animals
    .filter((animal) => animal.health > 0)
    .sort((a, b) => Math.hypot(a.x - position.x, a.y - position.y) - Math.hypot(b.x - position.x, b.y - position.y))[0];
  const dangerDistance = danger ? Math.hypot(danger.x - position.x, danger.y - position.y) : Infinity;

  return (
    <aside className="world-compass" aria-label="Навигация">
      <strong>{heading(position.angle)}</strong>
      {objective && <span>◆ {directionTo(position, objective.x, objective.y)} {objective.label} · {Math.round(Math.hypot(objective.x - position.x, objective.y - position.y))} м</span>}
      {danger && dangerDistance < 18 && <span className="world-compass__danger">▲ {directionTo(position, danger.x, danger.y)} {danger.kind} · {Math.round(dangerDistance)} м</span>}
      <small>рядом: {survivors.length} выживших</small>
    </aside>
  );
}
