import { useEffect, useRef, useState } from 'react';
import type { OnlinePlayer, SurvivorAppearance } from './gameTypes';
import { canWalk } from './islandMap';
import { getNpcTask } from './npcWork';
import { createTaskTargets } from './taskActivity';

type NpcTemplate = { name: string; appearance: SurvivorAppearance; x: number; y: number };

const NPC_TEMPLATES: NpcTemplate[] = [
  { name: 'Морти', appearance: 'Морти', x: 46, y: 85 },
  { name: 'Джессика', appearance: 'Джессика', x: 51, y: 86 },
  { name: 'Саммер', appearance: 'Саммер', x: 44, y: 81 },
  { name: 'Бет', appearance: 'Бет', x: 53, y: 80 },
  { name: 'Джерри', appearance: 'Джерри', x: 48, y: 77 },
  { name: 'Алекс', appearance: 'Выживший', x: 25, y: 72 },
  { name: 'Мия', appearance: 'Выживший', x: 67, y: 73 },
  { name: 'Данияр', appearance: 'Выживший', x: 17, y: 55 },
  { name: 'София', appearance: 'Выживший', x: 78, y: 58 },
  { name: 'Макс', appearance: 'Выживший', x: 35, y: 49 },
  { name: 'Лея', appearance: 'Выживший', x: 59, y: 44 },
  { name: 'Арман', appearance: 'Выживший', x: 13, y: 31 },
  { name: 'Ника', appearance: 'Выживший', x: 82, y: 29 },
  { name: 'Тим', appearance: 'Выживший', x: 31, y: 18 },
  { name: 'Эмма', appearance: 'Выживший', x: 65, y: 14 },
];

export const npcNames = NPC_TEMPLATES.map((npc) => npc.name);

function createNpcs(): OnlinePlayer[] {
  return NPC_TEMPLATES.map((npc, index) => ({
    ...npc,
    id: `npc-${index}`,
    angle: (index * 1.7) % (Math.PI * 2),
    joinedAt: index,
    isNpc: true,
  }));
}

export function useNpcSurvivors(count: number, day: number) {
  const npcsRef = useRef(createNpcs());
  const [npcs, setNpcs] = useState(npcsRef.current);

  useEffect(() => {
    let tick = 0;
    const timer = window.setInterval(() => {
      tick += 1;
      const next = npcsRef.current.map((npc, index) => {
        const npcTask = getNpcTask(npc.name, day);
        const targets = createTaskTargets(npcTask);
        const target = targets[index % targets.length];
        const dx = target.x - npc.x;
        const dy = target.y - npc.y;
        const distance = Math.hypot(dx, dy);
        const working = distance < 2.4;
        const angle = working ? npc.angle + Math.sin(tick * 0.15 + index) * 0.025 : Math.atan2(dy, dx);
        const speed = 0.055;
        const nextX = working ? npc.x : npc.x + (dx / distance) * speed;
        const nextY = working ? npc.y : npc.y + (dy / distance) * speed;
        return {
          ...npc,
          x: canWalk(nextX, npc.y) ? nextX : npc.x,
          y: canWalk(npc.x, nextY) ? nextY : npc.y,
          angle,
          npcTask,
          npcStatus: working ? 'Работает' as const : 'Идёт к работе' as const,
        };
      });
      npcsRef.current = next;
      setNpcs(next);
    }, 120);
    return () => window.clearInterval(timer);
  }, [day]);

  return npcs.slice(0, Math.max(0, Math.min(count, NPC_TEMPLATES.length)));
}
