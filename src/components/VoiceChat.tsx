import { useEffect, useRef } from 'react';
import type { RemoteVoice } from '../lib/useVoiceChat';
import { useVoiceChat } from '../lib/useVoiceChat';
import type { OnlinePlayer, PlayerPosition } from '../lib/gameTypes';

function VoiceAudio({ voice, volume }: { voice: RemoteVoice; volume: number }) {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) audioRef.current.srcObject = voice.stream;
  }, [voice.stream]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  return <audio ref={audioRef} autoPlay playsInline />;
}

type VoiceChatProps = {
  room: string;
  name: string;
  playerId: string;
  position: PlayerPosition;
  players: OnlinePlayer[];
  onActivity?: (enabled: boolean, speaking: boolean) => void;
};

function getVolume(voiceId: string, position: PlayerPosition, players: OnlinePlayer[]) {
  const speaker = players.find((player) => player.id === voiceId);
  if (!speaker) return 0;
  const distance = Math.hypot(speaker.x - position.x, speaker.y - position.y);
  return Math.max(0, Math.min(1, 1 - (distance - 2) / 8));
}

export function VoiceChat({ room, name, playerId, position, players, onActivity }: VoiceChatProps) {
  const { enabled, isSpeaking, error, remoteVoices, startVoice, stopVoice } = useVoiceChat(room, name, playerId);
  const audibleCount = remoteVoices.filter((voice) => getVolume(voice.id, position, players) > 0).length;

  useEffect(() => onActivity?.(enabled, isSpeaking), [enabled, isSpeaking, onActivity]);

  return (
    <section className="voice-chat">
      <button className={enabled ? 'voice-chat__button is-active' : 'voice-chat__button'} onClick={enabled ? stopVoice : startVoice}>
        {enabled ? isSpeaking ? '🗣 Ты говоришь' : '🎙 Микрофон включён' : '🎤 Включить голос'}
      </button>
      {enabled && <span>Рядом говорят: {audibleCount}</span>}
      {error && <p>{error}</p>}
      {remoteVoices.map((voice) => (
        <VoiceAudio key={voice.id} voice={voice} volume={getVolume(voice.id, position, players)} />
      ))}
    </section>
  );
}
