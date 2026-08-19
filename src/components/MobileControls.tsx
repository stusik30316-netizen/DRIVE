import { useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { MovementInput } from '../lib/usePlayerMovement';

type MobileControlsProps = {
  onMove: (input: MovementInput) => void;
  onLook: (deltaX: number) => void;
  onAttack: () => void;
  onInteract: () => void;
  onReload: () => void;
  onEat: () => void;
  onDrink: () => void;
  onInventory: () => void;
};

const JOYSTICK_RADIUS = 42;

export function MobileControls({ onMove, onLook, onAttack, onInteract, onReload, onEat, onDrink, onInventory }: MobileControlsProps) {
  const stickStart = useRef({ x: 0, y: 0 });
  const lookX = useRef(0);
  const [stick, setStick] = useState({ x: 0, y: 0 });

  const moveStick = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rawX = event.clientX - stickStart.current.x;
    const rawY = event.clientY - stickStart.current.y;
    const distance = Math.hypot(rawX, rawY);
    const scale = distance > JOYSTICK_RADIUS ? JOYSTICK_RADIUS / distance : 1;
    const next = { x: rawX * scale, y: rawY * scale };
    setStick(next);
    onMove({ side: next.x / JOYSTICK_RADIUS, forward: -next.y / JOYSTICK_RADIUS });
  };

  const startStick = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const bounds = event.currentTarget.getBoundingClientRect();
    stickStart.current = { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
    moveStick(event);
  };

  const stopStick = () => {
    setStick({ x: 0, y: 0 });
    onMove({ forward: 0, side: 0 });
  };

  const startLook = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    lookX.current = event.clientX;
  };

  const moveLook = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    onLook((event.clientX - lookX.current) * 1.35);
    lookX.current = event.clientX;
  };

  return (
    <div className="mobile-controls" aria-label="Сенсорное управление">
      <div className="mobile-controls__look" onPointerDown={startLook} onPointerMove={moveLook} />
      <div
        className="mobile-controls__stick"
        onPointerDown={startStick}
        onPointerMove={moveStick}
        onPointerUp={stopStick}
        onPointerCancel={stopStick}
      >
        <i style={{ transform: `translate(${stick.x}px, ${stick.y}px)` }} />
      </div>
      <div className="mobile-controls__actions">
        <button type="button" onPointerDown={onInteract}>F<span>действие</span></button>
        <button type="button" onPointerDown={onReload}>R<span>зарядить</span></button>
        <button className="mobile-controls__attack" type="button" onPointerDown={onAttack}>⚔<span>атака</span></button>
        <button type="button" onPointerDown={onEat}>🍖<span>поесть</span></button>
        <button type="button" onPointerDown={onDrink}>💧<span>попить</span></button>
        <button type="button" onPointerDown={onInventory}>🎒<span>рюкзак</span></button>
      </div>
    </div>
  );
}
