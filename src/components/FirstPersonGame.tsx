import { useCallback, useEffect, useRef, useState } from 'react';
import { renderIsland } from '../lib/renderIsland';
import { useMultiplayer } from '../lib/useMultiplayer';
import { usePlayerMovement } from '../lib/usePlayerMovement';
import { GameHud } from './GameHud';
import { VoiceChat } from './VoiceChat';
import { RoomFull } from './RoomFull';
import type { DayLoot, EscapeProgress, Supplies, SurvivorTask } from '../lib/gameTypes';
import { isHostileAnimal, weaponForTask } from '../lib/animalCombat';
import { useAnimalCombat } from '../lib/useAnimalCombat';
import { CombatHud } from './CombatHud';
import { PlayerDeath } from './PlayerDeath';
import { PistolView } from './PistolView';
import { FirstPersonTool } from './FirstPersonTool';
import { WorldCompass } from './WorldCompass';
import { SurvivalHud } from './SurvivalHud';
import { useSurvival } from '../lib/useSurvival';
import { useTaskActivity } from '../lib/useTaskActivity';
import { TaskActivityHud } from './TaskActivityHud';
import { useNpcSurvivors } from '../lib/useNpcSurvivors';
import { playAttackSound, playDamageSound, playFootstep } from '../lib/gameSound';
import { playEmptySound, playReloadSound } from '../lib/gameSound';
import { useAmmo } from '../lib/useAmmo';
import { AmmoHud } from './AmmoHud';
import { MobileControls } from './MobileControls';
import { GameTutorial } from './GameTutorial';
import { GameSettingsPanel } from './GameSettingsPanel';
import { MiniMap } from './MiniMap';
import { useGameSettings } from '../lib/useGameSettings';
import { useGameKeyboard } from '../lib/useGameKeyboard';
import { useRoomSocial } from '../lib/useRoomSocial';
import { SocialControls } from './SocialControls';
import { IslandWeather } from './IslandWeather';
import { useIslandWeather } from '../lib/useIslandWeather';
import { useIslandAmbience } from '../lib/useIslandAmbience';
import type { Inventory, Recipe } from '../lib/inventory';
import { changeInventory } from '../lib/inventory';
import { useInventory } from '../lib/useInventory';
import { InventoryPanel } from './InventoryPanel';
import { useExpeditionEvent } from '../lib/useExpeditionEvent';
import type { ExpeditionChoice } from '../lib/expeditionEvents';
import { ExpeditionEventCard } from './ExpeditionEventCard';
import { useWorldResources } from '../lib/useWorldResources';
import { PickupNotification } from './PickupNotification';
import type { CampUpgrades } from '../lib/adventureProgress';
import type { CraftedReward } from '../lib/inventory';

type FirstPersonGameProps = {
  room: string;
  name: string;
  soloMode?: boolean;
  task?: SurvivorTask;
  day: number;
  captain?: string;
  supplies: Supplies;
  progress: EscapeProgress;
  strength: number;
  inventory: Inventory;
  onInventoryChange: (inventory: Inventory) => void;
  camp: CampUpgrades;
  trust: number;
  onMaterialsFound: (amount: number) => void;
  onCrafted: (reward: CraftedReward) => void;
  onDecision: (trustChange: number) => void;
  onEndDay: (loot: DayLoot, meat: number) => void;
  onExit: () => void;
};

export function FirstPersonGame({ room, name, soloMode = false, task, day, captain, supplies, progress, strength, inventory, onInventoryChange, camp, trust, onMaterialsFound, onCrafted, onDecision, onEndDay, onExit }: FirstPersonGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [attackPulse, setAttackPulse] = useState(0);
  const [showTutorial, setShowTutorial] = useState(() => localStorage.getItem('island-tutorial-complete') !== 'yes');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [craftedLoot, setCraftedLoot] = useState<DayLoot>({ water: 0, food: 0, radio: 0, boat: 0 });
  const { settings, update: updateSetting } = useGameSettings();
  const { position, isMoving, setTouchInput, look } = usePlayerMovement(!showTutorial && !settingsOpen && !inventoryOpen, settings.sensitivity);
  const ammo = useAmmo(position);
  const { players, connected, roomFull, playerId, isHost } = useMultiplayer(room, name, position, !soloMode);
  const social = useRoomSocial(room, name, isHost, !soloMode);
  const workingNpcs = useNpcSurvivors(15 - players.length, day);
  const taskWeapon = weaponForTask(task);
  const [weapon, setWeapon] = useState(taskWeapon);
  const extraAnimalCount = players.length * 3 + Math.max(0, day - 1) * 2;
  const { animals, health, npcHealth, meat, hitText, damagePulse, attack, respawn, takeDamage, heal } = useAnimalCombat(position, weapon, workingNpcs, extraAnimalCount);
  const npcs = workingNpcs
    .filter((npc) => (npcHealth[npc.id] ?? 100) > 0)
    .map((npc) => ({
      ...npc,
      health: npcHealth[npc.id] ?? 100,
      npcStatus: animals.some((animal) => animal.health > 0 && isHostileAnimal(animal.kind) && Math.hypot(animal.x - npc.x, animal.y - npc.y) <= 7)
        ? 'Сражается' as const
        : npc.npcStatus,
    }));
  const survivors = [...players, ...npcs];
  const survival = useSurvival(takeDamage);
  const activity = useTaskActivity(task, position);
  const weather = useIslandWeather(day);
  const applyCraftedReward = useCallback((reward: { kind: Recipe['reward']; amount: number }) => {
    onCrafted(reward.kind);
    if (reward.kind === 'heal') heal(reward.amount);
    if (reward.kind === 'food') survival.addFood(reward.amount);
    if (reward.kind === 'water') survival.addWater(reward.amount);
    if (reward.kind === 'energy') survival.restoreEnergy(reward.amount);
    if (reward.kind === 'radio') setCraftedLoot((current) => ({ ...current, radio: current.radio + reward.amount }));
    if (reward.kind === 'boat') setCraftedLoot((current) => ({ ...current, boat: current.boat + reward.amount }));
  }, [heal, onCrafted, survival.addFood, survival.addWater, survival.restoreEnergy]);
  const inventorySystem = useInventory(task, activity.targets, inventory, onInventoryChange, applyCraftedReward);
  const completedTargets = activity.targets.filter((target) => target.completed).length;
  const applyEventChoice = useCallback((choice: ExpeditionChoice) => {
    if (choice.effect.inventory) onInventoryChange(changeInventory(inventory, choice.effect.inventory));
    if (choice.effect.damage) takeDamage(choice.effect.damage, 'Рискованное решение');
    if (choice.effect.energy) survival.restoreEnergy(choice.effect.energy);
    onDecision(choice.effect.trust ?? 0);
  }, [inventory, onDecision, onInventoryChange, survival.restoreEnergy, takeDamage]);
  const expedition = useExpeditionEvent(day, task, completedTargets, applyEventChoice);
  const worldResources = useWorldResources(day, position, inventory, onInventoryChange, onMaterialsFound);
  useIslandAmbience(position, weather, settings.volume, !showTutorial && !settingsOpen);
  const sceneRef = useRef({ position, survivors, animals, targets: activity.targets, pickups: ammo.pickups, resources: worldResources.pickups });
  sceneRef.current = { position, survivors, animals, targets: activity.targets, pickups: ammo.pickups, resources: worldResources.pickups };
  const performAttack = useCallback(() => {
    if (weapon === 'Пистолет' && !ammo.shoot()) {
      playEmptySound();
      return;
    }
    attack();
    playAttackSound(weapon);
    setAttackPulse((current) => current + 1);
  }, [ammo.shoot, attack, weapon]);

  const reload = useCallback(() => {
    if (weapon === 'Пистолет' && ammo.reload()) playReloadSound();
  }, [ammo.reload, weapon]);

  useGameKeyboard({
    active: !settingsOpen && !showTutorial && !inventoryOpen && !expedition.event,
    taskWeapon, attack: performAttack, interact: activity.interact,
    eat: survival.eat, drink: survival.drink, reload, setWeapon,
    toggleSettings: () => setSettingsOpen((current) => !current),
    toggleInventory: () => setInventoryOpen((current) => !current),
  });

  useEffect(() => setWeapon(taskWeapon), [taskWeapon]);
  useEffect(() => {
    if (damagePulse > 0) playDamageSound();
  }, [damagePulse]);

  useEffect(() => {
    if (!isMoving || showTutorial || settingsOpen) return;
    const timer = window.setInterval(playFootstep, 430);
    return () => window.clearInterval(timer);
  }, [isMoving, settingsOpen, showTutorial]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let frame = 0;
    let lastDraw = 0;
    const draw = (now: number) => {
      const lowPower = document.documentElement.dataset.device === 'mobile'
        || document.documentElement.dataset.reducedEffects === 'true';
      const frameTime = lowPower ? 1000 / 30 : 1000 / 50;
      if (!document.hidden && now - lastDraw >= frameTime) {
        const scene = sceneRef.current;
        renderIsland(canvas, scene.position, scene.survivors, scene.animals, scene.targets, scene.pickups, scene.resources);
        lastDraw = now;
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  if (roomFull) return <RoomFull />;

  return (
    <main className={`first-person-game${isMoving ? ' is-moving' : ''}`}>
      <canvas
        ref={canvasRef}
        className="first-person-game__canvas"
        onClick={(event) => {
          if (document.documentElement.dataset.device === 'mobile') return;
          if (document.pointerLockElement !== event.currentTarget) {
            void event.currentTarget.requestPointerLock();
            return;
          }
          performAttack();
        }}
        aria-label="Остров от первого лица"
      />
      <IslandWeather weather={weather} />
      {health > 0 && (
        <MobileControls
          onMove={setTouchInput}
          onLook={look}
          onAttack={performAttack}
          onInteract={activity.interact}
          onReload={reload}
          onEat={survival.eat}
          onDrink={survival.drink}
          onInventory={() => setInventoryOpen(true)}
        />
      )}
      <CombatHud weapon={weapon} taskWeapon={taskWeapon} health={health} animals={animals} meat={meat} hitText={hitText} />
      {weapon === 'Пистолет' && <AmmoHud loaded={ammo.loaded} reserve={ammo.reserve} reloading={ammo.reloading} message={ammo.message} />}
      <WorldCompass position={position} animals={animals} survivors={survivors} targets={activity.targets} />
      <MiniMap position={position} animals={animals} survivors={survivors} targets={activity.targets} />
      <TaskActivityHud task={task} targets={activity.targets} loot={activity.loot} message={activity.message} />
      <PickupNotification message={worldResources.notification || inventorySystem.message} />
      {health > 0 && <div key={attackPulse} className={`weapon-action${ammo.reloading ? ' is-reloading' : ''}`}>
        {weapon === 'Пистолет' ? <PistolView /> : <FirstPersonTool weapon={weapon} />}
      </div>}
      {damagePulse > 0 && <div key={damagePulse} className="damage-reaction"><strong>А-А-АЙ!</strong><span>Святая какашка, больно!</span></div>}
      <SurvivalHud {...survival} onEat={survival.eat} onDrink={survival.drink} />
      {health <= 0 && <PlayerDeath message={hitText} onRespawn={respawn} />}
      <GameHud
        room={room} playerCount={survivors.length + 1} connected={connected} soloMode={soloMode}
        task={task} day={day} captain={captain} supplies={supplies} progress={progress} strength={strength} camp={camp} trust={trust}
        onEndDay={() => {
          const multiplier = social.funEvent?.lootMultiplier ?? 1;
          onEndDay({
            water: Math.round(activity.loot.water * multiplier) + craftedLoot.water,
            food: Math.round(activity.loot.food * multiplier) + craftedLoot.food,
            radio: Math.round(activity.loot.radio * multiplier) + craftedLoot.radio,
            boat: Math.round(activity.loot.boat * multiplier) + craftedLoot.boat,
          }, Math.round(meat * multiplier));
        }}
      />
      <button className="game-settings-button" type="button" onClick={() => setSettingsOpen(true)} aria-label="Открыть настройки">⚙</button>
      <button className="inventory-button" type="button" onClick={() => setInventoryOpen(true)} aria-label="Открыть рюкзак">🎒 <span>I</span></button>
      {!soloMode && <VoiceChat room={room} name={name} playerId={playerId} position={position} players={players} />}
      {!soloMode && <SocialControls lastEmote={social.lastEmote} funEvent={social.funEvent} onEmote={social.sendEmote} />}
      {showTutorial && <GameTutorial onFinish={() => setShowTutorial(false)} />}
      {settingsOpen && <GameSettingsPanel settings={settings} onChange={updateSetting} onClose={() => setSettingsOpen(false)} onExit={onExit} />}
      {inventoryOpen && <InventoryPanel inventory={inventory} message={inventorySystem.message} onCraft={inventorySystem.craft} onClose={() => setInventoryOpen(false)} />}
      {expedition.event && <ExpeditionEventCard event={expedition.event} outcome={expedition.outcome} onChoose={expedition.choose} onClose={expedition.close} />}
    </main>
  );
}
