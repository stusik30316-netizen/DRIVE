import { EMOTES } from '../lib/useRoomSocial';
import type { Emote, FunEvent } from '../lib/useRoomSocial';

type SocialControlsProps = {
  lastEmote: { name: string; emote: Emote } | null;
  funEvent: FunEvent | null;
  onEmote: (emote: Emote) => void;
};

export function SocialControls({ lastEmote, funEvent, onEmote }: SocialControlsProps) {
  return (
    <>
      <div className="social-controls" aria-label="Быстрые эмоции">
        {EMOTES.map((emote) => <button key={emote} type="button" onClick={() => onEmote(emote)}>{emote}</button>)}
      </div>
      {lastEmote && <div className="emote-toast"><strong>{lastEmote.name}</strong><span>{lastEmote.emote}</span></div>}
      {funEvent && <div key={funEvent.id} className="fun-event-toast"><i>{funEvent.icon}</i><div><strong>{funEvent.title}</strong><span>{funEvent.description}</span></div></div>}
    </>
  );
}
