import { useEffect, useState } from 'react';
import { SURVIVORS } from '../lib/dayCycle';
import type { NightEvent, NightResult } from '../lib/gameTypes';

type SleepingSceneProps = {
  day: number;
  fireLit: boolean;
  event: NightEvent;
  result: NightResult;
  onWake: () => void;
};

type NightFrame = { time: string; title: string; text: string };

function makeFrames(day: number, fireLit: boolean, event: NightEvent, result: NightResult): NightFrame[] {
  return [
    { time: '21:50', title: 'Лагерь укладывается спать', text: fireLit ? 'Выжившие устраиваются вокруг тёплого костра. Дежурный остаётся следить за огнём.' : 'Все пытаются уснуть в холодной темноте.' },
    { time: '00:30', title: 'Над островом полночь', text: 'Шум моря становится тише. В лесу трещат ветки, а над лагерем медленно движутся звёзды.' },
    { time: '02:15', title: event.title, text: event.description },
    { time: '05:50', title: day === 7 || result.strength <= 0 ? 'Наступает последний рассвет' : 'Остров встречает рассвет', text: result.shortage ? 'Ночь закончилась, но припасов хватило не всем.' : 'Команда просыпается и готовится к новому дню.' },
  ];
}

export function SleepingScene({ day, fireLit, event, result, onWake }: SleepingSceneProps) {
  const frames = makeFrames(day, fireLit, event, result);
  const [frame, setFrame] = useState(0);
  const current = frames[frame];
  const isEvent = frame === 2;
  const isDawn = frame === frames.length - 1;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (isDawn) onWake();
      else setFrame((value) => value + 1);
    }, isDawn ? 4200 : 3200);
    return () => window.clearTimeout(timer);
  }, [frame, isDawn, onWake]);

  return (
    <main className={`sleeping-scene sleeping-scene--frame-${frame} ${fireLit ? 'is-safe' : 'is-danger'}`}>
      <div className="sleeping-scene__sky"><i /><i /><i /><i /><i /></div>
      <div className="sleeping-scene__moon" />
      {isDawn && <div className="sleeping-scene__dawn" />}
      <div className="sleeping-scene__camp">
        {Array.from({ length: 16 }, (_, index) => <i key={index} className="sleeping-scene__survivor"><b>z</b></i>)}
        {fireLit ? <div className="sleeping-scene__fire" /> : <div className="sleeping-scene__eyes"><i /><i /><i /></div>}
      </div>
      <section key={frame} className="sleeping-scene__report">
        <p>НОЧЬ {day} · {current.time}</p>
        <h1>{current.title}</h1>
        <span>{current.text}</span>
        {isEvent && <div className="night-event-result"><strong>Событие ночи</strong><span>{event.water >= 0 ? '+' : ''}{event.water} 💧 · {event.food >= 0 ? '+' : ''}{event.food} 🥫 · {event.strength >= 0 ? '+' : ''}{event.strength} ❤️</span></div>}
        {isDawn && <><div><strong>💧 −{SURVIVORS} л</strong><strong>🥫 −{SURVIVORS} порций</strong><strong>❤️ {result.strength}%</strong></div>{result.shortage && <b>Припасов не хватило на всех.</b>}</>}
        <div className="sleeping-scene__progress">{frames.map((item, index) => <i key={item.time} className={index <= frame ? 'is-active' : ''} />)}</div>
        <button onClick={isDawn ? onWake : () => setFrame((value) => value + 1)}>{isDawn ? result.strength <= 0 || day === 7 ? 'Узнать итог' : 'Проснуться утром' : 'Дальше'}</button>
      </section>
    </main>
  );
}
