import { useCallback, useState } from 'react';
import { FirstPersonGame } from '../components/FirstPersonGame';
import { GameLobby } from '../components/GameLobby';
import { MultiplayerIntro } from '../components/MultiplayerIntro';
import { MorningBriefing } from '../components/MorningBriefing';
import type { SurvivorTask } from '../lib/gameTypes';
import type { DayLoot, EscapeProgress, NightEvent, NightResult, Supplies } from '../lib/gameTypes';
import { addLoot, buildBoatAtDayEnd, createNightEvent, resolveNight } from '../lib/dayCycle';
import { EveningReport } from '../components/EveningReport';
import { GameEnding } from '../components/GameEnding';
import { SurvivorCouncil } from '../components/SurvivorCouncil';
import { CaptainElection } from '../components/CaptainElection';
import { CampfirePreparation } from '../components/CampfirePreparation';
import { SleepingScene } from '../components/SleepingScene';
import { collectNpcLoot } from '../lib/npcWork';
import { MissionBriefing } from '../components/MissionBriefing';
import { BeginnerGuide } from '../components/BeginnerGuide';
import { MorningConversation } from '../components/MorningConversation';
import '../styles/game.css';
import '../styles/game-controls.css';
import '../styles/mobile.css';
import '../styles/council.css';
import '../styles/online.css';
import '../styles/beginner.css';
import '../styles/sleep.css';
import '../styles/morning-conversation.css';
import '../styles/morning-briefing.css';
import { clearGameSave, loadLocalGame, useGameSaveSync } from '../lib/gameProgress';
import type { SavedGame } from '../lib/gameProgress';
import { normalizeInventory, STARTING_INVENTORY } from '../lib/inventory';
import type { Inventory } from '../lib/inventory';
import type { CraftedReward } from '../lib/inventory';
import { EMPTY_CAMP, EMPTY_STATS } from '../lib/adventureProgress';
import type { CampUpgrades, GameStats } from '../lib/adventureProgress';

type Phase = 'guide' | 'intro' | 'council' | 'election' | 'morning' | 'briefing' | 'mission' | 'game' | 'evening' | 'campfire' | 'sleep' | 'ending';
type Session = { name: string; room: string; phase: Phase; task?: SurvivorTask; captain?: string };
const SOLO_TEST_MODE = false;

function makeTestSession(): Session {
  return {
    name: localStorage.getItem('island-player-name') ?? 'Тестер',
    room: `TEST-${crypto.randomUUID().slice(0, 6)}`,
    phase: 'intro',
  };
}

export function GamePage() {
  const [initialSave] = useState(loadLocalGame);
  const [session, setSession] = useState<Session | null>(() => initialSave?.session ?? (SOLO_TEST_MODE ? makeTestSession() : null));
  const [day, setDay] = useState(initialSave?.day ?? 1);
  const [supplies, setSupplies] = useState<Supplies>(initialSave?.supplies ?? { water: 20, food: 31 });
  const [progress, setProgress] = useState<EscapeProgress>(initialSave?.progress ?? { radio: 0, boat: 0 });
  const [loot, setLoot] = useState<DayLoot | null>(null);
  const [npcLoot, setNpcLoot] = useState<DayLoot | null>(null);
  const [strength, setStrength] = useState(initialSave?.strength ?? 100);
  const [inventory, setInventory] = useState<Inventory>(() => normalizeInventory(initialSave?.inventory));
  const [camp, setCamp] = useState<CampUpgrades>(() => ({ ...EMPTY_CAMP, ...initialSave?.camp }));
  const [stats, setStats] = useState<GameStats>(() => ({ ...EMPTY_STATS, ...initialSave?.stats }));
  const [trust, setTrust] = useState(initialSave?.trust ?? 50);
  const [nightEvent, setNightEvent] = useState<NightEvent | null>(null);
  const [nightResult, setNightResult] = useState<NightResult | null>(null);
  const [fireLit, setFireLit] = useState(false);
  const [boatSpent, setBoatSpent] = useState<Supplies>({ water: 0, food: 0 });
  const applyCloudSave = useCallback((save: SavedGame) => {
    setDay(save.day); setSupplies(save.supplies); setProgress(save.progress); setStrength(save.strength);
    setInventory(normalizeInventory(save.inventory));
    setCamp({ ...EMPTY_CAMP, ...save.camp });
    setStats({ ...EMPTY_STATS, ...save.stats });
    setTrust(save.trust ?? 50);
    if (save.session) setSession(save.session);
  }, []);
  useGameSaveSync({ day, supplies, progress, strength, inventory, camp, stats, trust, session: session ?? undefined }, applyCloudSave);

  const recordMaterials = useCallback((amount: number) => setStats((current) => ({ ...current, materialsFound: current.materialsFound + amount })), []);
  const recordDecision = useCallback((trustChange: number) => {
    setStats((current) => ({ ...current, decisionsMade: current.decisionsMade + 1 }));
    setTrust((current) => Math.max(0, Math.min(100, current + trustChange)));
  }, []);
  const recordCraft = useCallback((reward: CraftedReward) => {
    setStats((current) => ({ ...current, itemsCrafted: current.itemsCrafted + 1 }));
    if (reward === 'shelter' || reward === 'storage' || reward === 'signalFire') {
      setCamp((current) => ({ ...current, [reward]: Math.min(3, current[reward] + 1) }));
    }
  }, []);

  if (!session) {
    return <GameLobby onStart={(name, room) => setSession({ name, room, phase: localStorage.getItem('island-beginner-guide-seen') === 'yes' ? 'intro' : 'guide' })} />;
  }

  if (session.phase === 'guide') return <BeginnerGuide onFinish={() => setSession({ ...session, phase: 'intro' })} />;

  if (session.phase === 'intro') {
    return <MultiplayerIntro room={session.room} soloMode={SOLO_TEST_MODE} onFinish={() => setSession({ ...session, phase: 'council' })} />;
  }

  if (session.phase === 'council') {
    return <SurvivorCouncil playerName={session.name} onFinish={() => setSession({ ...session, phase: 'election' })} />;
  }

  if (session.phase === 'election') {
    return <CaptainElection onComplete={(captain) => setSession({ ...session, captain, phase: 'briefing' })} />;
  }

  if (session.phase === 'briefing') {
    return <MorningBriefing day={day} captain={session.captain} onChoose={(task) => setSession({ ...session, task, phase: 'mission' })} />;
  }

  if (session.phase === 'morning') {
    return <MorningConversation day={day} captain={session.captain} playerName={session.name} supplies={supplies} progress={progress} strength={strength} nightEvent={nightEvent} onFinish={() => setSession({ ...session, phase: 'briefing' })} />;
  }

  if (session.phase === 'mission' && session.task) {
    return <MissionBriefing task={session.task} day={day} captain={session.captain} onStart={() => setSession({ ...session, phase: 'game' })} />;
  }

  const finishDay = (taskLoot: DayLoot, meat: number) => {
    if (!session.task) return;
    const found = { ...taskLoot, food: taskLoot.food + meat };
    const teamFound = collectNpcLoot(day);
    const combined = {
      water: found.water + teamFound.water,
      food: found.food + teamFound.food,
      radio: found.radio + teamFound.radio,
      boat: found.boat + teamFound.boat,
    };
    const totals = addLoot(supplies, progress, combined);
    const boatBuild = buildBoatAtDayEnd(totals.supplies, totals.progress);
    setLoot(found);
    setNpcLoot(teamFound);
    setBoatSpent(boatBuild.spent);
    setSupplies(boatBuild.supplies);
    setProgress(boatBuild.progress);
    setSession({ ...session, phase: 'evening' });
  };

  const beginSleep = (hasFire: boolean) => {
    const event = createNightEvent(hasFire);
    setFireLit(hasFire);
    setNightEvent(event);
    setNightResult(resolveNight(supplies, strength, event));
    setSession({ ...session, phase: 'sleep' });
  };

  const finishNight = () => {
    if (!nightResult) return;
    setSupplies(nightResult.supplies);
    setStrength(nightResult.strength);
    if (day === 7 || nightResult.strength <= 0) setSession({ ...session, phase: 'ending' });
    else {
      setDay((current) => current + 1);
      setSession({ ...session, task: undefined, phase: 'morning' });
    }
  };

  const resetRound = () => {
    setDay(1);
    setSupplies({ water: 20, food: 31 });
    setProgress({ radio: 0, boat: 0 });
    setStrength(100);
    setInventory(STARTING_INVENTORY);
    setCamp(EMPTY_CAMP);
    setStats(EMPTY_STATS);
    setTrust(50);
    setLoot(null);
    setNpcLoot(null);
    setNightEvent(null);
    setNightResult(null);
    setFireLit(false);
    setBoatSpent({ water: 0, food: 0 });
    clearGameSave();
  };

  const restart = () => {
    resetRound();
    setSession({ ...session, captain: undefined, task: undefined, phase: 'council' });
  };

  const exitGame = () => {
    resetRound();
    setSession(null);
  };

  if (session.phase === 'evening' && loot && npcLoot) {
    return <EveningReport day={day} loot={loot} npcLoot={npcLoot} boatSpent={boatSpent} boatProgress={progress.boat} onPrepareNight={() => setSession({ ...session, phase: 'campfire' })} />;
  }

  if (session.phase === 'campfire') {
    return <CampfirePreparation day={day} room={session.room} name={session.name} camp={camp} trust={trust} soloMode={SOLO_TEST_MODE} onSleep={beginSleep} />;
  }

  if (session.phase === 'sleep' && nightEvent && nightResult) {
    return <SleepingScene day={day} fireLit={fireLit} event={nightEvent} result={nightResult} onWake={finishNight} />;
  }

  if (session.phase === 'ending') {
    return <GameEnding name={session.name} room={session.room} progress={progress} strength={strength} days={day} camp={camp} stats={stats} trust={trust} onRestart={restart} onLeave={() => { clearGameSave(); setSession(null); }} />;
  }

  return (
    <FirstPersonGame
      name={session.name} room={session.room} task={session.task} soloMode={SOLO_TEST_MODE}
      day={day} captain={session.captain} supplies={supplies} progress={progress} strength={strength} onEndDay={finishDay}
      inventory={inventory} onInventoryChange={setInventory}
      camp={camp} trust={trust} onMaterialsFound={recordMaterials} onCrafted={recordCraft} onDecision={recordDecision}
      onExit={exitGame}
    />
  );
}
