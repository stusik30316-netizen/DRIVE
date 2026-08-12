import type { RoadWorld } from './roadTypes';

function drawMirror(context: CanvasRenderingContext2D, x: number, y: number, size: number, side: number) {
  context.strokeStyle = '#1b1d1e'; context.lineWidth = size * .045;
  context.beginPath(); context.moveTo(x - side * size * .1, y + size * .34); context.lineTo(x, y); context.stroke();
  context.fillStyle = '#0b0d0e'; context.beginPath(); context.ellipse(x, y, size * .38, size * .23, side * .22, 0, Math.PI * 2); context.fill();
  const glass = context.createLinearGradient(0, y - size * .2, 0, y + size * .2);
  glass.addColorStop(0, '#9fc5d8'); glass.addColorStop(.55, '#55798b'); glass.addColorStop(1, '#273d46');
  context.fillStyle = glass; context.beginPath(); context.ellipse(x, y, size * .31, size * .17, side * .22, 0, Math.PI * 2); context.fill();
  context.fillStyle = '#ffffff35'; context.beginPath(); context.ellipse(x - size * .08, y - size * .07, size * .12, size * .035, side * .22, 0, Math.PI * 2); context.fill();
}

function drawHand(context: CanvasRenderingContext2D, x: number, y: number, size: number, side: number, active: boolean) {
  context.save(); context.translate(x, y); context.rotate(side * (active ? .18 : .05));
  const glove = context.createLinearGradient(0, -size * .2, 0, size * .3);
  glove.addColorStop(0, '#303437'); glove.addColorStop(1, '#0c0e0f'); context.fillStyle = glove;
  context.beginPath(); context.roundRect(-size * .3, -size * .18, size * .6, size * .44, size * .15); context.fill();
  context.strokeStyle = '#686c6d'; context.lineWidth = Math.max(1, size * .025);
  for (let finger = -2; finger <= 2; finger += 1) {
    context.beginPath(); context.moveTo(finger * size * .09, -size * .12); context.lineTo(finger * size * .09, size * .09); context.stroke();
  }
  context.restore();
}

function drawDashboard(context: CanvasRenderingContext2D, world: RoadWorld, width: number, height: number, unit: number) {
  const x = width / 2; const y = height * .83;
  context.fillStyle = '#0b0e10'; context.beginPath(); context.roundRect(x - unit * .105, y - unit * .085, unit * .21, unit * .13, unit * .025); context.fill();
  context.strokeStyle = '#555b5d'; context.lineWidth = unit * .006; context.stroke();
  context.fillStyle = '#b8d8cf'; context.font = `800 ${unit * .055}px Inter, sans-serif`; context.textAlign = 'center';
  context.fillText(String(Math.round(world.speed)), x, y - unit * .008);
  context.fillStyle = '#77958d'; context.font = `700 ${unit * .018}px Inter, sans-serif`; context.fillText('км/ч', x, y + unit * .025);
  context.fillStyle = world.braking ? '#ff382e' : world.throttle ? '#56d36d' : '#d9a83d';
  context.beginPath(); context.arc(x + unit * .073, y - unit * .06, unit * .009, 0, Math.PI * 2); context.fill();
}

export function drawCockpit(context: CanvasRenderingContext2D, world: RoadWorld, width: number, height: number) {
  const unit = Math.min(width, height * 1.55);
  const vibration = Math.sin(world.elapsed * 34) * world.speed / 180;
  context.save(); context.translate(width / 2, height * .91 + vibration); context.rotate(world.lean * -.075); context.translate(-width / 2, -height * .91);
  drawMirror(context, width / 2 - unit * .29, height * .66, unit * .16, -1);
  drawMirror(context, width / 2 + unit * .29, height * .66, unit * .16, 1);

  context.strokeStyle = '#242729'; context.lineWidth = unit * .025; context.lineCap = 'round';
  context.beginPath(); context.moveTo(width / 2 - unit * .31, height * .8); context.quadraticCurveTo(width / 2, height * .72, width / 2 + unit * .31, height * .8); context.stroke();
  context.fillStyle = '#111314';
  context.beginPath(); context.roundRect(width / 2 - unit * .37, height * .765, unit * .16, unit * .055, unit * .018); context.fill();
  context.beginPath(); context.roundRect(width / 2 + unit * .21, height * .765 + (world.throttle ? unit * .008 : 0), unit * .16, unit * .055, unit * .018); context.fill();

  context.strokeStyle = world.braking ? '#eeeeea' : '#898d8d'; context.lineWidth = unit * .009;
  context.beginPath(); context.moveTo(width / 2 + unit * .24, height * .775); context.quadraticCurveTo(width / 2 + unit * .31, height * (.79 + (world.braking ? .015 : 0)), width / 2 + unit * .36, height * .75); context.stroke();
  drawHand(context, width / 2 - unit * .29, height * .82, unit * .15, -1, false);
  drawHand(context, width / 2 + unit * .29, height * .82, unit * .15, 1, world.throttle || world.braking);

  const tank = context.createLinearGradient(width / 2, height * .82, width / 2, height);
  tank.addColorStop(0, '#d84a3b'); tank.addColorStop(.5, '#99251f'); tank.addColorStop(1, '#4e1110'); context.fillStyle = tank;
  context.beginPath(); context.moveTo(width / 2 - unit * .16, height); context.quadraticCurveTo(width / 2 - unit * .12, height * .84, width / 2, height * .8);
  context.quadraticCurveTo(width / 2 + unit * .12, height * .84, width / 2 + unit * .16, height); context.fill();
  context.fillStyle = '#c8c9c4'; context.beginPath(); context.ellipse(width / 2, height * .9, unit * .045, unit * .025, 0, 0, Math.PI * 2); context.fill();
  drawDashboard(context, world, width, height, unit);
  context.restore();
}
