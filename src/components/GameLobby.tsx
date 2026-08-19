import { useState } from 'react';
import { OnlineLobbyExtras } from './OnlineLobbyExtras';

type GameLobbyProps = {
  onStart: (name: string, room: string) => void;
};

function makeRoomCode() {
  return Math.random().toString(36).slice(2, 7).toUpperCase();
}

export function GameLobby({ onStart }: GameLobbyProps) {
  const [name, setName] = useState(localStorage.getItem('island-player-name') ?? '');
  const [room, setRoom] = useState(makeRoomCode);
  const [mode, setMode] = useState<'create' | 'join'>('create');

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.trim().slice(0, 16);
    const cleanRoom = room.trim().toUpperCase().slice(0, 8);
    if (!cleanName || !cleanRoom) return;
    localStorage.setItem('island-player-name', cleanName);
    onStart(cleanName, cleanRoom);
  };

  return (
    <main className="game-lobby">
      <form className="game-lobby__card" onSubmit={submit}>
        <p className="game-lobby__eyebrow">ОСТРОВ · СЕТЕВАЯ ИГРА</p>
        <h1>Соберите команду</h1>
        <p>Создай комнату и отправь код друзьям или войди по их коду.</p>
        <div className="game-lobby__modes">
          <button type="button" className={mode === 'create' ? 'is-active' : ''} onClick={() => { setMode('create'); setRoom(makeRoomCode()); }}>Создать</button>
          <button type="button" className={mode === 'join' ? 'is-active' : ''} onClick={() => { setMode('join'); setRoom(''); }}>Войти по коду</button>
        </div>
        <label>
          Твоё имя
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={16} placeholder="Например, Арман" required />
        </label>
        <label>Код комнаты<input value={room} onChange={(event) => setRoom(event.target.value.toUpperCase())} maxLength={8} readOnly={mode === 'create'} placeholder="Например, A7K2Q" required /></label>
        {mode === 'create' && <button type="button" className="game-lobby__copy" onClick={() => void navigator.clipboard.writeText(room)}>Скопировать код {room}</button>}
        <button type="submit">{mode === 'create' ? 'Создать комнату' : 'Войти на остров'}</button>
        <small>До 16 игроков одновременно. Пустые места занимают NPC.</small>
        <OnlineLobbyExtras />
      </form>
    </main>
  );
}
