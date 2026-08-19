import type { DayLoot, SurvivorTask, TaskTarget } from '../lib/gameTypes';

type TaskActivityHudProps = {
  task?: SurvivorTask;
  targets: TaskTarget[];
  loot: DayLoot;
  message: string;
};

export function TaskActivityHud({ task, targets, loot, message }: TaskActivityHudProps) {
  if (!task) return null;
  const done = targets.filter((target) => target.completed).length;
  return (
    <section className="task-activity-hud">
      <div><strong>{task}</strong><span>{done}/{targets.length}</span></div>
      <small>Добыча: 💧 {loot.water} · 🍖 {loot.food} · 📻 {loot.radio} · 🪵 {loot.boat}</small>
      {message && <p>{message}</p>}
    </section>
  );
}
