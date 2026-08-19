import { useCallback, useEffect, useRef, useState } from 'react';
import { canWalk } from './islandMap';
import { createAnimals, isHostileAnimal, weaponDamage, weaponRange } from './animalCombat';
import type { Animal, OnlinePlayer, PlayerPosition, Weapon } from './gameTypes';
import { islandTraps } from './islandTraps';
import { applyNpcAttacks, findClosestSurvivor } from './npcCombat';

export function useAnimalCombat(position: PlayerPosition, weapon: Weapon, npcs: OnlinePlayer[], extraAnimalCount = 0) {
  const positionRef = useRef(position);
  const npcsRef = useRef(npcs);
  const healthRef = useRef(100);
  const animalsRef = useRef<Animal[]>(createAnimals(weapon, extraAnimalCount));
  const lastAttacks = useRef(new Map<string, number>());
  const lastTrapHits = useRef(new Map<string, number>());
  const lastNpcAttacks = useRef(new Map<string, number>());
  const npcHealthRef = useRef(new Map<string, number>());
  const lootedAnimals = useRef(new Set<string>());
  const [animals, setAnimals] = useState<Animal[]>(animalsRef.current);
  const [health, setHealth] = useState(100);
  const [meat, setMeat] = useState(0);
  const [hitText, setHitText] = useState('');
  const [damagePulse, setDamagePulse] = useState(0);
  const [npcHealth, setNpcHealth] = useState<Record<string, number>>({});

  useEffect(() => { positionRef.current = position; }, [position]);
  useEffect(() => {
    npcsRef.current = npcs;
    let added = false;
    npcs.forEach((npc) => {
      if (!npcHealthRef.current.has(npc.id)) {
        npcHealthRef.current.set(npc.id, 100);
        added = true;
      }
    });
    if (added) setNpcHealth(Object.fromEntries(npcHealthRef.current));
  }, [npcs]);
  useEffect(() => {
    const nextAnimals = createAnimals(weapon, extraAnimalCount);
    animalsRef.current = nextAnimals;
    setAnimals(nextAnimals);
    setHealth(100);
    healthRef.current = 100;
    setMeat(0);
    lootedAnimals.current.clear();
    lastAttacks.current.clear();
    lastTrapHits.current.clear();
  }, [extraAnimalCount]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (healthRef.current <= 0) return;
      const player = positionRef.current;
      let incomingDamage = 0;
      const npcDamage = new Map<string, number>();
      const attackers: string[] = [];
      const now = performance.now();
      islandTraps.forEach((trap) => {
        const distance = Math.hypot(player.x - trap.x, player.y - trap.y);
        const lastHit = lastTrapHits.current.get(trap.id) ?? 0;
        if (distance < trap.triggerRange && now - lastHit > 1800) {
          incomingDamage += trap.damage;
          attackers.push(trap.kind);
          lastTrapHits.current.set(trap.id, now);
        }
      });
      let nextAnimals = animalsRef.current.map((animal) => {
        if (animal.health <= 0) return animal;
        const target = findClosestSurvivor(animal, player, npcsRef.current, npcHealthRef.current);
        const dx = target.x - animal.x;
        const dy = target.y - animal.y;
        if (!isHostileAnimal(animal.kind)) {
          if (target.distance > 5 || target.distance < 0.1) return animal;
          const nextX = animal.x - (dx / target.distance) * animal.speed * 0.7;
          const nextY = animal.y - (dy / target.distance) * animal.speed * 0.7;
          return { ...animal, x: canWalk(nextX, animal.y) ? nextX : animal.x, y: canWalk(animal.x, nextY) ? nextY : animal.y };
        }
        const lastAttack = lastAttacks.current.get(animal.id) ?? 0;
        if (target.distance < animal.attackRange && now - lastAttack > animal.attackCooldown) {
          if (target.id === 'player') {
            incomingDamage += animal.damage;
            attackers.push(animal.kind);
          } else {
            npcDamage.set(target.id, (npcDamage.get(target.id) ?? 0) + animal.damage);
          }
          lastAttacks.current.set(animal.id, now);
        }
        if (target.distance > animal.detectionRange || target.distance < animal.attackRange * 0.72) return animal;
        const nextX = animal.x + (dx / target.distance) * animal.speed;
        const nextY = animal.y + (dy / target.distance) * animal.speed;
        return {
          ...animal,
          x: canWalk(nextX, animal.y) ? nextX : animal.x,
          y: canWalk(animal.x, nextY) ? nextY : animal.y,
        };
      });
      nextAnimals = applyNpcAttacks(nextAnimals, npcsRef.current, npcHealthRef.current, lastNpcAttacks.current, now);
      npcDamage.forEach((damage, npcId) => {
        npcHealthRef.current.set(npcId, Math.max(0, (npcHealthRef.current.get(npcId) ?? 100) - damage));
      });
      if (npcDamage.size > 0) setNpcHealth(Object.fromEntries(npcHealthRef.current));
      animalsRef.current = nextAnimals;
      setAnimals([...nextAnimals]);
      if (incomingDamage > 0) {
        setDamagePulse((current) => current + 1);
        setHealth((current) => {
          const next = Math.max(0, Math.round((current - incomingDamage) * 10) / 10);
          healthRef.current = next;
          const attacker = attackers[0] ?? 'Животное';
          const group = attackers.length > 1 ? ` и ещё ${attackers.length - 1}` : '';
          const attackVerb = attackers.length > 1 ? 'атакуют' : 'атакует';
          const killVerb = attackers.length > 1 ? 'убили' : 'убил';
          setHitText(next === 0 ? `${attacker}${group} ${killVerb} тебя` : `А-а-ай! Святая какашка, больно! ${attacker}${group} ${attackVerb}: −${incomingDamage.toFixed(0)}`);
          return next;
        });
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, []);

  const attack = useCallback(() => {
    if (health <= 0) return;
    const player = positionRef.current;
    let targetId = '';
    let targetDistance = weaponRange(weapon);
    animalsRef.current.forEach((animal) => {
      if (animal.health <= 0) return;
      const dx = animal.x - player.x;
      const dy = animal.y - player.y;
      const distance = Math.hypot(dx, dy);
      let angle = Math.atan2(dy, dx) - player.angle;
      while (angle > Math.PI) angle -= Math.PI * 2;
      while (angle < -Math.PI) angle += Math.PI * 2;
      if (distance < targetDistance && Math.abs(angle) < 0.65) {
        targetId = animal.id;
        targetDistance = distance;
      }
    });
    if (!targetId) { setHitText('Слишком далеко'); return; }
    const damage = weaponDamage(weapon);
    const target = animalsRef.current.find((animal) => animal.id === targetId);
    const isKilled = Boolean(target && target.health <= damage);
    const nextAnimals = animalsRef.current.map((animal) => animal.id === targetId
      ? { ...animal, health: Math.max(0, animal.health - damage) } : animal);
    animalsRef.current = nextAnimals;
    setAnimals(nextAnimals);
    if (target && isKilled && !lootedAnimals.current.has(targetId)) {
      lootedAnimals.current.add(targetId);
      setMeat((current) => current + target.meat);
      setHitText(`${target.kind} побеждён: 🥩 +${target.meat}`);
    } else {
      setHitText(`${weapon}: −${damage}`);
    }
  }, [health, weapon]);

  const takeDamage = useCallback((damage: number, source: string) => {
    setDamagePulse((current) => current + 1);
    setHealth((current) => {
      const next = Math.max(0, current - damage);
      healthRef.current = next;
      setHitText(next === 0 ? `${source} погубил тебя` : `А-а-ай! ${source}: −${damage}`);
      return next;
    });
  }, []);

  const heal = useCallback((amount: number) => {
    setHealth((current) => {
      const next = Math.min(100, current + amount);
      healthRef.current = next;
      setHitText(`Первая помощь: +${Math.round(next - current)} здоровья`);
      return next;
    });
  }, []);

  const respawn = useCallback(() => {
    setHealth(100);
    healthRef.current = 100;
    setMeat(0);
    setHitText('Ты возродился в лагере');
    const nextAnimals = createAnimals(weapon, extraAnimalCount);
    animalsRef.current = nextAnimals;
    setAnimals(nextAnimals);
    lootedAnimals.current.clear();
    lastAttacks.current.clear();
    lastTrapHits.current.clear();
  }, [extraAnimalCount, weapon]);

  return { animals, health, npcHealth, meat, hitText, damagePulse, attack, respawn, takeDamage, heal };
}
