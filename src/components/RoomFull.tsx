import { Link } from 'wouter';

export function RoomFull() {
  return (
    <main className="game-lobby">
      <section className="game-lobby__card">
        <p className="game-lobby__eyebrow">КОМНАТА ЗАПОЛНЕНА</p>
        <h1>Все 16 выживших уже здесь</h1>
        <p>Попроси друга создать другую комнату с новым кодом.</p>
        <Link className="game-lobby__link" href="/game">Ввести другой код</Link>
      </section>
    </main>
  );
}
