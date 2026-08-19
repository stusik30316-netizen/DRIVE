import { useState } from 'react';

const steps = [
  { icon: '🕹️', title: 'Передвижение', text: 'Используй WASD или левый джойстик. Shift позволяет бежать.' },
  { icon: '👀', title: 'Осмотрись', text: 'Двигай мышью или проведи пальцем по правой части экрана.' },
  { icon: '◆', title: 'Следуй к цели', text: 'Компас и мини-карта показывают ближайшую цель задания.' },
  { icon: '⚔️', title: 'Действуй', text: 'Нажми F рядом с целью. ЛКМ или красная кнопка — атака.' },
  { icon: '🎒', title: 'Собирай и создавай', text: 'За цели ты получаешь материалы. Нажми I или кнопку рюкзака, чтобы открыть крафт.' },
];

export function GameTutorial({ onFinish }: { onFinish: () => void }) {
  const [step, setStep] = useState(0);
  const current = steps[step];
  const finish = () => {
    localStorage.setItem('island-tutorial-complete', 'yes');
    onFinish();
  };

  return (
    <section className="game-tutorial" role="dialog" aria-modal="true">
      <div className="game-tutorial__card">
        <i>{current.icon}</i><small>ОБУЧЕНИЕ · {step + 1}/{steps.length}</small>
        <h2>{current.title}</h2><p>{current.text}</p>
        <div>{steps.map((item, index) => <span key={item.title} className={index <= step ? 'is-active' : ''} />)}</div>
        <button onClick={step === steps.length - 1 ? finish : () => setStep((value) => value + 1)}>{step === steps.length - 1 ? 'Начать игру' : 'Дальше'}</button>
        <button className="ghost" onClick={finish}>Пропустить</button>
      </div>
    </section>
  );
}
