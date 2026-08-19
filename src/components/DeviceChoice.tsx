import { useEffect, useState } from 'react';
import '../styles/device-choice.css';

type DeviceMode = 'desktop' | 'mobile';

const MODE_KEY = 'island-device-mode';
const CONFIRMED_KEY = 'island-device-confirmed';

function detectDevice(): DeviceMode {
  return window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760
    ? 'mobile'
    : 'desktop';
}

export function DeviceChoice() {
  const [isOpen, setIsOpen] = useState(() => sessionStorage.getItem(CONFIRMED_KEY) !== 'yes');
  const [suggested] = useState(detectDevice);

  useEffect(() => {
    const saved = localStorage.getItem(MODE_KEY);
    if (saved === 'desktop' || saved === 'mobile') document.documentElement.dataset.device = saved;
  }, []);

  const choose = (mode: DeviceMode) => {
    localStorage.setItem(MODE_KEY, mode);
    sessionStorage.setItem(CONFIRMED_KEY, 'yes');
    document.documentElement.dataset.device = mode;
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <section className="device-choice" role="dialog" aria-modal="true" aria-labelledby="device-choice-title">
      <div className="device-choice__card">
        <p className="device-choice__eyebrow">ПЕРЕД НАЧАЛОМ</p>
        <h1 id="device-choice-title">С чего ты играешь?</h1>
        <p className="device-choice__hint">Выбери устройство, с которого заходишь в игру.</p>
        <div className="device-choice__options">
          <button type="button" onClick={() => choose('desktop')}>
            <i aria-hidden="true">🖥️</i>
            <strong>Компьютер</strong>
            <span>Клавиатура и мышь</span>
            {suggested === 'desktop' && <small>Рекомендуем</small>}
          </button>
          <button type="button" onClick={() => choose('mobile')}>
            <i aria-hidden="true">📱</i>
            <strong>Телефон</strong>
            <span>Сенсорный экран</span>
            {suggested === 'mobile' && <small>Рекомендуем</small>}
          </button>
        </div>
      </div>
    </section>
  );
}
