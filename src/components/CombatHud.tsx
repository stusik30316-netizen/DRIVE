import type { Animal, Weapon } from '../lib/gameTypes';

type CombatHudProps = {
  weapon: Weapon;
  taskWeapon: Weapon;
  health: number;
  animals: Animal[];
  meat: number;
  hitText: string;
};

export function CombatHud({ weapon, taskWeapon, health, animals, meat, hitText }: CombatHudProps) {
  const alive = animals.filter((animal) => animal.health > 0).length;
  return (
    <section className="combat-hud">
      <div className="combat-hud__health"><span>ЗДОРОВЬЕ</span><strong>{health}%</strong><meter min="0" max="100" value={health} /></div>
      <div><span>ИНСТРУМЕНТ</span><strong>{weapon}</strong></div>
      <div><span>ЖИВОТНЫЕ</span><strong>{alive}</strong></div>
      <div><span>МЯСО</span><strong>🥩 {meat}</strong></div>
      {hitText && <p key={hitText}>{hitText}</p>}
      <small>{health > 0
        ? `1 — пистолет${taskWeapon !== 'Пистолет' ? ` · 2 — ${taskWeapon.toLowerCase()}` : ''} · ЛКМ/пробел — атака`
        : 'Ты погиб.'}</small>
    </section>
  );
}
