export type Reward = {
  id: string;
  icon: string;
  title: string;
  requiredScore: number;
};

export const REWARDS: Reward[] = [
  { id: 'explorer', icon: '🧭', title: 'Исследователь', requiredScore: 0 },
  { id: 'fisher', icon: '🎣', title: 'Счастливая удочка', requiredScore: 600 },
  { id: 'captain', icon: '🧢', title: 'Кепка капитана', requiredScore: 1400 },
  { id: 'rescuer', icon: '🦺', title: 'Спасатель', requiredScore: 2600 },
];

export function unlockedRewardIds(totalScore: number) {
  return REWARDS.filter((reward) => totalScore >= reward.requiredScore).map((reward) => reward.id);
}
