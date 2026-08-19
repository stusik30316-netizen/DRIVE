import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from './supabase';

export type CampfireHelper = { id: string; name: string; movement: number; voice: number; moving: boolean };
type CampfirePresence = Record<string, CampfireHelper[]>;

export function useCampfireTeamwork(room: string, name: string, speaking: boolean) {
  const id = useRef(crypto.randomUUID());
  const channelRef = useRef<RealtimeChannel | null>(null);
  const [connected, setConnected] = useState(false);
  const [moving, setMoving] = useState(false);
  const [movement, setMovement] = useState(0);
  const [voice, setVoice] = useState(0);
  const [helpers, setHelpers] = useState<CampfireHelper[]>([]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) setMoving(true);
    };
    const up = (event: KeyboardEvent) => {
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) setMoving(false);
    };
    const stop = () => setMoving(false);
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', stop);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', stop); };
  }, []);

  useEffect(() => {
    if (!moving) return;
    const timer = window.setInterval(() => setMovement((value) => Math.min(20, value + 1)), 350);
    return () => window.clearInterval(timer);
  }, [moving]);

  useEffect(() => {
    if (!speaking) return;
    const timer = window.setInterval(() => setVoice((value) => Math.min(20, value + 1)), 450);
    return () => window.clearInterval(timer);
  }, [speaking]);

  useEffect(() => {
    const channel = supabase.channel(`campfire-team-${room}`, { config: { presence: { key: id.current } } });
    channelRef.current = channel;
    channel.on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState() as CampfirePresence;
      setHelpers(Object.values(state).flat());
    }).subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        setConnected(true);
        await channel.track({ id: id.current, name, movement: 0, voice: 0, moving: false });
      }
    });
    return () => { channelRef.current = null; void supabase.removeChannel(channel); };
  }, [name, room]);

  useEffect(() => {
    if (connected) void channelRef.current?.track({ id: id.current, name, movement, voice, moving });
  }, [connected, movement, moving, name, voice]);

  const setTouchMoving = useCallback((value: boolean) => {
    setMoving(value);
    if (value) setMovement((current) => Math.min(20, current + 2));
  }, []);
  const sayTeamPhrase = useCallback(() => setVoice((current) => Math.min(20, current + 3)), []);
  const ownHelper = { id: id.current, name, movement, voice, moving };
  const visible = [ownHelper, ...helpers.filter((helper) => helper.id !== id.current)];
  return {
    helpers: visible,
    movement: Math.min(20, visible.reduce((sum, helper) => sum + helper.movement, 0)),
    voice: Math.min(20, visible.reduce((sum, helper) => sum + helper.voice, 0)),
    setTouchMoving,
    sayTeamPhrase,
  };
}
