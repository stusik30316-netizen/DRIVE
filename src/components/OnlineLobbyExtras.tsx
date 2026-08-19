import { useEffect, useState } from 'react';
import { REWARDS, unlockedRewardIds } from '../lib/gameRewards';
import { loadLeaderboard, loadLocalProfile, selectReward } from '../lib/onlineProgress';
import type { LeaderboardEntry, PlayerProfile } from '../lib/onlineProgress';

const CHALLENGES = [
  { label: 'Сыграй один матч', goal: 1, value: (profile: PlayerProfile) => profile.dailyGames },
  { label: 'Переживи 5 дней', goal: 5, value: (profile: PlayerProfile) => profile.dailyDays },
  { label: 'Заработай 500 очков', goal: 500, value: (profile: PlayerProfile) => profile.dailyScore },
];

export function OnlineLobbyExtras() {
  const [profile, setProfile] = useState(loadLocalProfile);
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const unlocked = unlockedRewardIds(profile.totalScore);

  useEffect(() => { void loadLeaderboard().then(setLeaders); }, []);

  return (
    <section className="online-lobby-extras">
      <div>
        <h2>Задания дня</h2>
        {CHALLENGES.map((challenge) => {
          const value = Math.min(challenge.value(profile), challenge.goal);
          return <p key={challenge.label} className={value === challenge.goal ? 'is-done' : ''}><span>{value === challenge.goal ? '✅' : '🎯'} {challenge.label}</span><b>{value}/{challenge.goal}</b></p>;
        })}
      </div>
      <div>
        <h2>Награды · {profile.totalScore} очков</h2>
        <div className="reward-list">
          {REWARDS.map((reward) => {
            const available = unlocked.includes(reward.id);
            return <button key={reward.id} type="button" disabled={!available} className={profile.selectedReward === reward.id ? 'is-selected' : ''} onClick={() => setProfile(selectReward(reward.id))} title={available ? reward.title : `Нужно ${reward.requiredScore} очков`}><span>{available ? reward.icon : '🔒'}</span><small>{reward.title}</small></button>;
          })}
        </div>
      </div>
      <div>
        <h2>Лучшие спасатели</h2>
        {leaders.length === 0 ? <small>Таблица появится после первых зарегистрированных игроков.</small> : leaders.slice(0, 5).map((leader, index) => <p key={`${leader.display_name}-${index}`}><span>{index + 1}. {leader.display_name}</span><b>{leader.best_score}</b></p>)}
      </div>
    </section>
  );
}
