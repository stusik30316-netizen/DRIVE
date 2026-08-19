import { useEffect, useState } from 'react';

export type IslandWeather = 'clear' | 'rain' | 'fog';

const weatherCycle: IslandWeather[] = ['clear', 'clear', 'rain', 'clear', 'fog'];

export function useIslandWeather(day: number) {
  const [step, setStep] = useState(day % weatherCycle.length);

  useEffect(() => {
    setStep(day % weatherCycle.length);
    const timer = window.setInterval(() => setStep((current) => (current + 1) % weatherCycle.length), 50_000);
    return () => window.clearInterval(timer);
  }, [day]);

  return weatherCycle[step];
}
