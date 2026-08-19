import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from './supabase';

type VotePresence = { id: string; voted: boolean };
type VoteState = Record<string, VotePresence[]>;

export function useSkipVote(room: string, active = true) {
  const id = useRef(crypto.randomUUID());
  const channelRef = useRef<RealtimeChannel | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [votes, setVotes] = useState(0);

  useEffect(() => {
    if (!active) return;
    const channel = supabase.channel(`intro-vote-${room}`, {
      config: { presence: { key: id.current } },
    });
    channelRef.current = channel;
    const syncVotes = () => {
      const state = channel.presenceState() as VoteState;
      setVotes(Object.values(state).flat().filter((player) => player.voted).length);
    };
    channel.on('presence', { event: 'sync' }, syncVotes).subscribe(async (status) => {
      if (status === 'SUBSCRIBED') await channel.track({ id: id.current, voted: false });
    });
    return () => {
      channelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [active, room]);

  const vote = useCallback(() => {
    if (hasVoted) return;
    setHasVoted(true);
    void channelRef.current?.track({ id: id.current, voted: true });
  }, [hasVoted]);

  return { votes, hasVoted, vote, skipReached: votes >= 7 };
}
