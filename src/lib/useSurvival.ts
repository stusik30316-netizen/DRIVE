import { useCallback, useEffect, useState } from 'react';

export function useSurvival(onDamage: (damage: number, source: string) => void) {
  const [hunger, setHunger] = useState(100);
  const [thirst, setThirst] = useState(100);
  const [energy, setEnergy] = useState(100);
  const [food, setFood] = useState(3);
  const [water, setWater] = useState(3);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHunger((current) => {
        const next = Math.max(0, current - 2);
        if (next === 0) onDamage(5, 'Голод');
        return next;
      });
      setThirst((current) => {
        const next = Math.max(0, current - 3);
        if (next === 0) onDamage(7, 'Жажда');
        return next;
      });
      setEnergy((current) => {
        const next = Math.max(0, current - 1);
        if (next === 0) onDamage(3, 'Истощение');
        return next;
      });
    }, 4000);
    return () => window.clearInterval(timer);
  }, [onDamage]);

  const eat = useCallback(() => {
    if (food <= 0 || hunger >= 100) return;
    setFood((current) => current - 1);
    setHunger((current) => Math.min(100, current + 35));
  }, [food, hunger]);

  const drink = useCallback(() => {
    if (water <= 0 || thirst >= 100) return;
    setWater((current) => current - 1);
    setThirst((current) => Math.min(100, current + 45));
  }, [thirst, water]);

  const addFood = useCallback((amount: number) => setFood((current) => current + amount), []);
  const addWater = useCallback((amount: number) => setWater((current) => current + amount), []);
  const restoreEnergy = useCallback((amount: number) => setEnergy((current) => Math.min(100, current + amount)), []);

  return { hunger, thirst, energy, food, water, eat, drink, addFood, addWater, restoreEnergy };
}
