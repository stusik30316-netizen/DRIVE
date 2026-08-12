export type RideControl = 'left' | 'right' | 'throttle' | 'brake';

export type TrafficCar = {
  lane: number;
  z: number;
  speed: number;
  color: string;
  body: 'sedan' | 'suv' | 'hatchback';
  direction: 'same' | 'oncoming';
};

export type RoadWorld = {
  speed: number;
  throttle: boolean;
  braking: boolean;
  distance: number;
  laneOffset: number;
  lean: number;
  elapsed: number;
  crashed: boolean;
  traffic: TrafficCar[];
};

export const createRoadWorld = (): RoadWorld => ({
  speed: 45,
  throttle: false,
  braking: false,
  distance: 0,
  laneOffset: 0,
  lean: 0,
  elapsed: 0,
  crashed: false,
  traffic: [
    { lane: 0, z: 95, speed: 74, color: '#c8ced2', body: 'sedan', direction: 'same' },
    { lane: .62, z: 180, speed: 86, color: '#922923', body: 'suv', direction: 'same' },
    { lane: -.62, z: 270, speed: 92, color: '#294e69', body: 'hatchback', direction: 'oncoming' },
    { lane: 0, z: 390, speed: 91, color: '#b78b2d', body: 'sedan', direction: 'same' },
    { lane: .62, z: 510, speed: 79, color: '#dedbd2', body: 'suv', direction: 'same' },
    { lane: -.62, z: 620, speed: 98, color: '#3d563d', body: 'sedan', direction: 'oncoming' },
  ],
});
