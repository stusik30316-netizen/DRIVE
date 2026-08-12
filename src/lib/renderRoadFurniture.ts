import type { RoadWorld } from './roadTypes';
import { projectDepth, roadCenter } from './roadProjection';

function drawGuardRails(context: CanvasRenderingContext2D, world: RoadWorld, width: number, height: number) {
  for (let depth = 48; depth > 2; depth -= 1) {
    const far = projectDepth(depth, width, height);
    const near = projectDepth(depth - 1, width, height);
    const farCenter = roadCenter(world, depth, width);
    const nearCenter = roadCenter(world, depth - 1, width);
    for (const side of [-1, 1]) {
      const farX = farCenter + side * far.halfWidth * 1.12;
      const nearX = nearCenter + side * near.halfWidth * 1.12;
      const farLift = height * (.003 + far.closeness * .03);
      const nearLift = height * (.003 + near.closeness * .03);
      context.strokeStyle = '#b7b9b5'; context.lineWidth = Math.max(1, near.closeness * 5);
      context.beginPath(); context.moveTo(farX, far.y - farLift); context.lineTo(nearX, near.y - nearLift); context.stroke();
      context.strokeStyle = '#555a59'; context.lineWidth = Math.max(.5, near.closeness * 1.5);
      context.beginPath(); context.moveTo(farX, far.y - farLift * .72); context.lineTo(nearX, near.y - nearLift * .72); context.stroke();
    }
  }
}

function drawReflectors(context: CanvasRenderingContext2D, world: RoadWorld, width: number, height: number) {
  const travel = world.distance * .14;
  for (let index = 0; index < 18; index += 1) {
    const depth = ((index * 3.1 - travel) % 52 + 52) % 52;
    if (depth < 1.2 || depth > 48) continue;
    const projection = projectDepth(depth, width, height);
    const center = roadCenter(world, depth, width);
    const size = Math.max(1, projection.closeness * width * .008);
    for (const lane of [-1, -1 / 3, 1 / 3, 1]) {
      const x = center + projection.halfWidth * lane * .965;
      context.fillStyle = Math.abs(lane) === 1 ? '#ffd778' : '#eee9d5';
      context.beginPath(); context.ellipse(x, projection.y, size, size * .35, 0, 0, Math.PI * 2); context.fill();
    }
    if (index % 2 === 0) {
      for (const side of [-1, 1]) {
        const x = center + side * projection.halfWidth * 1.12;
        const postHeight = height * (.006 + projection.closeness * .055);
        context.strokeStyle = '#5b5e5c'; context.lineWidth = Math.max(1, projection.closeness * 4);
        context.beginPath(); context.moveTo(x, projection.y); context.lineTo(x, projection.y - postHeight); context.stroke();
        context.fillStyle = '#f3ca67'; context.fillRect(x - size * .55, projection.y - postHeight, size * 1.1, size * .7);
      }
    }
  }
}

export function drawRoadFurniture(context: CanvasRenderingContext2D, world: RoadWorld, width: number, height: number) {
  drawGuardRails(context, world, width, height);
  drawReflectors(context, world, width, height);
}
