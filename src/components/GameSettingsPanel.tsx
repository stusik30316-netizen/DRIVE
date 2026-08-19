import type { GameSettings } from '../lib/useGameSettings';

type GameSettingsPanelProps = {
  settings: GameSettings;
  onChange: <Key extends keyof GameSettings>(key: Key, value: GameSettings[Key]) => void;
  onClose: () => void;
  onExit: () => void;
};

export function GameSettingsPanel({ settings, onChange, onClose, onExit }: GameSettingsPanelProps) {
  return (
    <section className="game-settings" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div className="game-settings__card">
        <header><div><small>ПАУЗА</small><h2 id="settings-title">Настройки</h2></div><button onClick={onClose}>✕</button></header>
        <label>Чувствительность обзора <b>{settings.sensitivity.toFixed(1)}</b>
          <input type="range" min="0.5" max="2" step="0.1" value={settings.sensitivity} onChange={(event) => onChange('sensitivity', Number(event.target.value))} />
        </label>
        <label>Громкость <b>{Math.round(settings.volume * 100)}%</b>
          <input type="range" min="0" max="1" step="0.1" value={settings.volume} onChange={(event) => onChange('volume', Number(event.target.value))} />
        </label>
        <label>Размер мобильных кнопок <b>{Math.round(settings.controlScale * 100)}%</b>
          <input type="range" min="0.8" max="1.3" step="0.1" value={settings.controlScale} onChange={(event) => onChange('controlScale', Number(event.target.value))} />
        </label>
        <label className="game-settings__check"><input type="checkbox" checked={settings.reducedEffects} onChange={(event) => onChange('reducedEffects', event.target.checked)} /> Уменьшить эффекты для слабого телефона</label>
        <label className="game-settings__check"><input type="checkbox" checked={settings.leftHanded} onChange={(event) => onChange('leftHanded', event.target.checked)} /> Джойстик справа (для левши)</label>
        <button className="game-settings__done" onClick={onClose}>Продолжить</button>
        <button className="game-settings__exit" onClick={onExit}>Выйти из игры</button>
      </div>
    </section>
  );
}
