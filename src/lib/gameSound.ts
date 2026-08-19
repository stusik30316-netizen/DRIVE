import type { Weapon } from './gameTypes';

let audioContext: AudioContext | undefined;
let gameVolume = 0.8;

export function setGameVolume(volume: number) {
  gameVolume = Math.max(0, Math.min(1, volume));
}

function getContext() {
  audioContext ??= new AudioContext();
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

function tone(frequency: number, duration: number, volume: number, type: OscillatorType) {
  const context = getContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, context.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, frequency * 0.35), context.currentTime + duration);
  gain.gain.setValueAtTime(Math.max(0.001, volume * gameVolume), context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + duration);
}

function gunshot() {
  const context = getContext();
  const start = context.currentTime;
  const duration = 0.22;
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) {
    const fade = 1 - index / samples.length;
    samples[index] = (Math.random() * 2 - 1) * fade * fade;
  }

  const blast = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  blast.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2600, start);
  filter.frequency.exponentialRampToValueAtTime(420, start + duration);
  gain.gain.setValueAtTime(Math.max(0.001, 0.52 * gameVolume), start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  blast.connect(filter).connect(gain).connect(context.destination);
  blast.start(start);

  tone(120, 0.13, 0.24, 'square');
  window.setTimeout(() => tone(72, 0.18, 0.07, 'sawtooth'), 45);
}

export function playAttackSound(weapon: Weapon) {
  if (weapon === 'Пистолет') {
    gunshot();
    return;
  }
  if (weapon === 'Топор') tone(260, 0.16, 0.1, 'sawtooth');
  else if (weapon === 'Удочка') tone(420, 0.12, 0.05, 'sine');
  else tone(110, 0.1, 0.07, 'triangle');
}

export function playDamageSound() {
  tone(85, 0.22, 0.1, 'sawtooth');
}

export function playReloadSound() {
  tone(520, 0.07, 0.08, 'square');
  window.setTimeout(() => tone(760, 0.08, 0.07, 'square'), 580);
  window.setTimeout(() => tone(430, 0.1, 0.1, 'triangle'), 920);
}

export function playEmptySound() {
  tone(900, 0.035, 0.04, 'square');
}

export function playFootstep() {
  tone(72 + Math.random() * 18, 0.055, 0.025, 'triangle');
}
