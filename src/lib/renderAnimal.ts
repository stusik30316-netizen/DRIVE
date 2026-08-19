import type { Animal, AnimalKind } from './gameTypes';

type MammalStyle = {
  body: string;
  dark: string;
  bodyWidth: number;
  bodyHeight: number;
  legLength: number;
};

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function line(ctx: CanvasRenderingContext2D, color: string, width: number, points: number[]) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let index = 2; index < points.length; index += 2) ctx.lineTo(points[index], points[index + 1]);
  ctx.stroke();
}

function drawMammal(ctx: CanvasRenderingContext2D, kind: AnimalKind, style: MammalStyle) {
  ellipse(ctx, -2, 2, style.bodyWidth, style.bodyHeight, style.dark);
  ellipse(ctx, -4, -1, style.bodyWidth * 0.94, style.bodyHeight * 0.88, style.body);
  line(ctx, style.dark, 7, [-20, 12, -20, style.legLength, -22, style.legLength + 5]);
  line(ctx, style.dark, 7, [12, 12, 13, style.legLength, 15, style.legLength + 5]);
  line(ctx, style.body, 6, [-10, 12, -9, style.legLength, -7, style.legLength + 5]);
  line(ctx, style.body, 6, [21, 9, 21, style.legLength, 23, style.legLength + 5]);
  ellipse(ctx, 29, -8, 13, kind === 'Кабан' ? 9 : 12, style.body);
  ellipse(ctx, 38, -5, kind === 'Кабан' ? 10 : 7, 5, style.dark);
  ellipse(ctx, 33, -11, 1.7, 1.7, '#14130f');

  if (kind === 'Корова') {
    ellipse(ctx, -4, 8, 10, 7, '#eee7d7');
    ellipse(ctx, 10, -3, 8, 7, '#49392e');
    line(ctx, '#ded6bd', 3, [25, -18, 20, -25]);
    line(ctx, '#ded6bd', 3, [34, -18, 39, -25]);
  } else if (kind === 'Баран') {
    for (let x = -25; x < 19; x += 9) ellipse(ctx, x, -3, 9, 9, '#ded6bd');
    ctx.strokeStyle = '#927552'; ctx.lineWidth = 5; ctx.beginPath();
    ctx.arc(30, -10, 11, -Math.PI * 0.7, Math.PI * 0.9); ctx.stroke();
  } else if (kind === 'Коза') {
    line(ctx, '#c8b99b', 3, [27, -18, 24, -30]);
    line(ctx, '#c8b99b', 3, [34, -18, 38, -30]);
    line(ctx, style.dark, 4, [37, 1, 34, 11]);
  } else if (kind === 'Кабан') {
    line(ctx, '#d8c9a4', 3, [39, -3, 45, 2]);
    line(ctx, '#4b3026', 3, [-31, -1, -38, -11]);
    for (let x = -22; x < 20; x += 7) line(ctx, '#32231d', 2, [x, -14, x + 2, -20]);
  } else if (kind === 'Молодой лев') {
    ellipse(ctx, 27, -9, 18, 18, '#8c5026');
    ellipse(ctx, 30, -8, 12, 11, style.body);
    line(ctx, style.dark, 3, [-31, 0, -42, -12, -38, -19]);
  }
}

function drawGoose(ctx: CanvasRenderingContext2D) {
  ellipse(ctx, -5, 7, 29, 16, '#eee9dc');
  ellipse(ctx, -8, 8, 19, 11, '#d7d3c8');
  line(ctx, '#eee9dc', 12, [15, 1, 24, -18, 28, -34]);
  ellipse(ctx, 29, -38, 10, 9, '#f4f1e9');
  ctx.fillStyle = '#d9892d'; ctx.beginPath(); ctx.moveTo(37, -40); ctx.lineTo(52, -36); ctx.lineTo(37, -33); ctx.fill();
  ellipse(ctx, 31, -41, 1.7, 1.7, '#111');
  line(ctx, '#c77a25', 3, [-14, 19, -17, 33, -23, 36]);
  line(ctx, '#c77a25', 3, [3, 19, 7, 33, 13, 36]);
}

function drawCrab(ctx: CanvasRenderingContext2D) {
  ellipse(ctx, 0, 8, 28, 17, '#a83f2f');
  ellipse(ctx, 0, 3, 25, 13, '#d55b3f');
  for (const side of [-1, 1]) {
    for (let row = 0; row < 3; row += 1) line(ctx, '#9e382b', 4, [side * 16, 12 + row * 3, side * (32 + row * 5), 20 + row * 7]);
    line(ctx, '#b94732', 6, [side * 20, 0, side * 36, -12]);
    ellipse(ctx, side * 43, -17, 11, 9, '#c94c35');
    ctx.strokeStyle = '#6d271f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(side * 43, -17); ctx.lineTo(side * 50, -22); ctx.stroke();
  }
  ellipse(ctx, -9, -7, 3, 3, '#17130f');
  ellipse(ctx, 9, -7, 3, 3, '#17130f');
}

export function drawAnimalSprite(ctx: CanvasRenderingContext2D, animal: Animal, x: number, groundY: number, size: number) {
  ctx.save();
  const seed = animal.id.split('').reduce((total, letter) => total + letter.charCodeAt(0), 0);
  const movement = Math.sin(performance.now() * 0.012 + seed) * size * 0.012;
  ctx.translate(x, groundY - size * 0.25 + movement);
  ctx.scale(size / 100, size / 100);
  ctx.shadowColor = '#08120da0'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 7;
  if (animal.kind === 'Гусь') drawGoose(ctx);
  else if (animal.kind === 'Краб') drawCrab(ctx);
  else {
    const styles: Record<Exclude<AnimalKind, 'Гусь' | 'Краб'>, MammalStyle> = {
      'Баран': { body: '#ddd3ba', dark: '#665642', bodyWidth: 31, bodyHeight: 18, legLength: 31 },
      'Молодой лев': { body: '#bd7635', dark: '#75411f', bodyWidth: 34, bodyHeight: 16, legLength: 32 },
      'Кабан': { body: '#50372b', dark: '#30241e', bodyWidth: 35, bodyHeight: 20, legLength: 27 },
      'Корова': { body: '#e9e1d1', dark: '#392e27', bodyWidth: 37, bodyHeight: 20, legLength: 35 },
      'Коза': { body: '#98846a', dark: '#4e4438', bodyWidth: 30, bodyHeight: 16, legLength: 34 },
    };
    drawMammal(ctx, animal.kind, styles[animal.kind]);
  }
  ctx.restore();
}
