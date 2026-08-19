import type { IntroScene } from '../lib/introScenes';

type AirplaneSceneProps = { scene: IntroScene; sceneNumber: number };

const cockpitFrames = new Set(['instruments', 'controls', 'pull-up', 'last-try', 'fall']);
const runningFrames = new Set(['decision', 'aisle', 'door']);
const seatedHandsFrames = new Set(['sky', 'cabin', 'first-bump', 'chime', 'pilot', 'silence', 'drop', 'masks', 'decision']);

export function AirplaneScene({ scene, sceneNumber }: AirplaneSceneProps) {
  const isCockpit = cockpitFrames.has(scene.id);
  const isRunning = runningFrames.has(scene.id);
  const isIsland = scene.id === 'island';
  const cameraClass = isIsland
    ? 'pov-camera--island'
    : isCockpit ? 'pov-camera--cockpit' : 'pov-camera--cabin';

  return (
    <section className={`pov-scene pov-scene--${scene.id}`} key={scene.id} aria-live="polite">
      <div className={`pov-camera ${cameraClass} ${isRunning ? 'pov-camera--running' : ''}`}>
        <div className="pov-vignette" />
        <div className="pov-red-flash" />
        <div className="pov-sun-glare" />
        <div className="seatbelt-signal"><span>●</span> ПРИСТЕГНИТЕ РЕМНИ</div>
        <div className="speaker-pulse"><i /><i /><i /></div>
        <div className="passenger-motion passenger-motion--left" />
        <div className="passenger-motion passenger-motion--right" />
        {scene.id === 'masks' && (
          <div className="pov-masks"><i><span /></i><i><span /></i><i><span /></i></div>
        )}
        {isCockpit && (
          <div className="pov-hands">
            <span className="pov-arm pov-arm--left"><i /></span>
            <span className="pov-arm pov-arm--right"><i /></span>
          </div>
        )}
        {seatedHandsFrames.has(scene.id) && (
          <div className="pov-seated-body"><i className="pov-knee pov-knee--left" /><i className="pov-knee pov-knee--right" /><span /></div>
        )}
        {scene.id === 'drop' && <div className="falling-bag" />}
        {isRunning && <div className="pov-running-hands"><i /><i /></div>}
        {isIsland && (
          <div className="island-view">
            <div className="island-view__sun" />
            <div className="island-view__sea" />
            <div className="island-view__shore" />
            <div className="island-view__survivor" />
          </div>
        )}
      </div>

      <div className="pov-hud">
        <div className="pov-hud__top">
          <p className="scene__time">{scene.time}</p>
          <p className="pov-frame-number">ЭКРАН {String(sceneNumber).padStart(2, '0')}</p>
        </div>
        <div className="pov-subtitle">
          <p className="scene__speaker">{scene.speaker}</p>
          <h2>{scene.title}</h2>
          <p className="scene__text">{scene.text}</p>
        </div>
        {scene.shout && <p className="scene__shout">{scene.shout}</p>}
      </div>
    </section>
  );
}
