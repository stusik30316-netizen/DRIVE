import { Link } from 'wouter';
import { useRoadRide } from '../lib/useRoadRide';

export function RoadRide() {
  const { bestDistance, canvasRef, crashed, distance, restart, speed } = useRoadRide();
  return (
    <section className={`road-ride${crashed ? ' road-ride--crashed' : ''}`} aria-label="Гонка по трассе">
      <canvas ref={canvasRef} className="road-ride__canvas" />
      <header className="ride-topbar">
        <Link href="/">← Меню</Link>
        <span>РЕКОРД {(bestDistance / 1000).toFixed(2)} КМ</span>
        <span>{(distance / 1000).toFixed(1)} км</span>
      </header>
      <div className="speedometer">
        <strong>{speed}</strong><span>км/ч</span>
        <small>{Math.max(1, Math.min(6, Math.ceil(speed / 27)))} передача</small>
      </div>
      <div className="ride-hint">WASD: W — газ · S — тормоз · A/D — руль · не вылети с трассы</div>
      {crashed && (
        <div className="crash-panel" role="dialog" aria-label="Авария">
          <span>ЗАЕЗД ОКОНЧЕН</span>
          <h1>Авария</h1>
          <p>Ты проехал <strong>{(distance / 1000).toFixed(2)} км</strong></p>
          <button type="button" onClick={restart}>Попробовать снова</button>
          <Link href="/">Вернуться в меню</Link>
        </div>
      )}
    </section>
  );
}
