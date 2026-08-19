import { useEffect, useRef, useState } from 'react';
import type { Inventory } from './inventory';
import { changeInventory, MATERIAL_INFO } from './inventory';
import type { PlayerPosition } from './gameTypes';
import { createWorldResources } from './worldResources';

export function useWorldResources(day: number, position: PlayerPosition, inventory: Inventory, onChange: (inventory: Inventory) => void, onCollected?: (amount: number) => void) {
  const [pickups, setPickups] = useState(() => createWorldResources(day));
  const [notification, setNotification] = useState('');
  const [collected, setCollected] = useState(0);
  const inventoryRef = useRef(inventory);
  inventoryRef.current = inventory;

  useEffect(() => setPickups(createWorldResources(day)), [day]);
  useEffect(() => {
    const found = pickups.find((item) => Math.hypot(item.x - position.x, item.y - position.y) < 1.35);
    if (!found) return;
    onChange(changeInventory(inventoryRef.current, { [found.material]: found.amount }));
    setPickups((current) => current.filter((item) => item.id !== found.id));
    setNotification(`Получено ${MATERIAL_INFO[found.material].icon} ${MATERIAL_INFO[found.material].name} ×${found.amount}`);
    setCollected((current) => current + found.amount);
    onCollected?.(found.amount);
  }, [onChange, onCollected, pickups, position.x, position.y]);

  useEffect(() => {
    if (!notification) return;
    const timer = window.setTimeout(() => setNotification(''), 2400);
    return () => window.clearTimeout(timer);
  }, [notification]);

  return { pickups, notification, collected };
}
