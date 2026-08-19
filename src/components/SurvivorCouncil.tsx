import { useState } from 'react';
import { CouncilCircle } from './CouncilCircle';

type SurvivorCouncilProps = {
  onFinish: () => void;
  playerName?: string;
  participants?: string[];
};

const dialogue = [
  { speaker: 'Морти', text: 'Рик... Мы правда застряли здесь? Что теперь делать?' },
  { speaker: 'Рик', text: 'Ребята, нам нужно выживать. Сейчас осмотримся и определимся по работам.' },
  { speaker: 'Бет', text: 'Нам нужен порядок. Давайте сначала выберем капитана общим голосованием.' },
  { speaker: 'Саммер', text: 'Согласна. Только никто не голосует за себя.' },
];

const npcNames = ['Морти', 'Джессика', 'Саммер', 'Бет', 'Рик', 'Джерри', 'Выживший'];

export function SurvivorCouncil({ onFinish, playerName = 'Игрок', participants }: SurvivorCouncilProps) {
  const [line, setLine] = useState(0);
  const current = dialogue[line];
  const isLast = line === dialogue.length - 1;
  const councilMembers = participants ?? [...npcNames, playerName];

  return (
    <main className="survivor-council">
      <CouncilCircle participants={councilMembers} speaker={current.speaker} />
      <section className="survivor-council__dialogue">
        <p>БЕРЕГ ОСТРОВА · 16 ВЫЖИВШИХ</p>
        <strong>{current.speaker}</strong>
        <h1>«{current.text}»</h1>
        <button onClick={() => isLast ? onFinish() : setLine((value) => value + 1)}>
          {isLast ? 'Начать голосование' : 'Продолжить'}
        </button>
        <div className="survivor-council__progress">
          {dialogue.map((item, index) => <span key={item.speaker} className={index <= line ? 'is-active' : ''} />)}
        </div>
      </section>
    </main>
  );
}
