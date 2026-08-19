type SurvivalHudProps = {
  hunger: number;
  thirst: number;
  energy: number;
  food: number;
  water: number;
  onEat: () => void;
  onDrink: () => void;
};

export function SurvivalHud({ hunger, thirst, energy, food, water, onEat, onDrink }: SurvivalHudProps) {
  return (
    <section className="survival-hud">
      <label title="Голод">🍖 <meter min="0" max="100" value={hunger} /> {hunger}%</label>
      <label title="Жажда">💧 <meter min="0" max="100" value={thirst} /> {thirst}%</label>
      <label title="Энергия">⚡ <meter min="0" max="100" value={energy} /> {energy}%</label>
      <div>
        <button type="button" onClick={onEat} disabled={!food || hunger >= 100}>E 🍖 {food}</button>
        <button type="button" onClick={onDrink} disabled={!water || thirst >= 100}>Q 💧 {water}</button>
      </div>
    </section>
  );
}
