import { useCallback, useEffect, useRef, useState } from 'react';
import type { Inventory, Recipe } from './inventory';
import { canCraft, changeInventory, rewardForCompletedTarget, spendForRecipe } from './inventory';
import type { SurvivorTask, TaskTarget } from './gameTypes';

type InventoryReward = { kind: Recipe['reward']; amount: number };

export function useInventory(
  task: SurvivorTask | undefined,
  targets: TaskTarget[],
  inventory: Inventory,
  onChange: (inventory: Inventory) => void,
  onReward: (reward: InventoryReward) => void,
) {
  const [message, setMessage] = useState('');
  const countedTargets = useRef(new Set<string>());

  useEffect(() => {
    countedTargets.current.clear();
  }, [task]);

  useEffect(() => {
    if (!task) return;
    const newlyCompleted = targets.filter((target) => target.completed && !countedTargets.current.has(target.id));
    newlyCompleted.forEach((target) => countedTargets.current.add(target.id));
    if (!newlyCompleted.length) return;
    let next = inventory;
    newlyCompleted.forEach((_, index) => {
      next = changeInventory(next, rewardForCompletedTarget(task, countedTargets.current.size - newlyCompleted.length + index + 1));
    });
    onChange(next);
    setMessage('Материалы добавлены в рюкзак');
  }, [inventory, onChange, targets, task]);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(''), 2400);
    return () => window.clearTimeout(timer);
  }, [message]);

  const craft = useCallback((recipe: Recipe) => {
    if (!canCraft(inventory, recipe)) {
      setMessage('Не хватает материалов');
      return;
    }
    onChange(spendForRecipe(inventory, recipe));
    onReward({ kind: recipe.reward, amount: recipe.amount });
    setMessage(`${recipe.name} готово`);
  }, [inventory, onChange, onReward]);

  return { message, craft };
}
