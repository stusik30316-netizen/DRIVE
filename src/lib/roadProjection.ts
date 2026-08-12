import type { RoadWorld } from './roadTypes';

export const ROAD_SEGMENTS = 52;
export const HORIZON_RATIO = .37;

export function roadCenter(world: RoadWorld, depth: number, width: number) {
  const longBend = Math.sin((world.distance + depth * 2.2) * .0055) * width * .105;
  const shortBend = Math.sin((world.distance + depth * 5) * .0017) * width * .035;
  const closeness = Math.max(0, Math.min(1, 1 - depth / ROAD_SEGMENTS));
  const roadHalf = width * (.034 + closeness * .535);
  const riderShift = world.laneOffset * roadHalf * .78;
  return width / 2 + (longBend + shortBend) * closeness - riderShift;
}

export function projectDepth(depth: number, width: number, height: number) {
  const horizon = height * HORIZON_RATIO;
  const normalized = Math.max(0, Math.min(1, depth / ROAD_SEGMENTS));
  const closeness = 1 - normalized;
  return {
    closeness,
    halfWidth: width * (.034 + closeness * .535),
    y: horizon + closeness ** 2 * (height - horizon),
  };
}
