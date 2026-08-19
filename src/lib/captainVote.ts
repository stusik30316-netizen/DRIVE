import { npcNames } from './useNpcSurvivors';

export const captainCandidates = ['Рик', ...npcNames];

const npcVotes: Record<string, string> = {
  'Морти': 'Рик',
  'Джессика': 'Бет',
  'Саммер': 'Джессика',
  'Бет': 'Саммер',
  'Джерри': 'Бет',
  'Алекс': 'Рик',
  'Мия': 'Саммер',
  'Данияр': 'Морти',
  'София': 'Джессика',
  'Макс': 'Джерри',
  'Лея': 'Бет',
  'Арман': 'Рик',
  'Ника': 'Саммер',
  'Тим': 'Морти',
  'Эмма': 'Джерри',
};

export type ElectionResult = {
  captain: string;
  ranking: Array<{ name: string; votes: number }>;
};

export function countCaptainVotes(playerVote: string): ElectionResult {
  const totals = new Map(captainCandidates.map((candidate) => [candidate, 0]));
  Object.values(npcVotes).forEach((candidate) => {
    totals.set(candidate, (totals.get(candidate) ?? 0) + 1);
  });
  totals.set(playerVote, (totals.get(playerVote) ?? 0) + 1);
  const ranking = [...totals.entries()]
    .map(([name, votes]) => ({ name, votes }))
    .sort((a, b) => b.votes - a.votes || Number(b.name === playerVote) - Number(a.name === playerVote));
  return { captain: ranking[0].name, ranking };
}
