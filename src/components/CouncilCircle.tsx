import type { CSSProperties } from 'react';

type CouncilCircleProps = {
  participants: string[];
  speaker: string;
};

type Seat = { x: number; y: number };
type SeatStyle = CSSProperties & { '--look': string; '--shirt': string };

const shirts = ['#e8cc48', '#c76c45', '#bd426b', '#d8d2bf', '#dce8e4', '#5b9a70', '#497985', '#9a684c'];

function seatAt(index: number, count: number): Seat {
  const angle = -Math.PI / 2 + (index / count) * Math.PI * 2;
  return { x: 50 + Math.cos(angle) * 39, y: 51 + Math.sin(angle) * 37 };
}

function lookAt(from: Seat, target: Seat) {
  return `${Math.atan2(target.y - from.y, target.x - from.x) * 180 / Math.PI + 90}deg`;
}

export function CouncilCircle({ participants, speaker }: CouncilCircleProps) {
  const seats = participants.map((_, index) => seatAt(index, participants.length));
  const speakerIndex = Math.max(0, participants.indexOf(speaker));
  const speakerSeat = seats[speakerIndex];

  return (
    <section className="council-circle" aria-label={`Сейчас говорит ${speaker}`}>
      <div className="council-circle__fire"><i /><i /><i /></div>
      {participants.map((name, index) => {
        const seat = seats[index];
        const target = name === speaker ? { x: 50, y: 51 } : speakerSeat;
        const style: SeatStyle = {
          left: `${seat.x}%`, top: `${seat.y}%`,
          '--look': lookAt(seat, target), '--shirt': shirts[index % shirts.length],
        };
        return (
          <article key={`${name}-${index}`} className={name === speaker ? 'is-speaking' : ''} style={style}>
            <div className="council-person">
              <i className="council-person__body" />
              <i className="council-person__head"><b /><b /></i>
            </div>
            <span>{name}</span>
          </article>
        );
      })}
    </section>
  );
}
