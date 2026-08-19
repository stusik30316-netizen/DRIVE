type AmmoHudProps = {
  loaded: number;
  reserve: number;
  reloading: boolean;
  message: string;
};

export function AmmoHud({ loaded, reserve, reloading, message }: AmmoHudProps) {
  return (
    <aside className="ammo-hud" aria-live="polite">
      <span>ПАТРОНЫ</span>
      <strong className={loaded === 0 ? 'is-empty' : ''}>{loaded} <small>/ {reserve}</small></strong>
      <p>{reloading ? 'Перезарядка…' : loaded === 0 ? 'Нажми R' : 'R — перезарядить'}</p>
      {message && <em>{message}</em>}
    </aside>
  );
}
