import { useEffect, useState } from 'react';
import { AirplaneScene } from './AirplaneScene';
import { introScenes } from '../lib/introScenes';
import { useFlightSound } from '../lib/useFlightSound';
import { useSkipVote } from '../lib/useSkipVote';
import '../styles/intro.css';

const SCENE_TIME = 2500;

type MultiplayerIntroProps = { room: string; soloMode?: boolean; onFinish: () => void };

export function MultiplayerIntro({ room, soloMode = false, onFinish }: MultiplayerIntroProps) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [soundStarted, setSoundStarted] = useState(false);
  const currentScene = introScenes[sceneIndex];
  const isFinished = sceneIndex === introScenes.length - 1;
  const { isMuted, startSound, toggleMute } = useFlightSound(currentScene.mood, currentScene.id);
  const { votes, hasVoted, vote, skipReached } = useSkipVote(room, !soloMode);

  useEffect(() => {
    if (skipReached) onFinish();
  }, [onFinish, skipReached]);

  useEffect(() => {
    if (isFinished) return;
    const timer = window.setTimeout(() => setSceneIndex((current) => current + 1), SCENE_TIME);
    return () => window.clearTimeout(timer);
  }, [isFinished, sceneIndex]);

  const soundClick = () => {
    if (!soundStarted) {
      startSound();
      setSoundStarted(true);
    } else toggleMute();
  };

  return (
    <main className={`cutscene cutscene--${currentScene.mood}`}>
      <header className="cutscene__header">
        <span>{soloMode ? 'NF 204 · ОДИНОЧНЫЙ ТЕСТ' : `NF 204 · КОМНАТА ${room}`}</span>
        <div className="cutscene__actions">
          <button className="cutscene__sound" onClick={soundClick}>
            {!soundStarted ? 'Включить звук' : isMuted ? 'Звук выкл.' : 'Звук вкл.'}
          </button>
          <button className="cutscene__skip" onClick={soloMode ? onFinish : vote} disabled={!soloMode && hasVoted}>
            {soloMode ? 'Пропустить' : hasVoted ? `Голос учтён · ${votes}/7` : `Скип · ${votes}/7`}
          </button>
        </div>
      </header>
      <AirplaneScene scene={currentScene} sceneNumber={sceneIndex + 1} />
      <footer className="cutscene__footer">
        <div className="scene-progress" aria-label="Прогресс заставки">
          {introScenes.map((scene, index) => <span key={scene.id} className={index <= sceneIndex ? 'is-active' : ''} />)}
        </div>
        {isFinished && <button className="cutscene__next" onClick={onFinish}>Начать выживание <span>→</span></button>}
      </footer>
    </main>
  );
}
