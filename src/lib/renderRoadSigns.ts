import type { RoadWorld } from './roadTypes';
import { projectDepth, roadCenter } from './roadProjection';

type SignKind = 'speed' | 'bend' | 'noPassing';

function signPosition(world: RoadWorld, depth: number, width: number, height: number) {
  const projection = projectDepth(depth, width, height);
  return {
    size: Math.max(3, height * (.006 + projection.closeness * .075)),
    x: roadCenter(world, depth, width) + projection.halfWidth * 1.24,
    y: projection.y,
  };
}

function drawSpeedSign(context: CanvasRenderingContext2D, x: number, y: number, size: number) {
  context.fillStyle = '#f5f4ed'; context.strokeStyle = '#c62d28'; context.lineWidth = size * .12;
  context.beginPath(); context.arc(x, y, size * .5, 0, Math.PI * 2); context.fill(); context.stroke();
  context.fillStyle = '#191919'; context.font = `800 ${size * .46}px Inter, sans-serif`;
  context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillText('90', x, y + size * .03);
}

function drawBendSign(context: CanvasRenderingContext2D, x: number, y: number, size: number) {
  context.fillStyle = '#f2f0e4'; context.strokeStyle = '#c62d28'; context.lineWidth = size * .1;
  context.save(); context.translate(x, y); context.rotate(Math.PI / 4);
  context.fillRect(-size * .38, -size * .38, size * .76, size * .76); context.strokeRect(-size * .38, -size * .38, size * .76, size * .76); context.restore();
  context.strokeStyle = '#171717'; context.lineWidth = size * .1; context.lineCap = 'round';
  context.beginPath(); context.moveTo(x - size * .15, y + size * .25); context.bezierCurveTo(x + size * .25, y, x - size * .2, y - size * .05, x + size * .12, y - size * .28); context.stroke();
}

function drawNoPassing(context: CanvasRenderingContext2D, x: number, y: number, size: number) {
  context.fillStyle = '#f5f4ed'; context.strokeStyle = '#c62d28'; context.lineWidth = size * .1;
  context.beginPath(); context.arc(x, y, size * .5, 0, Math.PI * 2); context.fill(); context.stroke();
  context.fillStyle = '#171717'; context.fillRect(x - size * .26, y - size * .2, size * .18, size * .42);
  context.fillStyle = '#c52b26'; context.fillRect(x + size * .08, y - size * .2, size * .18, size * .42);
}

export function drawRoadSigns(context: CanvasRenderingContext2D, world: RoadWorld, width: number, height: number) {
  const kinds: SignKind[] = ['speed', 'bend', 'noPassing'];
  const travel = world.distance * .055;
  for (let index = 0; index < 3; index += 1) {
    const depth = ((index * 19 + 12 - travel) % 58 + 58) % 58;
    if (depth < 2 || depth > 50) continue;
    const { x, y, size } = signPosition(world, depth, width, height);
    context.strokeStyle = '#777b78'; context.lineWidth = Math.max(1, size * .09);
    context.beginPath(); context.moveTo(x, y); context.lineTo(x, y - size * 1.65); context.stroke();
    const signY = y - size * 1.72;
    if (kinds[index] === 'speed') drawSpeedSign(context, x, signY, size);
    if (kinds[index] === 'bend') drawBendSign(context, x, signY, size);
    if (kinds[index] === 'noPassing') drawNoPassing(context, x, signY, size);
  }
}
