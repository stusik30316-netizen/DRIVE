import type { EscapeProgress, Supplies, SurvivorTask } from '../lib/gameTypes';
import { BOAT_GOAL, RADIO_GOAL } from '../lib/dayCycle';
import type { CampUpgrades } from '../lib/adventureProgress';
import { SIGNAL_FIRE_GOAL } from '../lib/adventureProgress';

type GameHudProps = {
  room: string;
  playerCount: number;
  connected: boolean;
  soloMode?: boolean;
  task?: SurvivorTask;
  day: number;
  captain?: string;
  supplies: Supplies;
  progress: EscapeProgress;
  strength: number;
  camp: CampUpgrades;
  trust: number;
  onEndDay: () => void;
};

export function GameHud({ room, playerCount, connected, soloMode = false, day, supplies, progress, strength, camp, trust, onEndDay }: GameHudProps) {
  return (
    <div className="game-hud">
      <section className="game-hud__room">
        <span className={soloMode || connected ? 'online-dot is-online' : 'online-dot'} />
        {soloMode ? `Рик · выживших ${playerCount}/16 · день ${day}/7` : <>Комната <strong>{room}</strong> · выживших {playerCount}/16 · день {day}/7</>}
      </section>
      <section className="game-hud__supplies">
        <strong>ПРИПАСЫ</strong>
        <span>💧 {supplies.water} л</span><span>🥫 {supplies.food} порций</span><span>🧃 2 л</span>
        <span>🔫 4</span><span>🪓 3</span><span>🎣 4</span>
      </section>
      <section className="game-hud__escape"><span>❤️ {strength}%</span><span>🤝 {trust}%</span><span>📻 {progress.radio}/{RADIO_GOAL}</span><span>🛶 {progress.boat}/{BOAT_GOAL}</span><span>🔥 {camp.signalFire}/{SIGNAL_FIRE_GOAL}</span></section>
      <div className="game-hud__crosshair" aria-hidden="true">+</div>
      <div className="game-hud__controls">
        <span className="desktop-controls">WASD/стрелки — идти · Shift — бег · мышь — обзор · ЛКМ — атака</span>
        <span className="mobile-controls-hint">Джойстик — идти · свайп справа — обзор</span>
      </div>
      <button className="game-hud__end-day" onClick={onEndDay}>Вернуться в лагерь</button>
    </div>
  );
}
