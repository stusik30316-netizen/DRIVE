import { useCallback, useEffect, useRef, useState } from 'react';
import type { PlayerPosition } from './gameTypes';

export type AmmoPickup = { id: string; x: number; y: number; amount: number };

const MAGAZINE_SIZE = 8;
const RELOAD_TIME = 1050;
const PICKUPS: AmmoPickup[] = [
  { id: 'ammo-1', x: 48, y: 82, amount: 8 },
  { id: 'ammo-2', x: 39, y: 74, amount: 10 },
  { id: 'ammo-3', x: 58, y: 66, amount: 8 },
  { id: 'ammo-4', x: 31, y: 55, amount: 12 },
  { id: 'ammo-5', x: 69, y: 48, amount: 10 },
  { id: 'ammo-6', x: 47, y: 35, amount: 14 },
  { id: 'ammo-7', x: 75, y: 24, amount: 12 },
  { id: 'ammo-8', x: 22, y: 28, amount: 14 },
];

export function useAmmo(position: PlayerPosition) {
  const [loaded, setLoaded] = useState(MAGAZINE_SIZE);
  const [reserve, setReserve] = useState(8);
  const [pickups, setPickups] = useState(PICKUPS);
  const [reloading, setReloading] = useState(false);
  const [message, setMessage] = useState('');
  const loadedRef = useRef(loaded);
  const reserveRef = useRef(reserve);
  const reloadingRef = useRef(false);
  const reloadTimer = useRef<number>();

  const shoot = useCallback(() => {
    if (reloadingRef.current || loadedRef.current <= 0) return false;
    loadedRef.current -= 1;
    setLoaded(loadedRef.current);
    return true;
  }, []);

  const reload = useCallback(() => {
    if (reloadingRef.current || loadedRef.current >= MAGAZINE_SIZE || reserveRef.current <= 0) return false;
    reloadingRef.current = true;
    setReloading(true);
    reloadTimer.current = window.setTimeout(() => {
      const amount = Math.min(MAGAZINE_SIZE - loadedRef.current, reserveRef.current);
      loadedRef.current += amount;
      reserveRef.current -= amount;
      setLoaded(loadedRef.current);
      setReserve(reserveRef.current);
      reloadingRef.current = false;
      setReloading(false);
    }, RELOAD_TIME);
    return true;
  }, []);

  useEffect(() => () => window.clearTimeout(reloadTimer.current), []);
  useEffect(() => {
    const found = pickups.find((pickup) => Math.hypot(pickup.x - position.x, pickup.y - position.y) < 1.25);
    if (!found) return;
    reserveRef.current += found.amount;
    setReserve(reserveRef.current);
    setPickups((current) => current.filter((pickup) => pickup.id !== found.id));
    setMessage(`Найдено ${found.amount} патронов`);
  }, [pickups, position.x, position.y]);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(''), 2200);
    return () => window.clearTimeout(timer);
  }, [message]);

  return { loaded, reserve, pickups, reloading, message, shoot, reload };
}
