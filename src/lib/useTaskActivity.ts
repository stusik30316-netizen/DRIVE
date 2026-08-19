import { useCallback, useEffect, useRef, useState } from 'react';
import type { DayLoot, PlayerPosition, SurvivorTask, TaskTarget } from './gameTypes';
import { createTaskTargets, rewardForTarget } from './taskActivity';

const EMPTY_LOOT: DayLoot = { water: 0, food: 0, radio: 0, boat: 0 };

export function useTaskActivity(task: SurvivorTask | undefined, position: PlayerPosition) {
  const positionRef = useRef(position);
  const targetsRef = useRef<TaskTarget[]>(createTaskTargets(task));
  const [targets, setTargets] = useState(targetsRef.current);
  const [loot, setLoot] = useState<DayLoot>(EMPTY_LOOT);
  const [message, setMessage] = useState('');

  useEffect(() => { positionRef.current = position; }, [position]);
  useEffect(() => {
    const next = createTaskTargets(task);
    targetsRef.current = next;
    setTargets(next);
    setLoot(EMPTY_LOOT);
    setMessage('');
  }, [task]);

  const interact = useCallback(() => {
    if (!task) return;
    const player = positionRef.current;
    const target = targetsRef.current
      .filter((item) => !item.completed)
      .sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0];
    if (!target || Math.hypot(target.x - player.x, target.y - player.y) > 2.5) {
      setMessage('Подойди ближе к отмеченной цели');
      return;
    }
    const progress = target.progress + 1;
    const completed = progress >= target.requiredProgress;
    const next = targetsRef.current.map((item) => item.id === target.id
      ? { ...item, progress, completed }
      : item);
    targetsRef.current = next;
    setTargets(next);
    if (!completed) {
      const remaining = target.requiredProgress - progress;
      setMessage(`${target.action}: ещё ${remaining}`);
      return;
    }
    const reward = rewardForTarget(task, target);
    setLoot((current) => ({
      water: current.water + reward.water,
      food: current.food + reward.food,
      radio: current.radio + reward.radio,
      boat: current.boat + reward.boat,
    }));
    const result = task === 'Рыбалка' ? 'рыба поймана!' : 'готово!';
    setMessage(`${target.label}: ${result}`);
  }, [task]);

  return { targets, loot, message, interact };
}
