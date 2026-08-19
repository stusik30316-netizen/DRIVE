import type { IslandWeather as Weather } from '../lib/useIslandWeather';

const labels: Record<Weather, string> = {
  clear: 'Ясно',
  rain: 'Тропический дождь',
  fog: 'Утренний туман',
};

export function IslandWeather({ weather }: { weather: Weather }) {
  return <div className={`island-weather island-weather--${weather}`} aria-label={`Погода: ${labels[weather]}`}><span>{labels[weather]}</span></div>;
}
