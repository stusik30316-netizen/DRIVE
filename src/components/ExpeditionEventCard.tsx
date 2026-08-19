import type { ExpeditionChoice, ExpeditionEvent } from '../lib/expeditionEvents';

type ExpeditionEventCardProps = {
  event: ExpeditionEvent;
  outcome: string;
  onChoose: (choice: ExpeditionChoice) => void;
  onClose: () => void;
};

export function ExpeditionEventCard({ event, outcome, onChoose, onClose }: ExpeditionEventCardProps) {
  return (
    <div className="expedition-event" role="dialog" aria-modal="true">
      <section>
        <i>{event.icon}</i><small>СЛУЧАЙНОЕ СОБЫТИЕ</small><h2>{event.title}</h2>
        <p>{outcome || event.description}</p>
        {outcome
          ? <button onClick={onClose}>Продолжить путь</button>
          : <div>{event.choices.map((choice) => <button key={choice.label} onClick={() => onChoose(choice)}>{choice.label}</button>)}</div>}
      </section>
    </div>
  );
}
