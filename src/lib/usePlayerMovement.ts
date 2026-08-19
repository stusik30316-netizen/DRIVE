import { useCallback, useEffect, useRef, useState } from 'react';
import { canWalk } from './islandMap';
import type { PlayerPosition } from './gameTypes';

const START: PlayerPosition = { x: 48, y: 88, angle: -Math.PI / 2 };
const WALK_SPEED = 3.2;
const RUN_MULTIPLIER = 1.55;

export type MovementInput = { forward: number; side: number };

export function usePlayerMovement(active: boolean, sensitivity = 1) {
  const [position, setPosition] = useState(START);
  const [isMoving, setIsMoving] = useState(false);
  const positionRef = useRef(START);
  const movingRef = useRef(false);
  const touchInput = useRef<MovementInput>({ forward: 0, side: 0 });

  const setTouchInput = useCallback((input: MovementInput) => {
    touchInput.current = input;
  }, []);

  const look = useCallback((deltaX: number) => {
    positionRef.current.angle += deltaX * 0.0025 * sensitivity;
  }, [sensitivity]);

  useEffect(() => {
    if (!active) {
      touchInput.current = { forward: 0, side: 0 };
      movingRef.current = false;
      setIsMoving(false);
      return;
    }

    const keys = new Set<string>();
    let frame = 0;
    let previous = performance.now();
    let lastUpdate = 0;
    const movementKeys = [
      'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown',
      'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight',
    ];

    const keyDown = (event: KeyboardEvent) => {
      if (!movementKeys.includes(event.code)) return;
      event.preventDefault();
      keys.add(event.code);
    };
    const keyUp = (event: KeyboardEvent) => keys.delete(event.code);
    const stopMovement = () => keys.clear();
    const mouseMove = (event: MouseEvent) => {
      if (document.pointerLockElement) look(event.movementX);
    };

    const tick = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.04);
      previous = now;
      const player = positionRef.current;
      const keyboardForward = Number(keys.has('KeyW') || keys.has('ArrowUp'))
        - Number(keys.has('KeyS') || keys.has('ArrowDown'));
      const keyboardSide = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
      let forward = keyboardForward || touchInput.current.forward;
      let side = keyboardSide || touchInput.current.side;
      const length = Math.hypot(forward, side);
      const moving = length > 0.05;
      if (moving !== movingRef.current) {
        movingRef.current = moving;
        setIsMoving(moving);
      }
      if (length > 1) {
        forward /= length;
        side /= length;
      }

      const keyboardTurn = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
      player.angle += keyboardTurn * 1.8 * delta;
      const running = keys.has('ShiftLeft') || keys.has('ShiftRight');
      const speed = WALK_SPEED * (running ? RUN_MULTIPLIER : 1) * delta;
      const nextX = player.x + (Math.cos(player.angle) * forward + Math.cos(player.angle + Math.PI / 2) * side) * speed;
      const nextY = player.y + (Math.sin(player.angle) * forward + Math.sin(player.angle + Math.PI / 2) * side) * speed;
      if (canWalk(nextX, player.y)) player.x = nextX;
      if (canWalk(player.x, nextY)) player.y = nextY;
      if (now - lastUpdate > 45) {
        lastUpdate = now;
        setPosition({ ...player });
      }
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', stopMovement);
    document.addEventListener('visibilitychange', stopMovement);
    window.addEventListener('mousemove', mouseMove);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', stopMovement);
      document.removeEventListener('visibilitychange', stopMovement);
      window.removeEventListener('mousemove', mouseMove);
    };
  }, [active, look]);

  return { position, isMoving, setTouchInput, look };
}
