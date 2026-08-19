import { islandMap } from './islandMap';
import type { Animal, OnlinePlayer, PlayerPosition, TaskTarget } from './gameTypes';
import { drawIslandAtmosphere, drawIslandBackground } from './renderIslandEnvironment';
import { drawAnimalSprite } from './renderAnimal';
import { drawPalmTrees } from './renderIslandScenery';
import { drawIslandTraps } from './renderIslandTraps';
import { drawTaskTargets } from './renderTaskTargets';
import { drawSurvivorSprite } from './renderSurvivor';
import { drawAmmoPickups } from './renderAmmoPickups';
import { drawIslandRocks } from './renderIslandLandmarks';
import type { AmmoPickup } from './useAmmo';
import type { WorldResource } from './worldResources';
import { drawWorldResources } from './renderWorldResources';

const FOV = Math.PI * 0.42;

function drawGroundShadow(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const shadow = ctx.createRadialGradient(x, y, 0, x, y, size * 0.34);
  shadow.addColorStop(0, '#0710088c');
  shadow.addColorStop(1, '#07100800');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(x, y, size * 0.38, size * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
}

function wallDistance(x: number, y: number, angle: number) {
  const step = 0.08;
  for (let distance = 0; distance < 24; distance += step) {
    const mapX = Math.floor(x + Math.cos(angle) * distance);
    const mapY = Math.floor(y + Math.sin(angle) * distance);
    const tile = islandMap[mapY]?.[mapX];
    if (tile && tile !== '0' && tile !== '2') return { distance, tile };
  }
  return { distance: 24, tile: '1' };
}

function drawPlayer(ctx: CanvasRenderingContext2D, width: number, height: number, viewer: PlayerPosition, player: OnlinePlayer) {
  const dx = player.x - viewer.x;
  const dy = player.y - viewer.y;
  const distance = Math.hypot(dx, dy);
  let relative = Math.atan2(dy, dx) - viewer.angle;
  while (relative > Math.PI) relative -= Math.PI * 2;
  while (relative < -Math.PI) relative += Math.PI * 2;
  if (Math.abs(relative) > FOV / 2 || distance < 0.2) return;
  const screenX = width / 2 + (relative / FOV) * width;
  const size = Math.min(height * 0.9, height * 1.55 / distance);
  const wall = wallDistance(viewer.x, viewer.y, Math.atan2(dy, dx));
  if (wall.distance < distance) return;
  const groundY = height / 2 + size * 0.52;
  drawGroundShadow(ctx, screenX, groundY, size);
  drawSurvivorSprite(ctx, player, screenX, groundY, size);
  ctx.font = `700 ${Math.max(11, size * 0.1)}px Inter`;
  ctx.textAlign = 'center';
  ctx.lineWidth = Math.max(2, size * 0.025);
  ctx.strokeStyle = '#09100ddd';
  ctx.fillStyle = '#fff';
  const npcDetails = player.isNpc && player.npcStatus ? ` · ${player.npcStatus}` : '';
  ctx.strokeText(`${player.isNpc ? 'NPC · ' : ''}${player.name}${npcDetails}`, screenX, height / 2 - size * 0.43);
  ctx.fillText(`${player.isNpc ? 'NPC · ' : ''}${player.name}${npcDetails}`, screenX, height / 2 - size * 0.43);
  if (player.isNpc && player.health !== undefined) {
    ctx.fillStyle = '#361814';
    ctx.fillRect(screenX - size * 0.3, height / 2 - size * 0.38, size * 0.6, 4);
    ctx.fillStyle = player.health > 35 ? '#75b66b' : '#d85f4c';
    ctx.fillRect(screenX - size * 0.3, height / 2 - size * 0.38, size * 0.6 * (player.health / 100), 4);
  }
}

function drawAnimal(ctx: CanvasRenderingContext2D, width: number, height: number, viewer: PlayerPosition, animal: Animal) {
  if (animal.health <= 0) return;
  const dx = animal.x - viewer.x;
  const dy = animal.y - viewer.y;
  const distance = Math.hypot(dx, dy);
  let relative = Math.atan2(dy, dx) - viewer.angle;
  while (relative > Math.PI) relative -= Math.PI * 2;
  while (relative < -Math.PI) relative += Math.PI * 2;
  if (Math.abs(relative) > FOV / 2 || distance < 0.2) return;
  if (wallDistance(viewer.x, viewer.y, Math.atan2(dy, dx)).distance < distance) return;
  const screenX = width / 2 + (relative / FOV) * width;
  const size = Math.min(height * 0.72, height * 1.25 / distance);
  const groundY = height / 2 + size * 0.38;
  drawGroundShadow(ctx, screenX, groundY, size);
  drawAnimalSprite(ctx, animal, screenX, groundY, size);
  ctx.font = `700 ${Math.max(11, size * 0.1)}px Inter`;
  ctx.textAlign = 'center';
  ctx.lineWidth = Math.max(2, size * 0.025);
  ctx.strokeStyle = '#09100ddd';
  ctx.fillStyle = '#fff';
  ctx.strokeText(animal.kind, screenX, height / 2 - size * 0.35);
  ctx.fillText(animal.kind, screenX, height / 2 - size * 0.35);
  ctx.fillStyle = '#281b17aa';
  ctx.fillRect(screenX - size * 0.3, height / 2 - size * 0.29, size * 0.6, 5);
  ctx.fillStyle = '#75cc72';
  ctx.fillRect(screenX - size * 0.3, height / 2 - size * 0.29, size * 0.6 * (animal.health / animal.maxHealth), 5);
}

export function renderIsland(canvas: HTMLCanvasElement, viewer: PlayerPosition, players: OnlinePlayer[], animals: Animal[], targets: TaskTarget[], ammoPickups: AmmoPickup[], resources: WorldResource[]) {
  const reducedEffects = document.documentElement.dataset.reducedEffects === 'true';
  const mobile = document.documentElement.dataset.device === 'mobile';
  const scale = Math.min(window.devicePixelRatio || 1, reducedEffects || mobile ? 1 : 1.35);
  const width = Math.floor(canvas.clientWidth * scale);
  const height = Math.floor(canvas.clientHeight * scale);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  drawIslandBackground(ctx, width, height, viewer);
  ctx.save();
  ctx.translate(0, Math.sin(performance.now() * 0.0017) * Math.max(1, height * 0.0015));
  drawIslandTraps(ctx, width, height, viewer, FOV);
  drawIslandRocks(ctx, width, height, viewer, FOV, wallDistance);
  drawPalmTrees(ctx, width, height, viewer, FOV, wallDistance);
  drawTaskTargets(ctx, width, height, viewer, targets, FOV);
  drawAmmoPickups(ctx, width, height, viewer, ammoPickups, FOV);
  drawWorldResources(ctx, width, height, viewer, resources, FOV);
  [...players].sort((a, b) => Math.hypot(b.x - viewer.x, b.y - viewer.y) - Math.hypot(a.x - viewer.x, a.y - viewer.y))
    .forEach((player) => drawPlayer(ctx, width, height, viewer, player));
  [...animals].sort((a, b) => Math.hypot(b.x - viewer.x, b.y - viewer.y) - Math.hypot(a.x - viewer.x, a.y - viewer.y))
    .forEach((animal) => drawAnimal(ctx, width, height, viewer, animal));
  ctx.restore();
  drawIslandAtmosphere(ctx, width, height);
}
