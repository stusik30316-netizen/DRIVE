import type { PlayerPosition } from './gameTypes';
import { drawIslandWorldDetails } from './renderIslandWorld';

export function drawIslandBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  viewer: PlayerPosition,
) {
  const time = performance.now() * 0.001;
  const horizon = height * 0.52;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#65a9c8');
  sky.addColorStop(0.72, '#a7d2d7');
  sky.addColorStop(1, '#e8d9ae');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizon);

  const sunX = width * 0.78;
  const sunY = height * 0.16;
  const sunlight = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, height * 0.2);
  sunlight.addColorStop(0, '#fff7cddd');
  sunlight.addColorStop(0.18, '#fff1b966');
  sunlight.addColorStop(1, '#fff1b900');
  ctx.fillStyle = sunlight;
  ctx.fillRect(0, 0, width, horizon);

  ctx.fillStyle = '#f5f2df80';
  [[0.18, 0.19, 0.1], [0.43, 0.12, 0.07], [0.66, 0.28, 0.08]].forEach(([x, y, size], index) => {
    const drift = ((time * (4 + index) - viewer.angle * 90) % (width * 1.25)) / width;
    const cloudX = ((x + drift + 1.2) % 1.2) - 0.1;
    ctx.beginPath();
    ctx.ellipse(width * cloudX, height * y, width * size, height * 0.025, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#315d4c66';
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(0, horizon * 0.82);
  ctx.quadraticCurveTo(width * 0.12, horizon * 0.6, width * 0.26, horizon * 0.9);
  ctx.quadraticCurveTo(width * 0.42, horizon * 0.68, width * 0.58, horizon * 0.91);
  ctx.quadraticCurveTo(width * 0.77, horizon * 0.65, width, horizon * 0.86);
  ctx.lineTo(width, horizon);
  ctx.closePath();
  ctx.fill();

  const ocean = ctx.createLinearGradient(0, horizon - height * 0.07, 0, horizon + height * 0.04);
  ocean.addColorStop(0, '#237b9b');
  ocean.addColorStop(0.55, '#37a9b8');
  ocean.addColorStop(1, '#92d8ce');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, horizon - height * 0.07, width, height * 0.11);
  const waveTime = time;
  for (let wave = 0; wave < 5; wave += 1) {
    const waveY = horizon - height * (0.052 - wave * 0.016);
    ctx.strokeStyle = wave % 2 ? '#d9faf07a' : '#9ce0e077';
    ctx.lineWidth = Math.max(1, height * 0.002);
    ctx.beginPath();
    for (let x = 0; x <= width; x += 18) {
      const y = waveY + Math.sin(x * 0.018 + waveTime * 1.8 + wave) * (2 + wave);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const ground = ctx.createLinearGradient(0, horizon, 0, height);
  ground.addColorStop(0, '#dfc98c');
  ground.addColorStop(0.58, '#c9ae6d');
  ground.addColorStop(1, '#8f7b4c');
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizon, width, height - horizon);

  for (let grain = 0; grain < 42; grain += 1) {
    const x = ((((grain * 137) % 991) / 991 + viewer.x * 0.003) % 1) * width;
    const progress = ((grain * 83) % 983) / 983;
    const y = horizon + progress * progress * (height - horizon);
    const radius = 0.5 + progress * 2.2;
    ctx.fillStyle = grain % 3 ? '#695b362b' : '#f4dfa038';
    ctx.beginPath();
    ctx.ellipse(x, y, radius * 1.8, radius, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#d5c38c18';
  for (let line = 1; line < 8; line += 1) {
    const progress = line / 8;
    const y = horizon + progress * progress * (height - horizon);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  const vanishingX = width / 2 - Math.sin(viewer.angle) * width * 0.04;
  ctx.strokeStyle = '#574b2b24';
  ctx.lineWidth = Math.max(1, height * 0.0015);
  for (let ray = -5; ray <= 5; ray += 1) {
    ctx.beginPath();
    ctx.moveTo(vanishingX, horizon);
    ctx.lineTo(width / 2 + ray * width * 0.18, height);
    ctx.stroke();
  }
  drawIslandWorldDetails(ctx, width, height, viewer);
}

export function drawIslandAtmosphere(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const haze = ctx.createLinearGradient(0, height * 0.38, 0, height * 0.7);
  haze.addColorStop(0, '#e8dcba00');
  haze.addColorStop(0.45, '#e8dcba20');
  haze.addColorStop(1, '#e8dcba00');
  ctx.fillStyle = haze;
  ctx.fillRect(0, height * 0.35, width, height * 0.4);

  const vignette = ctx.createRadialGradient(
    width / 2, height / 2, Math.min(width, height) * 0.25,
    width / 2, height / 2, Math.max(width, height) * 0.72,
  );
  vignette.addColorStop(0.55, '#07140d00');
  vignette.addColorStop(1, '#07140d66');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#192f20aa';
  ctx.lineWidth = Math.max(1, height / 500);
  for (let index = 0; index < 34; index += 1) {
    const x = ((index * 83) % 997) / 997 * width;
    const bladeHeight = height * (0.018 + (index % 5) * 0.006);
    ctx.beginPath();
    ctx.moveTo(x, height);
    ctx.quadraticCurveTo(x + (index % 2 ? 5 : -5), height - bladeHeight * 0.55, x + (index % 3 - 1) * 8, height - bladeHeight);
    ctx.stroke();
  }
}
