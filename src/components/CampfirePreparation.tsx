import { useCallback, useState } from 'react';
import { useCampfireTeamwork } from '../lib/useCampfireTeamwork';
import { useMultiplayer } from '../lib/useMultiplayer';
import { VoiceChat } from './VoiceChat';
import type { CampUpgrades } from '../lib/adventureProgress';
import { SIGNAL_FIRE_GOAL } from '../lib/adventureProgress';

type CampfirePreparationProps = {
  day: number;
  room: string;
  name: string;
  soloMode?: boolean;
  camp: CampUpgrades;
  trust: number;
  onSleep: (fireLit: boolean) => void;
};

const CAMP_POSITION = { x: 0, y: 0, angle: 0 };

export function CampfirePreparation({ day, room, name, camp, trust, soloMode = false, onSleep }: CampfirePreparationProps) {
  const [speaking, setSpeaking] = useState(false);
  const multiplayer = useMultiplayer(room, name, CAMP_POSITION, !soloMode);
  const teamwork = useCampfireTeamwork(room, name, speaking);
  const campProtection = camp.signalFire > 0 || camp.shelter >= 3;
  const fireLit = campProtection || (teamwork.movement >= 20 && teamwork.voice >= 15);
  const handleVoice = useCallback((enabled: boolean, active: boolean) => setSpeaking(enabled && active), []);

  return (
    <main className={`campfire-scene ${fireLit ? 'is-lit' : ''}`}>
      <header>
        <p>ДЕНЬ {day} · 21:35 · КОМНАТА {room}</p>
        <h1>{fireLit ? 'Вы вместе разожгли костёр!' : 'Соберитесь у костра'}</h1>
        <span>{fireLit ? 'Огонь отпугнёт животных этой ночью.' : 'Двигайтесь вокруг веток и разговаривайте в микрофон — командная активность раздует пламя.'}</span>
      </header>
      <div className="campfire-scene__fire" aria-label={fireLit ? 'Горящий костёр' : 'Незажжённый костёр'}>
        {camp.shelter > 0 && <span className="camp-structure camp-structure--shelter">⛺<small>{camp.shelter}</small></span>}
        {camp.storage > 0 && <span className="camp-structure camp-structure--storage">📦<small>{camp.storage}</small></span>}
        {camp.signalFire > 0 && <span className="camp-structure camp-structure--signal">🔥<small>{camp.signalFire}</small></span>}
        <i className="campfire-scene__log campfire-scene__log--left" />
        <i className="campfire-scene__log campfire-scene__log--right" />
        {fireLit && <><i className="campfire-scene__flame" /><i className="campfire-scene__spark" /></>}
        {teamwork.helpers.slice(0, 8).map((helper, index) => (
          <span key={helper.id} className={`campfire-helper campfire-helper--${index}${helper.moving ? ' is-moving' : ''}`} title={helper.name}>🧍</span>
        ))}
      </div>
      <section className="campfire-scene__actions">
        <div className="camp-upgrades">
          <span>⛺ Укрытие {camp.shelter}/3</span><span>📦 Склад {camp.storage}/3</span>
          <span>🔥 Сигнальный костёр {camp.signalFire}/{SIGNAL_FIRE_GOAL}</span><span>🤝 Доверие {trust}%</span>
        </div>
        <p>Нужны оба действия. Вклад всех игроков складывается.</p>
        <label><span>🚶 Движение WASD</span><meter min="0" max="20" value={teamwork.movement} /><b>{teamwork.movement}/20</b></label>
        <label><span>🗣 Разговор</span><meter min="0" max="15" value={teamwork.voice} /><b>{teamwork.voice}/15</b></label>
        <button className="campfire-move-button" type="button" onPointerDown={() => teamwork.setTouchMoving(true)} onPointerUp={() => teamwork.setTouchMoving(false)} onPointerCancel={() => teamwork.setTouchMoving(false)} onPointerLeave={() => teamwork.setTouchMoving(false)}>Удерживай и двигайся вокруг костра</button>
        <button className="campfire-phrase-button" type="button" onClick={teamwork.sayTeamPhrase}>Сказать вместе: «Мы справимся!»</button>
        <button className="campfire-scene__sleep" disabled={!fireLit} onClick={() => onSleep(true)}>{fireLit ? 'Лечь спать у костра' : 'Сначала разожгите костёр'}</button>
      </section>
      {!soloMode && <VoiceChat room={room} name={name} playerId={multiplayer.playerId} position={CAMP_POSITION} players={multiplayer.players} onActivity={handleVoice} />}
    </main>
  );
}
