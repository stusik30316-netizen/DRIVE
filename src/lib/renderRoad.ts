import type { RoadWorld } from './roadTypes';
import { drawTraffic } from './renderCars';
import { drawCockpit } from './renderCockpit';
import { ROAD_SEGMENTS, projectDepth, roadCenter } from './roadProjection';
import { drawRoadFurniture } from './renderRoadFurniture';
import { drawRoadSigns } from './renderRoadSigns';
import { drawLandscape } from './renderScenery';

function roadPath(
  context: CanvasRenderingContext2D,
  farX: number,
  farY: number,
  farHalf: number,
  nearX: number,
  nearY: number,
  nearHalf: number,
) {
  context.beginPath(); context.moveTo(farX - farHalf, farY); context.lineTo(farX + farHalf, farY);
  context.lineTo(nearX + nearHalf, nearY); context.lineTo(nearX - nearHalf, nearY); context.closePath();
}

function drawRoad(context: CanvasRenderingContext2D, world: RoadWorld, width: number, height: number) {
  for (let index = ROAD_SEGMENTS; index > 0; index -= 1) {
    const far = projectDepth(index, width, height);
    const near = projectDepth(index - 1, width, height);
    const farX = roadCenter(world, index, width);
    const nearX = roadCenter(world, index - 1, width);
    const stripe = (index + Math.floor(world.distance / 8)) % 2 === 0;

    context.fillStyle = stripe ? '#746f65' : '#7d776b';
    roadPath(context, farX, far.y, far.halfWidth * 1.075, nearX, near.y, near.halfWidth * 1.075); context.fill();
    context.fillStyle = stripe ? '#3b3c3d' : '#3d3e3f';
    roadPath(context, farX, far.y, far.halfWidth, nearX, near.y, near.halfWidth); context.fill();
    drawAsphaltDetails(context, world, index, farX, nearX, far, near);

    context.strokeStyle = '#e4b83e'; context.lineWidth = Math.max(1, near.closeness * 3.2);
    for (const divider of [-.345, -.315]) {
      context.beginPath(); context.moveTo(farX + far.halfWidth * divider, far.y);
      context.lineTo(nearX + near.halfWidth * divider, near.y); context.stroke();
    }
    const laneDash = (index + Math.floor(world.distance / 7)) % 6 < 3;
    if (laneDash) {
      context.strokeStyle = '#e9e5d6d9'; context.lineWidth = Math.max(1, near.closeness * 5);
      context.beginPath(); context.moveTo(farX + far.halfWidth / 3, far.y);
      context.lineTo(nearX + near.halfWidth / 3, near.y); context.stroke();
    }
    context.strokeStyle = '#f0eee3'; context.lineWidth = Math.max(1, near.closeness * 4);
    for (const side of [-1, 1]) {
      context.beginPath(); context.moveTo(farX + side * far.halfWidth * .965, far.y);
      context.lineTo(nearX + side * near.halfWidth * .965, near.y); context.stroke();
    }
  }
}

type Projection = ReturnType<typeof projectDepth>;

function drawAsphaltDetails(
  context: CanvasRenderingContext2D,
  world: RoadWorld,
  index: number,
  farX: number,
  nearX: number,
  far: Projection,
  near: Projection,
) {
  const seed = index + Math.floor(world.distance / 8);
  if (seed % 17 === 0 && near.closeness > .12) {
    const offset = seed % 2 ? -.42 : .22;
    context.fillStyle = '#27292a90';
    context.beginPath();
    context.moveTo(farX + far.halfWidth * offset, far.y);
    context.lineTo(farX + far.halfWidth * (offset + .2), far.y);
    context.lineTo(nearX + near.halfWidth * (offset + .22), near.y);
    context.lineTo(nearX + near.halfWidth * (offset - .02), near.y);
    context.closePath(); context.fill();
    context.strokeStyle = '#57595a55'; context.lineWidth = Math.max(1, near.closeness * 2); context.stroke();
  }
  context.strokeStyle = '#181a1b20'; context.lineWidth = Math.max(.5, near.closeness * 7);
  for (const track of [-.55, -.42, -.12, .12, .42, .55]) {
    context.beginPath(); context.moveTo(farX + far.halfWidth * track, far.y);
    context.lineTo(nearX + near.halfWidth * track, near.y); context.stroke();
  }
  if (seed % 11 !== 0 || near.closeness < .18) return;
  const side = seed % 2 ? -.24 : .28;
  context.strokeStyle = '#17181980'; context.lineWidth = Math.max(1, near.closeness * 2.2);
  context.beginPath();
  context.moveTo(farX + far.halfWidth * side, far.y);
  context.lineTo(nearX + near.halfWidth * (side + .035), near.y);
  context.lineTo(nearX + near.halfWidth * (side - .025), near.y + (near.y - far.y) * .18);
  context.stroke();
}

function drawAtmosphere(context: CanvasRenderingContext2D, width: number, height: number) {
  const vignette = context.createRadialGradient(width / 2, height * .45, height * .18, width / 2, height * .5, width * .72);
  vignette.addColorStop(.55, '#00000000'); vignette.addColorStop(1, '#07101870');
  context.fillStyle = vignette; context.fillRect(0, 0, width, height);
}

export function renderRoad(context: CanvasRenderingContext2D, world: RoadWorld) {
  const { width, height } = context.canvas;
  context.save();
  context.translate(width / 2, height * .58);
  context.rotate(world.lean * -.018);
  context.scale(1.025, 1.025);
  context.translate(-width / 2, -height * .58);
  drawLandscape(context, world, width, height);
  drawRoad(context, world, width, height);
  drawRoadFurniture(context, world, width, height);
  drawRoadSigns(context, world, width, height);
  drawTraffic(context, world, width, height);
  context.restore();
  drawCockpit(context, world, width, height);
  drawAtmosphere(context, width, height);
  if (world.crashed) {
    context.fillStyle = '#8d101052'; context.fillRect(0, 0, width, height);
  }
}
