import { useEffect, useRef, useState } from 'react';
import { EXPEDITION_EVENTS } from './expeditionEvents';
import type { ExpeditionChoice, ExpeditionEvent } from './expeditionEvents';

export function useExpeditionEvent(day: number, task: string | undefined, completedTargets: number, onChoice: (choice: ExpeditionChoice) => void) {
  const [event, setEvent] = useState<ExpeditionEvent | null>(null);
  const [outcome, setOutcome] = useState('');
  const lastTrigger = useRef(0);

  useEffect(() => {
    lastTrigger.current = 0;
    setEvent(null);
    setOutcome('');
  }, [task]);

  useEffect(() => {
    if (completedTargets < 2 || completedTargets % 2 !== 0 || completedTargets <= lastTrigger.current) return;
    lastTrigger.current = completedTargets;
    const index = (day + completedTargets + Math.floor(Math.random() * EXPEDITION_EVENTS.length)) % EXPEDITION_EVENTS.length;
    setEvent(EXPEDITION_EVENTS[index]);
  }, [completedTargets, day]);

  const choose = (choice: ExpeditionChoice) => {
    onChoice(choice);
    setOutcome(choice.outcome);
  };

  const close = () => {
    setEvent(null);
    setOutcome('');
  };

  return { event, outcome, choose, close };
}
