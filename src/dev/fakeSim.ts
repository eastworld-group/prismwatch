import type { Command, EnemyId, EnemyPool, GroundPool, ProjectileKind, ProjectilePool, RunConfig, Sim, SimEvent, SimState } from '../contracts';
import { PROJECTILE_KINDS } from '../contracts/sim';
import { skillOf } from '../sim/build';
import { cuts, moveBlade, throwBlade, type Flight } from '../sim/combat/blade';
import { ELITE, ENEMIES, FOES, GUN_AT, TUNING, WEAPONS } from '../data';

const kindOf = (id: EnemyId) => ENEMIES.findIndex((e) => e.id === id), shotOf = (id: ProjectileKind) => PROJECTILE_KINDS.indexOf(id);
const { gun, racks, lock, baseLine } = TUNING;

/** A stand-in for building visuals and menus. It moves things and fires every kind of event. It has no real rules. */
export function createFakeSim(config: RunConfig): Sim {
  const f = (n: number) => new Float64Array(n);
  const pool = (n: number) => ({ count: 0, capacity: n, id: new Uint32Array(n), kind: new Uint16Array(n), x: f(n), y: f(n), prevX: f(n), prevY: f(n) });
  const E = TUNING.maxEnemies, P = TUNING.maxProjectiles;
  const enemies: EnemyPool = { ...pool(E), hp: f(E), maxHp: f(E), shield: f(E), slow: f(E).fill(1), timer: f(E), vx: f(E), lit: new Uint8Array(E), elite: new Uint8Array(E), link: new Uint32Array(E), wrap: new Uint32Array(E), drummed: new Uint8Array(E) };
  const shots: ProjectilePool = { ...pool(P), vx: f(P), vy: f(P), target: new Uint32Array(P), damage: f(P) };
  const ground: GroundPool = { count: 0, capacity: 64, kind: new Uint16Array(64), x: f(64), y: f(64), radius: f(64), remaining: new Uint16Array(64) };
  const blades: Record<number, Flight> = {};
  const blade = WEAPONS.find(w => w.id === 'buzz-blade')!.ranks[0]!.stats;
  const skill = skillOf(config), usesMax = config.gunTier >= GUN_AT.skillTwice ? 2 : 1;
  const state: SimState = {
    config, tick: 0, phase: 'combat', wave: 1, waveTick: 0, hp: 100, maxHp: 100, light: 0, lightNeeded: 8, level: 1, picksOwed: 0, spared: 0, plan: null, stops: {}, road: null, roadsPaid: [], rerollsLeft: 1, bansLeft: 1, kills: 0,
    fusions: [], cards: [], draft: null, aim: { x: gun.x, y: gun.y - 700, auto: false, handUntil: 0 },
    weapons: config.loadout.map((weapon) => ({ weapon, rank: 1, cooldown: 0, targets: [], ramp: 0, end: null })),
    enemies, projectiles: shots, ground, turrets: [], power: { kind: 'ball', charge: 1, shots: 0, windup: 0, to: null, waited: 0, rush: 0, flights: [] }, threats: [], boost: null,
    skill: skill && { id: skill.id, cooldown: 0, cooldownMax: skill.cooldown, active: 0, uses: usesMax, usesMax }, barrier: null, boss: null, coins: 0, cores: 0,
  };
  let nextId = 1, events: SimEvent[] = [], seed = config.seed || 1;
  const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296;
  const emit = (e: SimEvent) => events.push(e);
  const drop = (p: EnemyPool | ProjectilePool, i: number) => {
    const last = --p.count;
    for (const v of Object.values(p)) if (ArrayBuffer.isView(v)) (v as Float64Array)[i] = (v as Float64Array)[last]!;
  };
  const add = (p: EnemyPool | ProjectilePool, kind: number, x: number, y: number) => {
    const i = p.count++;
    p.id[i] = nextId++; p.kind[i] = kind; p.x[i] = p.prevX[i] = x; p.y[i] = p.prevY[i] = y;
    return i;
  };
  const spawn = () => {
    const dice = rnd(), id: EnemyId = dice < 0.45 ? 'warhead' : dice < 0.65 ? 'dart' : dice < 0.82 ? 'scout' : dice < 0.93 ? 'swarmer' : 'hulk', def = ENEMIES[kindOf(id)]!, falls = id === 'warhead' || id === 'dart';
    const from = 30 + rnd() * 480, i = add(enemies, kindOf(id), from, -30), to = Math.min(515, Math.max(25, from + (rnd() * 2 - 1) * FOES.slant)), seconds = (baseLine + 30) / (def.speed * 1.2);
    enemies.elite[i] = id === 'hulk' && rnd() < 0.4 ? 1 : 0; enemies.hp[i] = enemies.maxHp[i] = id === 'hulk' ? 60 : id === 'warhead' ? 14 : 6; enemies.slow[i] = 1;
    enemies.vx[i] = falls ? (to - from) / (seconds * 60) : 0;
    emit({ tick: state.tick, kind: 'spawn', id: enemies.id[i]!, enemy: id });
  };
  const hurt = (e: number, amount: number, colour: 'red' | 'green' | 'blue') => {
    const x = enemies.x[e]!, y = enemies.y[e]!, id = enemies.id[e]!, enemy = ENEMIES[enemies.kind[e]!]!.id;
    emit({ tick: state.tick, kind: 'hit', target: id, x, y, amount, colour, focused: enemies.lit[e] === 1, armoured: enemy === 'hulk' });
    enemies.hp[e]! -= amount;
    if (enemies.hp[e]! > 0) return;
    state.kills++; state.light++;
    emit({ tick: state.tick, kind: 'death', id, enemy, x, y, light: 1, elite: enemies.elite[e] === 1 });
    drop(enemies, e);
  };
  const command = (c: Command) => {
    const { aim, draft } = state;
    if (c.kind === 'speed') aim.speed = c.speed;
    else if (c.kind === 'aim') { aim.x = c.x; aim.y = Math.min(c.y, gun.y - 60); aim.handUntil = state.tick + lock.handTicks * (aim.speed ?? 1); }
    else if (c.kind === 'auto-aim') aim.auto = c.enabled;
    else if (draft && c.kind === 'reroll' && state.rerollsLeft > 0) { state.rerollsLeft--; draft.offers = ['build-cryo-beam', 'power', 'last-stand']; }
    else if (draft && (c.kind === 'pick' || c.kind === 'skip')) {
      if (c.kind === 'pick') state.cards.push(c.card);
      state.draft = null; state.phase = 'combat';
      emit({ tick: state.tick, kind: 'draft-close' });
    }
  };
  /** The main gun fires along the aim, the others at whatever they like. */
  const fire = (t: number) => state.weapons.forEach((w, slot) => {
    const a = Math.atan2(state.aim.x - gun.x, gun.y - state.aim.y), dx = Math.sin(a), dy = -Math.cos(a);
    if (w.weapon === 'popgun' && t % 34 === 0) {
      const i = add(shots, shotOf('slug'), gun.x, gun.y);
      shots.vx[i] = dx * 13; shots.vy[i] = dy * 13; shots.target[i] = 0;
      emit({ tick: t, kind: 'fire', slot, weapon: w.weapon, target: 0 });
    } else if (w.weapon === 'buzz-blade' && t % blade.cooldown! === 0) {
      const i = add(shots, shotOf('blade'), gun.x, gun.y);
      blades[shots.id[i]!] = throwBlade(dx * blade.speed!, dy * blade.speed!, blade);
      shots.target[i] = 0;
      shots.damage[i] = blade.damage!;
      emit({ tick: t, kind: 'fire', slot, weapon: w.weapon, target: 0 });
    } else if (w.weapon === 'rail-driver' && t % 100 === 0) {
      emit({ tick: t, kind: 'fire', slot, weapon: w.weapon, target: 0 });
      const k = (gun.y - 1) / -dy;
      emit({ tick: t, kind: 'arc', from: gun, to: { x: gun.x + dx * k, y: 1 }, colour: 'green', rail: true });
      for (let e = enemies.count - 1; e >= 0; e--) if (Math.abs((enemies.x[e]! - gun.x) * dy - (enemies.y[e]! - gun.y) * dx) < 22) hurt(e, 24, 'green');
    } else if (w.weapon === 'seeker-missiles' && t % 66 === 0 && enemies.count) for (let k = 0; k < 3; k++) {
      const rack = racks[k % 3]!, i = add(shots, shotOf('missile'), rack.x, rack.y);
      shots.target[i] = enemies.id[Math.floor(rnd() * enemies.count)]!; shots.vx[i] = dx * 3 + k - 1; shots.vy[i] = -4;
      emit({ tick: t, kind: 'fire', slot, weapon: w.weapon, target: shots.target[i]! });
    } else if (w.weapon === 'lance-laser' && slot === 0) {
      let near = 820, hit = -1;
      for (let e = 0; e < enemies.count; e++) {
        const ex = enemies.x[e]! - gun.x, ey = enemies.y[e]! - gun.y, along = ex * dx + ey * dy;
        if (along > 0 && along < near && Math.abs(ex * dy - ey * dx) < 24) { near = along; hit = e; }
      }
      w.end = { x: gun.x + dx * near, y: gun.y + dy * near };
      w.targets = hit < 0 ? [] : [enemies.id[hit]!]; w.ramp = hit < 0 ? 0 : Math.min(1, w.ramp + 1 / 150);
      if (hit >= 0 && t % 6 === 0) hurt(hit, 1 + w.ramp * 2, 'red');
    } else if (w.weapon === 'lance-laser' || w.weapon === 'cryo-beam') w.targets = enemies.count ? [enemies.id[w.weapon === 'cryo-beam' ? enemies.count - 1 : 0]!] : [];
  });
  return {
    state,
    send: command,
    step() {
      if (state.phase !== 'combat') return;
      const t = ++state.tick;
      state.waveTick++;
      if (t % 40 === 0 && enemies.count < 120) spawn();
      const ax = state.aim.x - gun.x, ay = state.aim.y - gun.y;
      for (let i = enemies.count - 1; i >= 0; i--) {
        const def = ENEMIES[enemies.kind[i]!]!, falls = def.id === 'warhead' || def.id === 'dart', down = Math.min(1, Math.max(0, enemies.y[i]! / baseLine));
        enemies.prevX[i] = enemies.x[i]!; enemies.prevY[i] = enemies.y[i]!;
        enemies.x[i]! += enemies.vx[i]!;
        enemies.y[i]! += (def.speed / 60) * enemies.slow[i]! * (falls ? FOES.fallFrom + (FOES.fallTo - FOES.fallFrom) * down : 1);
        const dx = enemies.x[i]! - gun.x, dy = enemies.y[i]! - gun.y, off = Math.abs(dx * ay - dy * ax) / Math.hypot(ax, ay), along = (dx * ax + dy * ay) / Math.hypot(ax, ay);
        enemies.lit[i] = enemies.y[i]! >= 0 && along > 0 && off < lock.halfWidth * along + def.radius * (enemies.elite[i] ? ELITE.radius : 1) ? 1 : 0;
        if (enemies.y[i]! > baseLine) { state.hp = Math.max(1, state.hp - def.contactDamage); emit({ tick: t, kind: 'base-hit', enemy: def.id, x: enemies.x[i]!, amount: def.contactDamage, hp: state.hp }); drop(enemies, i); }
      }
      fire(t);
      for (let i = shots.count - 1; i >= 0; i--) {
        shots.prevX[i] = shots.x[i]!; shots.prevY[i] = shots.y[i]!;
        if (shots.kind[i] === shotOf('blade')) {
          const id = shots.id[i]!, flight = blades[id]!;
          moveBlade(shots, i, flight);
          for (let j = enemies.count - 1; j >= 0; j--) {
            if (cuts(shots, i, flight, blade.width!, enemies, j)) hurt(j, shots.damage[i]!, 'blue');
          }
          if (flight.age === 2 * flight.turn) { delete blades[id]; drop(shots, i); }
          continue;
        }
        const aimed = shots.kind[i] === shotOf('slug');
        let e = aimed ? -1 : enemies.id.subarray(0, enemies.count).indexOf(shots.target[i]!);
        if (aimed) for (let k = 0; k < enemies.count; k++) if (Math.hypot(enemies.x[k]! - shots.x[i]!, enemies.y[k]! - shots.y[i]!) < ENEMIES[enemies.kind[k]!]!.radius + 8) { e = k; break; }
        if (e >= 0) {
          const dx = enemies.x[e]! - shots.x[i]!, dy = enemies.y[e]! - shots.y[i]!, d = Math.max(1, Math.hypot(dx, dy));
          if (aimed || d < 14) { hurt(e, aimed ? 5 : 6, 'green'); drop(shots, i); continue; }
          shots.vx[i]! += ((dx / d) * 7 - shots.vx[i]!) * 0.1; shots.vy[i]! += ((dy / d) * 7 - shots.vy[i]!) * 0.1;
        }
        shots.x[i]! += shots.vx[i]!; shots.y[i]! += shots.vy[i]!;
        if (shots.y[i]! < -40 || shots.x[i]! < -40 || shots.x[i]! > 580) drop(shots, i);
      }
      if (state.waveTick < 600) return;
      state.waveTick = 0; state.wave++; state.level++; state.light = 0; state.phase = 'draft';
      state.draft = { level: state.level, visitor: null, worth: 1, offers: ['rank-seeker-missiles', 'fusion-magenta', 'tenth-shot'] };
      emit({ tick: t, kind: 'wave-start', wave: state.wave }); emit({ tick: t, kind: 'draft-open', level: state.level, visitor: null });
    },
    drainEvents(into) { into.push(...events); events = []; },
    hash: () => state.tick,
    result: () => (state.phase === 'won' || state.phase === 'lost' ? { won: state.phase === 'won', wavesCleared: state.wave - 1, ticks: state.tick, level: state.level, kills: state.kills, hp: state.hp, maxHp: state.maxHp, bombs: { popped: 0, landed: 0 }, perfects: 0, powerDamage: 0, config, fusions: [...state.fusions], cards: [...state.cards], elites: 0, bosses: [], coins: state.coins, blocked: 0, damageByWeapon: {}, damageByTurret: {} } : null),
  };
}
