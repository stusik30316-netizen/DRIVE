import { Link } from 'wouter';

export function HomePage() {
  return (
    <main className="garage">
      <section className="garage__card">
        <span className="garage__label">АРКАДНАЯ ГОНКА</span>
        <h1>Трасса 120</h1>
        <p>Держи 120 км/ч, обгоняй машины и постарайся проехать как можно дальше без аварии.</p>
        <div className="garage__speed"><strong>120</strong><span>км/ч</span></div>
        <Link href="/game" className="garage__start">Начать заезд →</Link>
        <small>WASD — управление · W газ · S тормоз · A/D руль</small>
      </section>
    </main>
  );
}
