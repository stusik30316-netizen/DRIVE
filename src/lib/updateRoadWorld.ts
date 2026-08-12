import type { RideControl, RoadWorld } from './roadTypes';

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function updateRoadWorld(world: RoadWorld, controls: ReadonlySet<RideControl>, delta: number) {
  if (world.crashed) return;
  const steering = Number(controls.has('right')) - Number(controls.has('left'));
  world.throttle = controls.has('throttle');
  world.braking = controls.has('brake');
  const targetSpeed = world.braking ? 12 : world.throttle ? 160 : 72;
  const acceleration = world.braking ? 58 : world.throttle ? 34 : 10;
  const speedStep = (targetSpeed - world.speed) * Math.min(1, delta * acceleration / 35);
  world.speed = clamp(world.speed + speedStep, 0, 160);
  world.lean += (steering - world.lean) * Math.min(1, delta * 6.5);
  const steeringPower = .75 + world.speed / 135;
  world.laneOffset = clamp(world.laneOffset + world.lean * delta * steeringPower, -1.02, 1.02);
  const offRoad = Math.abs(world.laneOffset) > .86;
  if (offRoad) world.speed = Math.max(35, world.speed - 35 * delta);
  if (Math.abs(world.laneOffset) > .98) {
    world.crashed = true; world.speed = 0; return;
  }
  world.distance += world.speed / 3.6 * delta;
  world.elapsed += delta;
  for (const car of world.traffic) {
    const relativeSpeed = car.direction === 'oncoming' ? world.speed + car.speed : world.speed - car.speed;
    car.z -= relativeSpeed / 3.6 * delta;
    if (car.z < -12) {
      const farthest = Math.max(...world.traffic.map((trafficCar) => trafficCar.z));
      car.z = farthest + 100 + Math.random() * 100;
      car.lane = car.direction === 'oncoming' ? -.62 : [0, .62][Math.floor(Math.random() * 2)];
      car.speed = 68 + Math.random() * 28;
    }
    if (car.z > -2 && car.z < 9 && Math.abs(car.lane - world.laneOffset) < .3) {
      world.crashed = true;
      world.speed = 0;
    }
  }
}
