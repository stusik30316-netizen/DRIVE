import { useState } from 'react';

const GUIDE_STEPS = [
  { icon: '🏝️', title: 'Спаситесь вместе', text: 'У команды есть 7 дней. Собирайте еду и воду, чините радио или стройте лодку.' },
  { icon: '🧭', title: 'Выполняйте задания', text: 'Капитан раздаёт роли. Компас и мини-карта покажут цель, а кнопка F поможет взаимодействовать.' },
  { icon: '🤝', title: 'Помогайте команде', text: 'Друзья входят по одному коду комнаты. Говорите голосом, используйте эмоции и защищайте друг друга.' },
  { icon: '🌙', title: 'Переживите ночь', text: 'Перед сном двигайтесь вокруг костра и разговаривайте. Без общего огня ночью нападут животные.' },
];

export function BeginnerGuide({ onFinish }: { onFinish: () => void }) {
  const [step, setStep] = useState(0);
  const current = GUIDE_STEPS[step];
  const finish = () => { localStorage.setItem('island-beginner-guide-seen', 'yes'); onFinish(); };

  return (
    <main className="beginner-guide">
      <section className="beginner-guide__card">
        <p>КАК ИГРАТЬ · {step + 1}/{GUIDE_STEPS.length}</p>
        <i>{current.icon}</i><h1>{current.title}</h1><span>{current.text}</span>
        <div>{GUIDE_STEPS.map((item, index) => <b key={item.title} className={index <= step ? 'is-active' : ''} />)}</div>
        <button type="button" onClick={step === GUIDE_STEPS.length - 1 ? finish : () => setStep((value) => value + 1)}>{step === GUIDE_STEPS.length - 1 ? 'Я готов!' : 'Понятно, дальше'}</button>
        <button type="button" className="is-secondary" onClick={finish}>Я уже умею играть</button>
      </section>
    </main>
  );
}
