import { useEffect, useRef, useState } from 'react';
import type { SceneMood } from './introScenes';

const makeNoise = (context: AudioContext, seconds: number) => {
  const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let index = 0; index < channel.length; index += 1) channel[index] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
};

const makeScream = (context: AudioContext, output: AudioNode, delay: number, pitch: number) => {
  const now = context.currentTime + delay;
  const voice = context.createOscillator();
  const wobble = context.createOscillator();
  const wobbleDepth = context.createGain();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();

  voice.type = 'sawtooth';
  voice.frequency.setValueAtTime(pitch, now);
  voice.frequency.exponentialRampToValueAtTime(pitch * 1.65, now + 0.25);
  voice.frequency.exponentialRampToValueAtTime(pitch * 0.8, now + 1.15);
  wobble.type = 'sine';
  wobble.frequency.value = 7;
  wobbleDepth.gain.value = 24;
  wobble.connect(wobbleDepth).connect(voice.frequency);

  filter.type = 'bandpass';
  filter.frequency.value = 1100;
  filter.Q.value = 2.2;
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.08);
  gain.gain.setValueAtTime(0.15, now + 0.65);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

  voice.connect(filter).connect(gain).connect(output);
  voice.start(now);
  wobble.start(now);
  voice.stop(now + 1.22);
  wobble.stop(now + 1.22);
};

const makeRumble = (context: AudioContext, output: AudioNode, delay: number) => {
  const now = context.currentTime + delay;
  const noise = makeNoise(context, 1.5);
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  noise.loop = false;
  filter.type = 'lowpass';
  filter.frequency.value = 180;
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.45, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
  noise.connect(filter).connect(gain).connect(output);
  noise.start(now);
};

export function useFlightSound(mood: SceneMood, cue: string) {
  const contextRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const engineRef = useRef<OscillatorNode | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  const startSound = () => {
    if (contextRef.current) { void contextRef.current.resume(); return; }
    const context = new AudioContext();
    const master = context.createGain();
    const engine = context.createOscillator();
    const engineGain = context.createGain();
    const noise = makeNoise(context, 2);
    const noiseFilter = context.createBiquadFilter();
    const noiseGain = context.createGain();
    master.gain.value = 0.72;
    master.connect(context.destination);
    engine.type = 'sawtooth';
    engine.frequency.value = 54;
    engineGain.gain.value = 0.06;
    engine.connect(engineGain).connect(master);
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 310;
    noiseGain.gain.value = 0.1;
    noise.connect(noiseFilter).connect(noiseGain).connect(master);
    engine.start(); noise.start();
    contextRef.current = context;
    masterRef.current = master;
    engineRef.current = engine;
  };

  useEffect(() => {
    const context = contextRef.current;
    const master = masterRef.current;
    if (context && master) master.gain.setTargetAtTime(isMuted ? 0 : 0.72, context.currentTime, 0.04);
  }, [isMuted]);

  useEffect(() => {
    const context = contextRef.current;
    const master = masterRef.current;
    const engine = engineRef.current;
    if (!context || !master || !engine) return;
    const now = context.currentTime;
    const beep = (frequency: number, delay: number, length: number, volume = 0.12) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'square'; oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(volume, now + delay + 0.02);
      gain.gain.setValueAtTime(volume, now + delay + length);
      gain.gain.linearRampToValueAtTime(0, now + delay + length + 0.03);
      oscillator.connect(gain).connect(master);
      oscillator.start(now + delay); oscillator.stop(now + delay + length + 0.04);
    };
    engine.frequency.setTargetAtTime(mood === 'fall' ? 92 : mood === 'panic' ? 68 : 54, now, 0.3);
    if (mood === 'alert') { beep(880, 0, 0.13); beep(880, 0.22, 0.13); }
    if (mood === 'panic') {
      for (let index = 0; index < 6; index += 1) beep(720, index * 0.42, 0.2, 0.16);
      makeScream(context, master, 0.04, 235);
      makeScream(context, master, 0.38, 310);
      makeScream(context, master, 0.92, 190);
      makeRumble(context, master, 0);
    }
    if (mood === 'cockpit') for (let index = 0; index < 4; index += 1) beep(1040, index * 0.55, 0.16);
    if (mood === 'fall') {
      makeScream(context, master, 0, 205);
      makeScream(context, master, 0.3, 285);
      makeScream(context, master, 0.75, 170);
      makeRumble(context, master, 0);
      const impact = makeNoise(context, 1);
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.55, now + 1.7);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
      impact.loop = false; impact.connect(gain).connect(master); impact.start(now + 1.7);
    }
  }, [mood, cue]);

  useEffect(() => () => { void contextRef.current?.close(); }, []);
  return { isMuted, startSound, toggleMute: () => setIsMuted((muted) => !muted) };
}
