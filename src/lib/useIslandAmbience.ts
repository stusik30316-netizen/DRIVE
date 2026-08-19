import { useEffect, useRef } from 'react';
import type { PlayerPosition } from './gameTypes';
import { getIslandZone } from './islandZones';
import type { IslandWeather } from './useIslandWeather';

type NoiseLayer = { source: AudioBufferSourceNode; gain: GainNode };
type Ambience = { context: AudioContext; ocean: NoiseLayer; wind: NoiseLayer; rain: NoiseLayer; birdTimer: number };

function makeNoise(context: AudioContext, filterType: BiquadFilterType, frequency: number) {
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = buffer;
  source.loop = true;
  filter.type = filterType;
  filter.frequency.value = frequency;
  gain.gain.value = 0;
  source.connect(filter).connect(gain).connect(context.destination);
  source.start();
  return { source, gain };
}

function playBird(context: AudioContext, volume: number) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(1100, context.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(1850, context.currentTime + 0.12);
  oscillator.frequency.exponentialRampToValueAtTime(1350, context.currentTime + 0.28);
  gain.gain.setValueAtTime(Math.max(0.001, volume * 0.035), context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.32);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.33);
}

export function useIslandAmbience(position: PlayerPosition, weather: IslandWeather, volume: number, active: boolean) {
  const ambience = useRef<Ambience | null>(null);
  const state = useRef({ position, weather, volume, active });
  state.current = { position, weather, volume, active };

  const update = () => {
    const sound = ambience.current;
    if (!sound) return;
    const current = state.current;
    const level = current.active ? current.volume : 0;
    const zone = getIslandZone(current.position);
    const now = sound.context.currentTime;
    sound.ocean.gain.gain.setTargetAtTime(level * (zone === 'beach' || zone === 'camp' ? 0.055 : 0.018), now, 0.7);
    sound.wind.gain.gain.setTargetAtTime(level * (current.weather === 'fog' ? 0.025 : 0.012), now, 0.7);
    sound.rain.gain.gain.setTargetAtTime(level * (current.weather === 'rain' ? 0.065 : 0), now, 0.5);
  };

  useEffect(update, [active, position, volume, weather]);

  useEffect(() => {
    const start = () => {
      if (ambience.current) return;
      const context = new AudioContext();
      const sound: Ambience = {
        context,
        ocean: makeNoise(context, 'lowpass', 480),
        wind: makeNoise(context, 'bandpass', 760),
        rain: makeNoise(context, 'highpass', 2400),
        birdTimer: 0,
      };
      sound.birdTimer = window.setInterval(() => {
        const current = state.current;
        if (current.active && current.weather === 'clear' && getIslandZone(current.position) === 'jungle') playBird(context, current.volume);
      }, 8_000);
      ambience.current = sound;
      update();
    };
    window.addEventListener('pointerdown', start, { once: true });
    window.addEventListener('keydown', start, { once: true });
    return () => {
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
      const sound = ambience.current;
      if (sound) window.clearInterval(sound.birdTimer);
      sound?.ocean.source.stop(); sound?.wind.source.stop(); sound?.rain.source.stop();
      if (sound) void sound.context.close();
      ambience.current = null;
    };
  }, []);
}
