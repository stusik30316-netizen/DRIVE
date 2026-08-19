import { useEffect, useRef, useState } from 'react';
import { BOAT_GOAL, RADIO_GOAL } from '../lib/dayCycle';
import type { EscapeProgress } from '../lib/gameTypes';
import { loadLeaderboard, recordGame } from '../lib/onlineProgress';
import type { LeaderboardEntry } from '../lib/onlineProgress';
import type { CampUpgrades, GameStats } from '../lib/adventureProgress';
import { achievementTitles, SIGNAL_FIRE_GOAL } from '../lib/adventureProgress';

type GameEndingProps = {
  name: string;
  room: string;
  progress: EscapeProgress;
  strength: number;
  days: number;
  camp: CampUpgrades;
  stats: GameStats;
  trust: number;
  onRestart: () => void;
  onLeave: () => void;
};

export function GameEnding({ name, room, progress, strength, days, camp, stats, trust, onRestart, onLeave }: GameEndingProps) {
  const radioReady = progress.radio >= RADIO_GOAL;
  const boatReady = progress.boat >= BOAT_GOAL;
  const fireReady = camp.signalFire >= SIGNAL_FIRE_GOAL;
  const escaped = radioReady || boatReady || fireReady;
  const won = escaped && strength > 0;
  const animalsWon = strength <= 0;
  const score = Math.max(0, days * 100 + progress.radio * 40 + progress.boat * 25 + camp.signalFire * 120 + strength * 2 + trust * 2 + stats.materialsFound * 3 + stats.itemsCrafted * 20 + (won ? 500 : 0));
  const titles = achievementTitles(stats, trust, camp);
  const saved = useRef(false);
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    if (saved.current) return;
    saved.current = true;
    void recordGame(name, room, score, won, Math.min(days, 7)).then(() => loadLeaderboard()).then(setLeaders);
  }, [days, name, room, score, won]);

  return (
    <main className={won ? 'game-ending is-win' : 'game-ending'}>
      <p>РАССВЕТ · ДЕНЬ 8</p>
      <h1>{won ? 'Все 16 спасены!' : animalsWon ? 'Животные захватили лагерь' : escaped ? 'Спасение найдено, но не все выдержали' : 'Спасение не пришло'}</h1>
      <span>{animalsWon ? 'Команда легла спать без огня. Ночью хищники напали на лагерь.' : radioReady ? 'Радио починено — сигнал бедствия услышали.' : boatReady ? 'Лодка готова — команда покидает остров.' : fireReady ? 'Огромный сигнальный костёр заметил проходящий корабль.' : 'За семь дней команда не успела подготовить путь к спасению.'}</span>
      <div><strong>📻 {progress.radio}/{RADIO_GOAL}</strong><strong>🛶 {progress.boat}/{BOAT_GOAL}</strong><strong>🔥 {camp.signalFire}/{SIGNAL_FIRE_GOAL}</strong><strong>🤝 {trust}%</strong><strong>❤️ {strength}%</strong></div>
      <section className="result-stats"><b>Статистика экспедиции</b><span>Материалов найдено: {stats.materialsFound}</span><span>Предметов создано: {stats.itemsCrafted}</span><span>Решений принято: {stats.decisionsMade}</span></section>
      <section className="result-achievements"><b>Твои звания</b>{titles.map((title) => <span key={title}>{title}</span>)}</section>
      <section className="result-score"><span>Твой результат</span><strong>{score} очков</strong><small>{won ? 'Победа записана в рейтинг!' : 'Попробуйте ещё раз всей командой.'}</small></section>
      {leaders.length > 0 && <section className="result-leaders"><b>Топ игроков</b>{leaders.slice(0, 3).map((leader, index) => <span key={`${leader.display_name}-${index}`}>{index + 1}. {leader.display_name} — {leader.best_score}</span>)}</section>}
      <div className="result-actions"><button onClick={onRestart}>Реванш в этой комнате</button><button className="is-secondary" onClick={onLeave}>Другая комната</button></div>
    </main>
  );
}
