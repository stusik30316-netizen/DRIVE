import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from './supabase';

type VoiceSignal = {
  from: string;
  to?: string;
  name: string;
  description?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
};

export type RemoteVoice = { id: string; name: string; stream: MediaStream };

export function useVoiceChat(room: string, name: string, playerId: string) {
  const localStream = useRef<MediaStream | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const peers = useRef(new Map<string, RTCPeerConnection>());
  const [enabled, setEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState('');
  const [remoteVoices, setRemoteVoices] = useState<RemoteVoice[]>([]);

  const stopVoice = useCallback(() => {
    localStream.current?.getTracks().forEach((track) => track.stop());
    localStream.current = null;
    setEnabled(false);
    setIsSpeaking(false);
  }, []);

  useEffect(() => () => localStream.current?.getTracks().forEach((track) => track.stop()), []);

  useEffect(() => {
    if (!enabled || !localStream.current) return;
    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    audioContext.createMediaStreamSource(localStream.current).connect(analyser);
    const levels = new Uint8Array(analyser.frequencyBinCount);
    let frame = 0;
    const detectVoice = () => {
      analyser.getByteFrequencyData(levels);
      const average = levels.reduce((sum, level) => sum + level, 0) / levels.length;
      setIsSpeaking(average > 5);
      frame = requestAnimationFrame(detectVoice);
    };
    frame = requestAnimationFrame(detectVoice);
    return () => { cancelAnimationFrame(frame); setIsSpeaking(false); void audioContext.close(); };
  }, [enabled]);

  const startVoice = useCallback(async () => {
    setError('');
    try {
      localStream.current = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      setEnabled(true);
    } catch {
      setError('Разреши доступ к микрофону в браузере.');
    }
  }, []);

  useEffect(() => {
    if (!enabled || !localStream.current) return;
    let alive = true;
    const channel = supabase.channel(`island-voice-${room}`);
    channelRef.current = channel;

    const send = (payload: VoiceSignal) => channel.send({ type: 'broadcast', event: 'voice-signal', payload });
    const removePeer = (remoteId: string) => {
      peers.current.get(remoteId)?.close();
      peers.current.delete(remoteId);
      setRemoteVoices((current) => current.filter((voice) => voice.id !== remoteId));
    };
    const makePeer = (remoteId: string, remoteName: string) => {
      const existing = peers.current.get(remoteId);
      if (existing) return existing;
      const peer = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
      localStream.current?.getTracks().forEach((track) => peer.addTrack(track, localStream.current!));
      peer.onicecandidate = (event) => {
        if (event.candidate) void send({ from: playerId, to: remoteId, name, candidate: event.candidate.toJSON() });
      };
      peer.ontrack = (event) => {
        const stream = event.streams[0];
        if (!stream) return;
        setRemoteVoices((current) => [
          ...current.filter((voice) => voice.id !== remoteId),
          { id: remoteId, name: remoteName, stream },
        ]);
      };
      peer.onconnectionstatechange = () => {
        if (['failed', 'closed'].includes(peer.connectionState)) removePeer(remoteId);
      };
      peers.current.set(remoteId, peer);
      return peer;
    };

    channel.on('broadcast', { event: 'voice-ready' }, async ({ payload }) => {
      const signal = payload as VoiceSignal;
      if (!alive || signal.from === playerId) return;
      const peer = makePeer(signal.from, signal.name);
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      await send({ from: playerId, to: signal.from, name, description: offer });
    });
    channel.on('broadcast', { event: 'voice-signal' }, async ({ payload }) => {
      const signal = payload as VoiceSignal;
      if (!alive || signal.to !== playerId || signal.from === playerId) return;
      const peer = makePeer(signal.from, signal.name);
      try {
        if (signal.description?.type === 'offer') {
          if (peer.signalingState !== 'stable') await peer.setLocalDescription({ type: 'rollback' });
          await peer.setRemoteDescription(signal.description);
          const answer = await peer.createAnswer();
          await peer.setLocalDescription(answer);
          await send({ from: playerId, to: signal.from, name, description: answer });
        } else if (signal.description?.type === 'answer') {
          await peer.setRemoteDescription(signal.description);
        } else if (signal.candidate) {
          await peer.addIceCandidate(signal.candidate);
        }
      } catch {
        removePeer(signal.from);
      }
    });
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') void channel.send({
        type: 'broadcast', event: 'voice-ready', payload: { from: playerId, name },
      });
    });

    return () => {
      alive = false;
      peers.current.forEach((peer) => peer.close());
      peers.current.clear();
      setRemoteVoices([]);
      channelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [enabled, name, playerId, room]);

  return { enabled, isSpeaking, error, remoteVoices, startVoice, stopVoice };
}
