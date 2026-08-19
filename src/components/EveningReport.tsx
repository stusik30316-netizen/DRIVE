import { BOAT_GOAL } from '../lib/dayCycle';
import type { DayLoot, Supplies } from '../lib/gameTypes';

type EveningReportProps = {
  day: number;
  loot: DayLoot;
  npcLoot: DayLoot;
  boatSpent: Supplies;
  boatProgress: number;
  onPrepareNight: () => void;
};

function LootRow({ title, loot }: { title: string; loot: DayLoot }) {
  return (
    <section className="day-report__contribution">
      <b>{title}</b>
      <div className="day-report__loot">
        <strong>💧 +{loot.water} л</strong><strong>🍖 +{loot.food}</strong>
        {loot.radio > 0 && <strong>📻 +{loot.radio}</strong>}
        {loot.boat > 0 && <strong>🪵 +{loot.boat}</strong>}
      </div>
    </section>
  );
}

export function EveningReport({ day, loot, npcLoot, boatSpent, boatProgress, onPrepareNight }: EveningReportProps) {
  return (
    <main className="day-report day-report--evening">
      <p>ДЕНЬ {day} · 19:20</p>
      <h1>Все вернулись в лагерь</h1>
      <span>Команда сложила дневную добычу в общие припасы.</span>
      <LootRow title="Твоя добыча" loot={loot} />
      <LootRow title="NPC принесли вместе" loot={npcLoot} />
      <section className="boat-building">
        <div><strong>🛶 Строительство лодки</strong><span>{boatProgress}/{BOAT_GOAL}</span></div>
        <progress max={BOAT_GOAL} value={boatProgress} />
        <small>Сегодня потрачено: 💧 {boatSpent.water} · 🍖 {boatSpent.food}</small>
      </section>
      <button onClick={onPrepareNight}>Подготовиться ко сну</button>
    </main>
  );
}
