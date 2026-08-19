import { Link, useLocation } from 'wouter';
import '../styles/intro.css';

export function HomePage() {
  const [, navigate] = useLocation();

  return (
    <main className="intro-start">
      <div className="intro-start__flight">NF 204</div>
      <p className="intro-start__eyebrow">ИСТОРИЯ НА 16 ВЫЖИВШИХ</p>
      <h1>Последний рейс</h1>
      <p>Соберите комнату, переживите катастрофу и попробуйте выбраться с острова вместе.</p>
      <button className="intro-start__button" onClick={() => navigate('/game')}>Войти в комнату <span>→</span></button>
      <Link className="intro-start__register" href="/register">Регистрация</Link>
      <small>Сейчас команда заполнена NPC. Позже их смогут заменить игроки.</small>
    </main>
  );
}
