import type { Weapon } from '../lib/gameTypes';

type FirstPersonToolProps = { weapon: Exclude<Weapon, 'Пистолет'> };

export function FirstPersonTool({ weapon }: FirstPersonToolProps) {
  const toolClass = weapon === 'Топор'
    ? 'first-person-tool--axe'
    : weapon === 'Удочка'
    ? 'first-person-tool--rod'
    : 'first-person-tool--hands';

  return (
    <div className={`first-person-tool ${toolClass}`} aria-label={`${weapon} в руках`}>
      <i className="first-person-tool__left-hand" />
      <i className="first-person-tool__right-hand" />
      {weapon !== 'Без оружия' && <i className="first-person-tool__item" />}
    </div>
  );
}
