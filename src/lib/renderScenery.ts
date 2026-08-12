import type { RoadWorld } from './roadTypes';
import { HORIZON_RATIO, projectDepth, roadCenter } from './roadProjection';

function mountainLayer(context: CanvasRenderingContext2D, width: number, baseY: number, color: string, scale: number) {
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(0, baseY);
  for (let x = 0; x <= width; x += width / 12) {
    const peak = Math.sin(x * .016 + scale) * .45 + Math.sin(x * .031) * .2 + .5;
    context.lineTo(x, baseY - peak * scale);
  }
  context.lineTo(width, baseY); context.closePath(); context.fill();
}

export function drawLandscape(context: CanvasRenderingContext2D, world: RoadWorld, width: number, height: number) {
  const horizon = height * HORIZON_RATIO;
  const sky = context.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#3f78a3'); sky.addColorStop(.58, '#91b8cf'); sky.addColorStop(1, '#d8d7c7');
  context.fillStyle = sky; context.fillRect(0, 0, width, horizon);

  const glow = context.createRadialGradient(width * .77, height * .13, 0, width * .77, height * .13, height * .16);
  glow.addColorStop(0, '#fffbe0e8'); glow.addColorStop(.2, '#ffe9a998'); glow.addColorStop(1, '#ffe5a900');
  context.fillStyle = glow; context.fillRect(0, 0, width, horizon);
  context.fillStyle = '#fff6cf'; context.beginPath();
  context.arc(width * .77, height * .13, height * .025, 0, Math.PI * 2); context.fill();

  mountainLayer(context, width, horizon + height * .018, '#748c8a', height * .12);
  mountainLayer(context, width, horizon + height * .035, '#506d64', height * .075);
  const ground = context.createLinearGradient(0, horizon, 0, height);
  ground.addColorStop(0, '#71825a'); ground.addColorStop(1, '#455837');
  context.fillStyle = ground; context.fillRect(0, horizon, width, height - horizon);

  drawRoadsideObjects(context, world, width, height);
}

function drawRoadsideObjects(context: CanvasRenderingContext2D, world: RoadWorld, width: number, height: number) {
  const travel = world.distance * .075;
  for (let index = 1; index < 22; index += 1) {
    const depth = ((index * 3.7 - travel) % 52 + 52) % 52;
    if (depth < 1.2) continue;
    const { closeness, halfWidth, y } = projectDepth(depth, width, height);
    const center = roadCenter(world, depth, width);
    const treeSize = height * (.012 + closeness * .16);
    for (const side of [-1, 1]) {
      const variation = Math.sin(index * 9.7 + side) * halfWidth * .22;
      const x = center + side * (halfWidth * 1.27 + Math.abs(variation));
      context.fillStyle = '#293523b8';
      context.beginPath(); context.ellipse(x + treeSize * .08, y + treeSize * .04, treeSize * .42, treeSize * .1, 0, 0, Math.PI * 2); context.fill();
      context.fillStyle = '#493c2c'; context.fillRect(x - treeSize * .045, y - treeSize * .44, treeSize * .09, treeSize * .46);
      context.fillStyle = side > 0 ? '#385737' : '#2f4b32';
      context.beginPath(); context.arc(x, y - treeSize * .58, treeSize * .28, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.arc(x - treeSize * .2, y - treeSize * .47, treeSize * .23, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.arc(x + treeSize * .2, y - treeSize * .45, treeSize * .22, 0, Math.PI * 2); context.fill();
    }
  }
  drawRoadMarkers(context, world, width, height);
}

function drawRoadMarkers(context: CanvasRenderingContext2D, world: RoadWorld, width: number, height: number) {
  const travel = world.distance * .11;
  for (let index = 0; index < 12; index += 1) {
    const depth = ((index * 5.2 - travel) % 52 + 52) % 52;
    if (depth < 1.5) continue;
    const { closeness, halfWidth, y } = projectDepth(depth, width, height);
    const center = roadCenter(world, depth, width);
    const postHeight = height * (.008 + closeness * .075);
    for (const side of [-1, 1]) {
      const x = center + side * halfWidth * 1.08;
      context.fillStyle = '#e5e4dc'; context.fillRect(x - postHeight * .07, y - postHeight, postHeight * .14, postHeight);
      context.fillStyle = '#20282b'; context.fillRect(x - postHeight * .065, y - postHeight * .7, postHeight * .13, postHeight * .18);
    }
  }
}
