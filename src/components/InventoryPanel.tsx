import type { Inventory, Material, Recipe } from '../lib/inventory';
import { canCraft, MATERIAL_INFO, RECIPES } from '../lib/inventory';

type InventoryPanelProps = {
  inventory: Inventory;
  message: string;
  onCraft: (recipe: Recipe) => void;
  onClose: () => void;
};

function Cost({ recipe, inventory }: { recipe: Recipe; inventory: Inventory }) {
  return <small>{(Object.entries(recipe.cost) as [Material, number][]).map(([material, amount]) => (
    <span className={inventory[material] < amount ? 'is-missing' : ''} key={material}>
      {MATERIAL_INFO[material].icon}{amount}
    </span>
  ))}</small>;
}

export function InventoryPanel({ inventory, message, onCraft, onClose }: InventoryPanelProps) {
  return (
    <div className="inventory-panel" role="dialog" aria-modal="true" aria-label="Рюкзак и крафт">
      <section className="inventory-panel__card">
        <header><div><small>РЮКЗАК</small><h2>Материалы и крафт</h2></div><button onClick={onClose} aria-label="Закрыть">×</button></header>
        <div className="inventory-materials">
          {(Object.entries(MATERIAL_INFO) as [Material, { icon: string; name: string }][]).map(([material, info]) => (
            <span key={material} title={info.name}>{info.icon}<strong>{inventory[material]}</strong><small>{info.name}</small></span>
          ))}
        </div>
        <div className="inventory-recipes">
          {RECIPES.map((recipe) => (
            <button key={recipe.id} onClick={() => onCraft(recipe)} disabled={!canCraft(inventory, recipe)}>
              <i>{recipe.icon}</i><b>{recipe.name}</b><em>{recipe.description}</em><Cost recipe={recipe} inventory={inventory} />
            </button>
          ))}
        </div>
        <p>{message || 'Материалы находятся при выполнении целей задания.'}</p>
      </section>
    </div>
  );
}
