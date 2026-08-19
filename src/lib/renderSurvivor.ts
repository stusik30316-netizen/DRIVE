import type { OnlinePlayer, SurvivorAppearance } from './gameTypes';

type Colors = { skin: string; hair: string; shirt: string; coat?: string };

const colors: Record<SurvivorAppearance, Colors> = {
  'Рик': { skin: '#d7b49a', hair: '#a9e8ef', shirt: '#91d8dc', coat: '#edf2ed' },
  'Морти': { skin: '#d8ad83', hair: '#59351f', shirt: '#f0d34e' },
  'Джессика': { skin: '#e3b08d', hair: '#d26f32', shirt: '#e49ab2' },
  'Саммер': { skin: '#d9a47e', hair: '#c94f2d', shirt: '#d84b78' },
  'Бет': { skin: '#deb18e', hair: '#e7c75b', shirt: '#ba4a48' },
  'Джерри': { skin: '#d4a37e', hair: '#704324', shirt: '#5fa878' },
  'Выживший': { skin: '#ad7659', hair: '#30251f', shirt: '#496f75' },
};

function drawHair(ctx: CanvasRenderingContext2D, appearance: SurvivorAppearance, size: number) {
  if (appearance === 'Рик') {
    ctx.fillStyle = colors[appearance].hair;
    for (let spike = -2; spike <= 2; spike += 1) {
      ctx.beginPath();
      ctx.moveTo(spike * size * 0.055, -size * 0.65);
      ctx.lineTo(spike * size * 0.13, -size * (0.94 - Math.abs(spike) * 0.06));
      ctx.lineTo((spike + 1) * size * 0.06, -size * 0.64);
      ctx.fill();
    }
    return;
  }
  ctx.beginPath();
  ctx.arc(0, -size * 0.61, size * 0.16, Math.PI, Math.PI * 2);
  ctx.fill();
  if (appearance === 'Саммер') ctx.fillRect(size * 0.1, -size * 0.67, size * 0.08, size * 0.28);
}

export function drawSurvivorSprite(
  ctx: CanvasRenderingContext2D,
  player: OnlinePlayer,
  screenX: number,
  groundY: number,
  size: number,
) {
  const appearance = player.appearance ?? 'Выживший';
  const palette = colors[appearance];
  ctx.save();
  ctx.translate(screenX, groundY);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1e2526';
  ctx.lineWidth = size * 0.075;
  ctx.beginPath();
  ctx.moveTo(-size * 0.07, -size * 0.27); ctx.lineTo(-size * 0.1, 0);
  ctx.moveTo(size * 0.07, -size * 0.27); ctx.lineTo(size * 0.1, 0);
  ctx.stroke();
  ctx.fillStyle = palette.coat ?? palette.shirt;
  ctx.beginPath();
  ctx.roundRect(-size * 0.2, -size * 0.59, size * 0.4, size * 0.36, size * 0.08);
  ctx.fill();
  ctx.strokeStyle = palette.skin;
  ctx.lineWidth = size * 0.065;
  ctx.beginPath();
  ctx.moveTo(-size * 0.17, -size * 0.51); ctx.lineTo(-size * 0.27, -size * 0.3);
  ctx.moveTo(size * 0.17, -size * 0.51); ctx.lineTo(size * 0.27, -size * 0.3);
  ctx.stroke();
  ctx.fillStyle = palette.skin;
  ctx.beginPath(); ctx.ellipse(0, -size * 0.68, size * 0.14, size * 0.18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = palette.hair;
  drawHair(ctx, appearance, size);
  ctx.fillStyle = '#f7f7ed';
  ctx.beginPath(); ctx.ellipse(-size * 0.05, -size * 0.69, size * 0.035, size * 0.025, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(size * 0.05, -size * 0.69, size * 0.035, size * 0.025, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#29231f';
  ctx.beginPath(); ctx.arc(-size * 0.045, -size * 0.69, size * 0.012, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(size * 0.045, -size * 0.69, size * 0.012, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
