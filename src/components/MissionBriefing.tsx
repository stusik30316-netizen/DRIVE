import type { SurvivorTask } from '../lib/gameTypes';
import { AiCaptainAdvice } from './AiCaptainAdvice';

type MissionBriefingProps = {
  task: SurvivorTask;
  day: number;
  captain?: string;
  onStart: () => void;
};

const details: Record<SurvivorTask, { icon: string; goal: string; steps: string[]; control: string }> = {
  'Рыбалка': { icon: '🎣', goal: 'Добудь рыбу для команды', steps: ['Найди отмеченный берег', 'Возьми удочку кнопкой 2', 'Забрось удочку и вытащи рыбу'], control: 'F — рыбачить' },
  'Поиск припасов': { icon: '🎒', goal: 'Найди воду и еду', steps: ['Следуй к меткам', 'Проверь ящики и источники', 'Верни добычу в лагерь'], control: 'F — подобрать' },
  'Исследование': { icon: '🧭', goal: 'Изучи важные места острова', steps: ['Иди к неизвестным точкам', 'Осмотри местность', 'Отметь находки на карте'], control: 'F — изучить' },
  'Строительство лагеря': { icon: '🪓', goal: 'Собери дерево для укреплений', steps: ['Найди отмеченные пальмы', 'Возьми топор кнопкой 2', 'Сруби достаточно деревьев'], control: 'F — рубить' },
};

export function MissionBriefing({ task, day, captain, onStart }: MissionBriefingProps) {
  const mission = details[task];
  return (
    <main className="mission-briefing">
      <section className="mission-briefing__card">
        <header><i>{mission.icon}</i><div><p>ДЕНЬ {day} · ПЛАН НА ДЕНЬ</p><h1>{task}</h1><span>{mission.goal}</span></div></header>
        <ol>{mission.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        <div className="mission-briefing__controls"><strong>{mission.control}</strong><span>WASD — идти · мышь — смотреть · ЛКМ — атака</span></div>
        <AiCaptainAdvice captain={captain} day={day} task={task} />
        <button className="mission-briefing__start" onClick={onStart}>Начать задание</button>
      </section>
    </main>
  );
}
