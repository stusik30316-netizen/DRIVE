type PlayerDeathProps = {
  message: string;
  onRespawn: () => void;
};

export function PlayerDeath({ message, onRespawn }: PlayerDeathProps) {
  return (
    <section className="player-death" role="dialog" aria-modal="true" aria-labelledby="death-title">
      <div className="player-death__card">
        <p>ВЫ ПОГИБЛИ</p>
        <h2 id="death-title">Животное оказалось сильнее</h2>
        <span>{message || 'Хищник нанёс последний удар.'}</span>
        <button type="button" onClick={onRespawn}>Возродиться в лагере</button>
      </div>
    </section>
  );
}
