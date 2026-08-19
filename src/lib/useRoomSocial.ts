import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from './supabase';

export const EMOTES = ['👍', '😂', '😮', '🔥'] as const;
export type Emote = typeof EMOTES[number];
export type FunEvent = { id: string; icon: string; title: string; description: string; lootMultiplier: number };
type EmoteMessage = { name: string; emote: Emote; sentAt: number };

const EVENTS: Omit<FunEvent, 'id'>[] = [
  { icon: '✨', title: 'Двойная удача', description: 'Добыча этого выхода удваивается!', lootMultiplier: 2 },
  { icon: '📦', title: 'Ящик с припасами', description: 'Команда получит дополнительную еду и воду.', lootMultiplier: 1.35 },
  { icon: '🌈', title: 'Спокойная погода', description: 'Самое время собрать больше ресурсов.', lootMultiplier: 1.5 },
];

export function useRoomSocial(room: string, name: string, isHost: boolean, active = true) {
  const channelRef = useRef<RealtimeChannel | null>(null);
  const [lastEmote, setLastEmote] = useState<EmoteMessage | null>(null);
  const [funEvent, setFunEvent] = useState<FunEvent | null>(null);

  useEffect(() => {
    if (!active) return;
    const channel = supabase.channel(`island-social-${room}`);
    channel
      .on('broadcast', { event: 'emote' }, ({ payload }) => setLastEmote(payload as EmoteMessage))
      .on('broadcast', { event: 'fun-event' }, ({ payload }) => setFunEvent(payload as FunEvent))
      .subscribe();
    channelRef.current = channel;
    return () => { channelRef.current = null; void supabase.removeChannel(channel); };
  }, [active, room]);

  useEffect(() => {
    if (!active || !isHost) return;
    const sendEvent = () => {
      const picked = EVENTS[Math.floor(Math.random() * EVENTS.length)];
      const event = { ...picked, id: crypto.randomUUID() };
      setFunEvent(event);
      void channelRef.current?.send({ type: 'broadcast', event: 'fun-event', payload: event });
    };
    const first = window.setTimeout(sendEvent, 12_000);
    const timer = window.setInterval(sendEvent, 45_000);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, [active, isHost]);

  useEffect(() => {
    if (!lastEmote) return;
    const timer = window.setTimeout(() => setLastEmote(null), 3500);
    return () => window.clearTimeout(timer);
  }, [lastEmote]);

  const sendEmote = useCallback((emote: Emote) => {
    const message = { name, emote, sentAt: Date.now() };
    setLastEmote(message);
    void channelRef.current?.send({ type: 'broadcast', event: 'emote', payload: message });
  }, [name]);

  return { lastEmote, funEvent, sendEmote };
}
