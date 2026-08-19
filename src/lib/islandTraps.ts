export type IslandTrap = {
  id: string;
  kind: 'Капкан' | 'Яма с кольями';
  x: number;
  y: number;
  damage: number;
  triggerRange: number;
};

export const islandTraps: IslandTrap[] = [
  { id: 'snare-south', kind: 'Капкан', x: 16, y: 24, damage: 45, triggerRange: 0.75 },
  { id: 'pit-west', kind: 'Яма с кольями', x: 10, y: 19, damage: 70, triggerRange: 0.9 },
  { id: 'snare-east', kind: 'Капкан', x: 23, y: 16, damage: 45, triggerRange: 0.75 },
  { id: 'pit-north', kind: 'Яма с кольями', x: 16, y: 10, damage: 70, triggerRange: 0.9 },
  { id: 'snare-west', kind: 'Капкан', x: 6, y: 13, damage: 45, triggerRange: 0.75 },
  { id: 'pit-east', kind: 'Яма с кольями', x: 26, y: 8, damage: 70, triggerRange: 0.9 },
];
