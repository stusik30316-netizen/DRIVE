import type { Animal, OnlinePlayer, PlayerPosition, TaskTarget } from '../lib/gameTypes';
import { getIslandZone, zoneNames } from '../lib/islandZones';
import { isHostileAnimal } from '../lib/animalCombat';
import { useEffect, useId, useState } from 'react';

type MiniMapProps = {
  position: PlayerPosition;
  animals: Animal[];
  survivors: OnlinePlayer[];
  targets: TaskTarget[];
};

export function MiniMap({ position, animals, survivors, targets }: MiniMapProps) {
  const zone = getIslandZone(position);
  const maskId = useId().replace(/:/g, '');
  const [explored, setExplored] = useState(() => [{ x: position.x, y: position.y }]);
  useEffect(() => {
    setExplored((points) => points.some((point) => Math.hypot(point.x - position.x, point.y - position.y) < 6)
      ? points : [...points.slice(-55), { x: position.x, y: position.y }]);
  }, [position.x, position.y]);
  return (
    <aside className="mini-map" aria-label="Мини-карта острова">
      <svg viewBox="0 0 96 96" role="img">
        <circle className="mini-map__water" cx="48" cy="48" r="48" />
        <circle className="mini-map__island" cx="48" cy="48" r="43" />
        <path className="mini-map__beach" d="M8 65 Q20 88 48 91 Q75 90 88 67 Q79 94 48 95 Q16 94 8 65Z" />
        <path className="mini-map__volcano" d="M29 31 L45 8 L65 31 Z" />
        <path className="mini-map__cliffs" d="M70 19 Q91 31 89 67 L75 60 Z" />
        <path className="mini-map__jungle" d="M17 31 Q35 18 68 34 L70 72 Q43 79 18 65 Z" />
        <circle className="mini-map__camp" cx="48" cy="88" r="2.2" />
        <defs><mask id={maskId}><rect width="96" height="96" fill="white" />{explored.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r="10" fill="black" />)}</mask></defs>
        <rect className="mini-map__fog" width="96" height="96" mask={`url(#${maskId})`} />
        {targets.filter((target) => !target.completed).map((target) => <circle key={target.id} className="mini-map__target" cx={target.x} cy={target.y} r="1.7" />)}
        {survivors.map((survivor) => <circle key={survivor.id} className="mini-map__friend" cx={survivor.x} cy={survivor.y} r="1.1" />)}
        {animals.filter((animal) => animal.health > 0 && Math.hypot(animal.x - position.x, animal.y - position.y) < 16).map((animal) => <circle key={animal.id} className={isHostileAnimal(animal.kind) ? 'mini-map__danger' : 'mini-map__animal'} cx={animal.x} cy={animal.y} r="1.1" />)}
        <path className="mini-map__player" transform={`translate(${position.x} ${position.y}) rotate(${position.angle * 180 / Math.PI + 90})`} d="M 0 -3 L 2 2 L 0 1 L -2 2 Z" />
      </svg>
      <span>{zoneNames[zone].toUpperCase()}</span>
    </aside>
  );
}
