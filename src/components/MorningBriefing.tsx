import type { SurvivorTask } from '../lib/gameTypes';
import { getNpcAssignments } from '../lib/npcWork';

type MorningBriefingProps = {
  day: number;
  captain?: string;
  onChoose: (task: SurvivorTask) => void;
};

const tasks: Array<{ name: SurvivorTask; icon: string; description: string }> = [
  { name: 'Рыбалка', icon: '🎣', description: 'Возьми удочку и добудь еду для команды.' },
  { name: 'Поиск припасов', icon: '🎒', description: 'Ищи воду, консервы и полезные вещи.' },
  { name: 'Исследование', icon: '🧭', description: 'Открой новые места и найди путь к спасению.' },
  { name: 'Строительство лагеря', icon: '🪓', description: 'Собери дерево и укрепи убежище.' },
];

export function MorningBriefing({ day, captain, onChoose }: MorningBriefingProps) {
  const assignments = getNpcAssignments(day);
  const leader = captain ?? 'Капитан';

  return (
    <main className="morning-briefing">
      <section className="morning-briefing__camp" aria-label="Лагерь на рассвете">
        <i className="morning-briefing__sun" />
        <div className="morning-briefing__shelter" />
        <div className="morning-briefing__embers"><i /><i /><i /></div>
        <div className="morning-briefing__survivors">
          {Array.from({ length: 7 }, (_, index) => <i key={index} />)}
        </div>
        <div className="morning-briefing__caption">
          <span>06:55 · БЕРЕГОВОЙ ЛАГЕРЬ</span>
          <strong>Лагерь просыпается</strong>
          <p>Дежурные проверили огонь. Все собираются перед выходом.</p>
        </div>
      </section>

      <section className="morning-briefing__board">
        <header>
          <p>ДЕНЬ {day} · УТРЕННИЙ СБОР</p>
          <h1>План на день</h1>
          <blockquote><strong>{leader}:</strong> «До заката все должны вернуться. Никто не ходит один».</blockquote>
        </header>
        <div className="morning-briefing__tasks">
          {tasks.map((task) => {
            const team = assignments.find((assignment) => assignment.task === task.name);
            return (
              <button key={task.name} onClick={() => onChoose(task.name)}>
                <i>{task.icon}</i>
                <span><strong>{task.name}</strong><small>{task.description}</small></span>
                <em>{team?.names ?? 'Группа собирается'}</em>
                <b>Присоединиться →</b>
              </button>
            );
          })}
        </div>
        <small className="morning-briefing__note">Выбери одну группу. Новое задание можно будет взять завтра утром.</small>
      </section>
    </main>
  );
}
