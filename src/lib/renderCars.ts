import type { RoadWorld, TrafficCar } from './roadTypes';
import { HORIZON_RATIO, roadCenter } from './roadProjection';

const rearSprite = new Image();
rearSprite.src = '/assets/traffic-car-rear.png';
const frontSprite = new Image();
frontSprite.src = '/assets/traffic-car-front.png';

const shade = (hex: string, amount: number) => {
  const value = Number.parseInt(hex.slice(1), 16);
  const channel = (shift: number) => Math.min(255, Math.round(((value >> shift) & 255) * amount));
  return `rgb(${channel(16)} ${channel(8)} ${channel(0)})`;
};

function drawWheel(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  context.fillStyle = '#0a0b0c';
  context.beginPath(); context.roundRect(x - width / 2, y - height / 2, width, height, width * .25); context.fill();
  context.fillStyle = '#747779'; context.beginPath(); context.ellipse(x, y, width * .22, height * .27, 0, 0, Math.PI * 2); context.fill();
}

function drawLight(context: CanvasRenderingContext2D, x: number, y: number, width: number, braking: boolean) {
  if (braking) {
    const glow = context.createRadialGradient(x, y, 0, x, y, width * 2.2);
    glow.addColorStop(0, '#ff453bd0'); glow.addColorStop(1, '#ff1d1200');
    context.fillStyle = glow; context.fillRect(x - width * 2.2, y - width * 2.2, width * 4.4, width * 4.4);
  }
  context.fillStyle = braking ? '#ff3b30' : '#a51916';
  context.beginPath(); context.roundRect(x - width / 2, y - width * .3, width, width * .6, width * .12); context.fill();
  context.fillStyle = '#ffb0a5'; context.fillRect(x - width * .32, y - width * .18, width * .45, Math.max(1, width * .1));
}

function drawHeadlight(context: CanvasRenderingContext2D, x: number, y: number, width: number) {
  const glow = context.createRadialGradient(x, y, 0, x, y, width * 2.5);
  glow.addColorStop(0, '#fffbd8c9'); glow.addColorStop(1, '#fff3a800');
  context.fillStyle = glow; context.fillRect(x - width * 2.5, y - width * 2.5, width * 5, width * 5);
  context.fillStyle = '#fff8cf';
  context.beginPath(); context.roundRect(x - width / 2, y - width * .3, width, width * .6, width * .15); context.fill();
}

function drawCar(context: CanvasRenderingContext2D, car: TrafficCar, x: number, y: number, width: number) {
  const ratio = car.body === 'suv' ? .86 : car.body === 'hatchback' ? .78 : .7;
  const height = width * ratio; const left = x - width / 2; const top = y - height;
  context.save();
  context.fillStyle = '#07101570';
  context.beginPath(); context.ellipse(x, y, width * .59, height * .11, 0, 0, Math.PI * 2); context.fill();
  drawWheel(context, left + width * .08, y - height * .2, width * .15, height * .31);
  drawWheel(context, left + width * .92, y - height * .2, width * .15, height * .31);

  const paint = context.createLinearGradient(left, top, left + width, y);
  paint.addColorStop(0, shade(car.color, 1.2)); paint.addColorStop(.5, car.color); paint.addColorStop(1, shade(car.color, .62));
  context.fillStyle = paint; context.beginPath();
  context.moveTo(left + width * .07, y - height * .12);
  context.quadraticCurveTo(left, y - height * .3, left + width * .12, y - height * .55);
  context.lineTo(left + width * .24, top + height * .13);
  context.quadraticCurveTo(x, top - (car.body === 'suv' ? 0 : height * .025), left + width * .76, top + height * .13);
  context.lineTo(left + width * .88, y - height * .55);
  context.quadraticCurveTo(left + width, y - height * .3, left + width * .93, y - height * .12);
  context.closePath(); context.fill();

  const glass = context.createLinearGradient(0, top, 0, top + height * .43);
  glass.addColorStop(0, '#8cb2c4'); glass.addColorStop(.38, '#304d5a'); glass.addColorStop(1, '#101c22');
  context.fillStyle = glass; context.beginPath();
  context.moveTo(left + width * .28, top + height * .16); context.quadraticCurveTo(x, top + height * .05, left + width * .72, top + height * .16);
  context.lineTo(left + width * .8, top + height * .46); context.lineTo(left + width * .2, top + height * .46); context.closePath(); context.fill();
  context.fillStyle = '#dcecf035';
  context.beginPath(); context.moveTo(left + width * .3, top + height * .18); context.lineTo(x - width * .03, top + height * .1);
  context.lineTo(left + width * .36, top + height * .42); context.lineTo(left + width * .24, top + height * .42); context.closePath(); context.fill();

  context.strokeStyle = '#ffffff26'; context.lineWidth = Math.max(1, width * .012);
  context.beginPath(); context.moveTo(left + width * .1, y - height * .51); context.quadraticCurveTo(x, y - height * .43, left + width * .9, y - height * .51); context.stroke();
  if (car.direction === 'oncoming') {
    drawHeadlight(context, left + width * .2, y - height * .29, width * .2);
    drawHeadlight(context, left + width * .8, y - height * .29, width * .2);
    context.fillStyle = '#16191a';
    context.beginPath(); context.roundRect(x - width * .2, y - height * .25, width * .4, height * .13, width * .025); context.fill();
    context.strokeStyle = '#6a6d6d'; context.lineWidth = Math.max(1, width * .012);
    for (let line = -1; line <= 1; line += 1) {
      context.beginPath(); context.moveTo(x - width * .16, y - height * (.2 + line * .035));
      context.lineTo(x + width * .16, y - height * (.2 + line * .035)); context.stroke();
    }
  } else {
    const braking = car.speed < 76;
    drawLight(context, left + width * .19, y - height * .3, width * .17, braking);
    drawLight(context, left + width * .81, y - height * .3, width * .17, braking);
  }

  context.fillStyle = '#191b1c'; context.beginPath(); context.roundRect(left + width * .08, y - height * .14, width * .84, height * .08, width * .02); context.fill();
  context.fillStyle = '#deddd5'; context.beginPath(); context.roundRect(x - width * .13, y - height * .22, width * .26, height * .095, width * .012); context.fill();
  context.fillStyle = '#343738'; context.fillRect(x - width * .085, y - height * .19, width * .17, Math.max(1, height * .018));
  context.fillStyle = '#c9ccca'; context.beginPath(); context.arc(x, y - height * .38, width * .022, 0, Math.PI * 2); context.fill();
  if (car.body === 'suv') {
    context.strokeStyle = '#bfc2c1'; context.lineWidth = Math.max(1, width * .015);
    context.beginPath(); context.moveTo(left + width * .27, top + height * .035); context.lineTo(left + width * .73, top + height * .035); context.stroke();
  }
  context.restore();
}

function drawSpriteCar(context: CanvasRenderingContext2D, car: TrafficCar, x: number, y: number, width: number) {
  const isOncoming = car.direction === 'oncoming';
  const sprite = isOncoming ? frontSprite : rearSprite;
  const spriteSize = width * (isOncoming ? 1.22 : 1.08);
  const bottomRatio = isOncoming ? .825 : .858;
  context.fillStyle = '#06101770';
  context.beginPath(); context.ellipse(x, y, width * .54, width * .09, 0, 0, Math.PI * 2); context.fill();
  context.drawImage(sprite, x - spriteSize / 2, y - spriteSize * bottomRatio, spriteSize, spriteSize);
}

export function drawTraffic(context: CanvasRenderingContext2D, world: RoadWorld, width: number, height: number) {
  const horizon = height * HORIZON_RATIO;
  [...world.traffic].sort((a, b) => b.z - a.z).forEach((car) => {
    if (car.z < -8 || car.z > 700) return;
    const closeness = 1 - Math.max(0, car.z) / 700;
    const y = horizon + closeness ** 2 * (height - horizon);
    const roadHalf = width * (.034 + closeness * .535);
    const x = roadCenter(world, car.z / (700 / 52), width) + car.lane * roadHalf * .78;
    const bodyScale = car.body === 'suv' ? 1.08 : car.body === 'hatchback' ? .96 : 1;
    context.globalAlpha = .5 + closeness * .5;
    const carWidth = Math.max(5, width * .1 * closeness * bodyScale);
    const sprite = car.direction === 'oncoming' ? frontSprite : rearSprite;
    if (sprite.complete && sprite.naturalWidth > 0) drawSpriteCar(context, car, x, y, carWidth);
    else drawCar(context, car, x, y, carWidth);
    context.globalAlpha = 1;
  });
}
