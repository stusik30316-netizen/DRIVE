import type { PlayerPosition } from './gameTypes';
import { getIslandZone } from './islandZones';

const MAP_EDGE = 94;
const MAP_START = 2;

function distanceToCoast(viewer: PlayerPosition) {
  const dx = Math.cos(viewer.angle);
  const dy = Math.sin(viewer.angle);
  const xDistance = Math.abs(dx) < 0.001 ? Infinity
    : (dx > 0 ? MAP_EDGE - viewer.x : MAP_START - viewer.x) / dx;
  const yDistance = Math.abs(dy) < 0.001 ? Infinity
    : (dy > 0 ? MAP_EDGE - viewer.y : MAP_START - viewer.y) / dy;
  return Math.min(xDistance > 0 ? xDistance : Infinity, yDistance > 0 ? yDistance : Infinity);
}

function drawVolcano(ctx: CanvasRenderingContext2D, width: number, height: number, angle: number) {
  const horizon = height * 0.52;
  const pan = Math.sin(angle * 0.55) * width * 0.12;
  const center = width * 0.7 - pan;
  ctx.fillStyle = '#17251d99';
  ctx.beginPath();
  ctx.moveTo(center - width * 0.2, horizon);
  ctx.lineTo(center - width * 0.055, horizon * 0.54);
  ctx.quadraticCurveTo(center, horizon * 0.48, center + width * 0.055, horizon * 0.55);
  ctx.lineTo(center + width * 0.22, horizon);
  ctx.closePath();
  ctx.fill();

  const time = performance.now() * 0.00012;
  for (let puff = 0; puff < 4; puff += 1) {
    const drift = Math.sin(time + puff * 1.8) * width * 0.012;
    ctx.fillStyle = `rgba(94, 99, 88, ${0.18 - puff * 0.025})`;
    ctx.beginPath();
    ctx.ellipse(center + drift + puff * width * 0.012, horizon * (0.43 - puff * 0.09), width * (0.025 + puff * 0.009), height * (0.018 + puff * 0.006), -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawNearbyOcean(ctx: CanvasRenderingContext2D, width: number, height: number, viewer: PlayerPosition) {
  const distance = distanceToCoast(viewer);
  if (distance > 18) return;
  const closeness = Math.max(0, Math.min(1, (18 - distance) / 15));
  const waterTop = height * (0.74 - closeness * 0.2);
  const water = ctx.createLinearGradient(0, waterTop, 0, height);
  water.addColorStop(0, `rgba(60, 159, 166, ${0.42 + closeness * 0.25})`);
  water.addColorStop(0.35, `rgba(22, 123, 151, ${0.58 + closeness * 0.25})`);
  water.addColorStop(1, `rgba(8, 72, 111, ${0.72 + closeness * 0.2})`);
  ctx.fillStyle = water;
  ctx.fillRect(0, waterTop, width, height - waterTop);

  const time = performance.now() * 0.002;
  for (let wave = 0; wave < 5; wave += 1) {
    const y = waterTop + wave * height * 0.065;
    ctx.strokeStyle = wave === 0 ? '#f4f0d5cc' : '#bce8df70';
    ctx.lineWidth = Math.max(1, height * (wave === 0 ? 0.004 : 0.002));
    ctx.beginPath();
    for (let x = 0; x <= width + 16; x += 16) {
      const waveY = y + Math.sin(x * 0.024 + time + wave) * (2 + wave * 0.7);
      if (x === 0) ctx.moveTo(x, waveY); else ctx.lineTo(x, waveY);
    }
    ctx.stroke();
  }
}

function drawZoneMood(ctx: CanvasRenderingContext2D, width: number, height: number, viewer: PlayerPosition) {
  const colors = {
    camp: '#e3ad6c0d',
    beach: '#f1d38a12',
    jungle: '#285b321c',
    cliffs: '#6e77731f',
    volcano: '#332f2a2e',
  };
  const mood = ctx.createLinearGradient(0, height * 0.42, 0, height);
  mood.addColorStop(0, '#00000000');
  mood.addColorStop(1, colors[getIslandZone(viewer)]);
  ctx.fillStyle = mood;
  ctx.fillRect(0, height * 0.42, width, height * 0.58);
}

export function drawIslandWorldDetails(ctx: CanvasRenderingContext2D, width: number, height: number, viewer: PlayerPosition) {
  drawVolcano(ctx, width, height, viewer.angle);
  drawZoneMood(ctx, width, height, viewer);
  drawNearbyOcean(ctx, width, height, viewer);
}
