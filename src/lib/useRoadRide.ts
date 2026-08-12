import { useCallback, useEffect, useRef, useState } from 'react';
import { renderRoad } from './renderRoad';
import { createRoadWorld, type RideControl } from './roadTypes';
import { updateRoadWorld } from './updateRoadWorld';

const keyMap: Record<string, RideControl | undefined> = {
  KeyA: 'left', KeyD: 'right', KeyW: 'throttle', KeyS: 'brake',
};

export function useRoadRide() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef(createRoadWorld());
  const controlsRef = useRef(new Set<RideControl>());
  const [speed, setSpeed] = useState(45);
  const [distance, setDistance] = useState(0);
  const [crashed, setCrashed] = useState(false);
  const [bestDistance, setBestDistance] = useState(0);

  const setControl = useCallback((control: RideControl, pressed: boolean) => {
    if (pressed) controlsRef.current.add(control);
    else controlsRef.current.delete(control);
  }, []);

  const restart = useCallback(() => {
    worldRef.current = createRoadWorld();
    controlsRef.current.clear();
    setSpeed(45); setDistance(0); setCrashed(false);
  }, []);

  useEffect(() => {
    const change = (pressed: boolean) => (event: KeyboardEvent) => {
      const control = keyMap[event.code];
      if (!control) return;
      event.preventDefault(); setControl(control, pressed);
    };
    const down = change(true); const up = change(false);
    const releaseAll = () => controlsRef.current.clear();
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    window.addEventListener('blur', releaseAll);
    return () => {
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up);
      window.removeEventListener('blur', releaseAll);
    };
  }, [setControl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(640, Math.floor(bounds.width * ratio));
      canvas.height = Math.max(360, Math.floor(bounds.height * ratio));
    };
    const observer = new ResizeObserver(resize); observer.observe(canvas); resize();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0; let previous = performance.now(); let hudUpdate = 0;
    const tick = (now: number) => {
      const delta = Math.min(.04, (now - previous) / 1000); previous = now;
      updateRoadWorld(worldRef.current, controlsRef.current, delta);
      const context = canvasRef.current?.getContext('2d');
      if (context) renderRoad(context, worldRef.current);
      if (now - hudUpdate > 100) {
        hudUpdate = now; setSpeed(Math.round(worldRef.current.speed));
        setDistance(worldRef.current.distance);
        setCrashed(worldRef.current.crashed);
        if (worldRef.current.crashed) {
          setBestDistance((best) => Math.max(best, worldRef.current.distance));
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return { bestDistance, canvasRef, crashed, distance, restart, setControl, speed };
}
