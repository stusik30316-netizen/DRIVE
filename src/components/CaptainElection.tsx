import { useState } from 'react';
import { captainCandidates, countCaptainVotes, type ElectionResult } from '../lib/captainVote';

type CaptainElectionProps = { onComplete: (captain: string) => void };

export function CaptainElection({ onComplete }: CaptainElectionProps) {
  const [result, setResult] = useState<ElectionResult | null>(null);

  if (result) {
    return (
      <main className="captain-election captain-election--result">
        <p>ГОЛОСОВАНИЕ ЗАВЕРШЕНО · 16 ГОЛОСОВ</p>
        <h1>Капитан — {result.captain}</h1>
        <span>Команда выбрала лидера. Теперь можно распределить работы.</span>
        <section className="captain-election__ranking">
          {result.ranking.slice(0, 5).map((candidate, index) => (
            <div key={candidate.name}>
              <b>{index + 1}</b><strong>{candidate.name}</strong><span>{candidate.votes} голосов</span>
            </div>
          ))}
        </section>
        <button onClick={() => onComplete(result.captain)}>Распределить работы</button>
      </main>
    );
  }

  return (
    <main className="captain-election">
      <header>
        <p>СОВЕТ ВЫЖИВШИХ</p>
        <h1>Выборы капитана</h1>
        <span>Выбери одного человека. NPC тоже проголосуют. За себя голосовать нельзя.</span>
      </header>
      <section className="captain-election__ballot">
        {captainCandidates.map((candidate) => {
          const isSelf = candidate === 'Рик';
          return (
            <button key={candidate} disabled={isSelf} onClick={() => setResult(countCaptainVotes(candidate))}>
              <i>{candidate.slice(0, 1)}</i>
              <strong>{candidate}</strong>
              <span>{isSelf ? 'Это ты' : 'Отдать голос'}</span>
            </button>
          );
        })}
      </section>
    </main>
  );
}
