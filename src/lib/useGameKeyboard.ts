import { useEffect } from 'react';
import type { Weapon } from './gameTypes';

type GameKeyboardActions = {
  active: boolean;
  taskWeapon: Weapon;
  attack: () => void;
  interact: () => void;
  eat: () => void;
  drink: () => void;
  reload: () => void;
  setWeapon: (weapon: Weapon) => void;
  toggleSettings: () => void;
  toggleInventory: () => void;
};

export function useGameKeyboard(actions: GameKeyboardActions) {
  useEffect(() => {
    const keyDown = (event: KeyboardEvent) => {
      if (event.code === 'Escape') actions.toggleSettings();
      if (event.code === 'KeyI' || event.code === 'Tab') {
        event.preventDefault();
        actions.toggleInventory();
      }
      if (!actions.active) return;
      if (event.code === 'Space') { event.preventDefault(); actions.attack(); }
      if (event.code === 'KeyF') actions.interact();
      if (event.code === 'KeyE') actions.eat();
      if (event.code === 'KeyQ') actions.drink();
      if (event.code === 'KeyR') actions.reload();
      if (event.code === 'Digit1') actions.setWeapon('Пистолет');
      if (event.code === 'Digit2') actions.setWeapon(actions.taskWeapon);
    };
    window.addEventListener('keydown', keyDown);
    return () => window.removeEventListener('keydown', keyDown);
  }, [actions]);
}
