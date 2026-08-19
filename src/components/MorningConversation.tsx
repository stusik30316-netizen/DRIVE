import { useEffect, useMemo, useState } from 'react';
import type { EscapeProgress, NightEvent, Supplies } from '../lib/gameTypes';
import { makeMorningDialogue } from '../lib/morningDialogue';
import { CouncilCircle } from './CouncilCircle';

type MorningConversationProps = {
  day: number;
  captain?: string;
  supplies: Supplies;
  progress: EscapeProgress;
  strength: number;
  nightEvent?: NightEvent | null;
  playerName: string;
  onFinish: () => void;
};

const NPCS = ['Морти', 'Бет', 'Рик', 'Саммер', 'Джерри', 'Джессика'];

export function MorningConversation(props: MorningConversationProps) {
  const { day, captain, playerName, onFinish } = props;
  const lines = useMemo(() => makeMorningDialogue(props), [props.day, props.captain, props.supplies, props.progress, props.strength, props.nightEvent]);
  const [line, setLine] = useState(0);
  const current = lines[line];
  const isLast = line === lines.length - 1;
  const participants = Array.from(new Set([...NPCS, playerName, captain].filter((name): name is string => Boolean(name))));

  useEffect(() => {
    const timer = window.setTimeout(() => isLast ? onFinish() : setLine((value) => value + 1), isLast ? 4200 : 3400);
    return () => window.clearTimeout(timer);
  }, [isLast, line, onFinish]);

  return (
    <main className={`morning-conversation is-${current.mood}`}>
      <div className="morning-conversation__sun" />
      <CouncilCircle participants={participants} speaker={current.speaker} />
      <section className="morning-conversation__dialogue" key={line}>
        <p>ДЕНЬ {day} · 06:{String(35 + line * 5).padStart(2, '0')} · УГЛИ КОСТРА</p>
        <strong>{current.speaker}</strong><h1>«{current.text}»</h1>
        <div className="morning-conversation__status"><span>💧 {props.supplies.water}</span><span>🥫 {props.supplies.food}</span><span>❤️ {props.strength}%</span><span>📻 {props.progress.radio}/8</span><span>🛶 {props.progress.boat}/12</span></div>
        <button onClick={() => isLast ? onFinish() : setLine((value) => value + 1)}>{isLast ? 'Выбрать работу' : 'Слушать дальше'}</button>
        <div className="morning-conversation__progress">{lines.map((item, index) => <i key={`${item.speaker}-${index}`} className={index <= line ? 'is-active' : ''} />)}</div>
      </section>
    </main>
  );
}
