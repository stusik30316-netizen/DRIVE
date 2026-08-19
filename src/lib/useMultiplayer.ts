import { useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { OnlinePlayer, PlayerPosition } from './gameTypes';

type PresenceState = Record<string, Array<OnlinePlayer>>;

export function useMultiplayer(room: string, name: string, position: PlayerPosition, active = true) {
  const id = useRef(crypto.randomUUID());
  const joinedAt = useRef(Date.now());
  const channelRef = useRef<RealtimeChannel | null>(null);
  const lastPositionUpdate = useRef(0);
  const [players, setPlayers] = useState<OnlinePlayer[]>([]);
  const [connected, setConnected] = useState(false);
  const [roomFull, setRoomFull] = useState(false);
  const [isHost, setIsHost] = useState(false);

  useEffect(() => {
    if (!active || !room || !name) return;
    const channel = supabase.channel(`island-room-${room}`, {
      config: { presence: { key: id.current } },
    });
    channelRef.current = channel;
    const sync = () => {
      const state = channel.presenceState() as PresenceState;
      const everyone = Object.values(state).flat()
        .sort((a, b) => a.joinedAt - b.joinedAt || a.id.localeCompare(b.id));
      const admitted = everyone.slice(0, 16);
      setIsHost(admitted[0]?.id === id.current);
      setRoomFull(everyone.length > 16 && !admitted.some((player) => player.id === id.current));
      setPlayers(admitted.filter((player) => player.id !== id.current));
    };
    channel.on('presence', { event: 'sync' }, sync).subscribe(async (status) => {
      if (status !== 'SUBSCRIBED') return;
      setConnected(true);
      await channel.track({ id: id.current, name, joinedAt: joinedAt.current, ...position });
    });
    return () => {
      setConnected(false);
      channelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [active, room, name]);

  useEffect(() => {
    if (!active || !connected) return;
    const now = performance.now();
    if (now - lastPositionUpdate.current < 120) return;
    lastPositionUpdate.current = now;
    void channelRef.current?.track({ id: id.current, name, joinedAt: joinedAt.current, ...position });
  }, [active, connected, name, position]);

  return { players, connected, roomFull, playerId: id.current, isHost };
}
