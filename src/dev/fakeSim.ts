import type { Command, EnemyPool, GroundPool, ProjectilePool, RunConfig, Sim, SimEvent, SimState } from '../contracts';
import { ENEMIES, TUNING } from '../data';

/** A stand-in for building visuals and menus. It moves things and fires every kind of event. It has no real rules. */
export function createFakeSim(config: RunConfig): Sim {
  const pool = (n: number) => ({ count: 0, capacity: n, id: new Uint32Array(n), kind: new Uint16Array(n), x: new Float64Array(n), y: new Float64Array(n), prevX: new Float64Array(n), prevY: new Float64Array(n) });
  const f = (n: number) => new Float64Array(n);
  const E = 512, P = 768;
  const enemies: EnemyPool = { ...pool(E), hp: f(E), maxHp: f(E), shield: f(E), slow: f(E).fill(1), lit: new Uint8Array(E), elite: new Uint8Array(E) };
  const shots: ProjectilePool = { ...pool(P), vx: f(P), vy: f(P), target: new Uint32Array(P), damage: f(P) };
  const ground: GroundPool = { count: 0, capacity: 64, kind: new Uint16Array(64), x: f(64), y: f(64), radius: f(64), remaining: new Uint16Array(64) };
  const state: SimState = {
    config, tick: 0, phase: 'combat', wave: 1, waveTick: 0, hp: 100, maxHp: 100, light: 0, lightNeeded: 8, level: 1, picksOwed: 0, rerollsLeft: 1, bansLeft: 1, kills: 0,
    fusions: [], cards: [], draft: null,
    focus: { active: false, auto: false, byAuto: false, x: 270, y: 200, light: 240, capacity: 240 },
    weapons: config.loadout.map((weapon) => ({ weapon, rank: 1, cooldown: 0, targets: [], ramp: 0 })),
    enemies, projectiles: shots, ground, skill: { id: 'barrage', cooldown: 0, cooldownMax: 2100, active: 0 }, barrier: null, boss: null, cores: 0,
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
  const openDraft = () => {
    state.phase = 'draft';
    state.draft = { level: state.level, offers: ['rank-seeker-missiles', 'fusion-magenta', 'tenth-shot'] };
    state.focus.active = false;
    emit({ tick: state.tick, kind: 'draft-open', level: state.level });
  };
  const command = (c: Command) => {
    const fo = state.focus;
    if (c.kind === 'focus-start' || c.kind === 'focus-aim') { fo.x = c.x; fo.y = c.y; if (c.kind === 'focus-start' && fo.light > 60) fo.active = true; }
    else if (c.kind === 'focus-end') fo.active = false;
    else if (c.kind === 'auto-focus') fo.auto = c.enabled;
    else if (state.phase === 'draft' && c.kind === 'reroll' && state.rerollsLeft > 0) { state.rerollsLeft--; state.draft!.offers = ['build-cryo-beam', 'power', 'last-stand']; }
    else if (state.phase === 'draft' && (c.kind === 'pick' || c.kind === 'skip')) {
      if (c.kind === 'pick') state.cards.push(c.card);
      state.draft = null; state.phase = 'combat';
      emit({ tick: state.tick, kind: 'draft-close' });
    }
  };
  return {
    state,
    send: command,
    step() {
      if (state.phase !== 'combat') return;
      const t = ++state.tick;
      state.waveTick++;
      const fo = state.focus;
      if (fo.active) { if (--fo.light <= 0) fo.active = false; } else fo.light = Math.min(fo.capacity, fo.light + 0.5);
      if (t % 24 === 0 && enemies.count < 120) {
        const kind = rnd() < 0.15 ? 2 : rnd() < 0.5 ? 1 : 0, i = add(enemies, kind, 40 + rnd() * 460, -30);
        enemies.elite[i] = kind === 2 && rnd() < 0.3 ? 1 : 0; enemies.hp[i] = enemies.maxHp[i] = kind === 2 ? 60 : 12; enemies.slow[i] = 1;
        emit({ tick: t, kind: 'spawn', id: enemies.id[i]!, enemy: ENEMIES[kind]!.id });
      }
      for (let i = enemies.count - 1; i >= 0; i--) {
        enemies.prevX[i] = enemies.x[i]!; enemies.prevY[i] = enemies.y[i]!;
        enemies.y[i]! += (ENEMIES[enemies.kind[i]!]!.speed / 60) * enemies.slow[i]!;
        enemies.lit[i] = fo.active && Math.abs(enemies.x[i]! - fo.x) < 80 ? 1 : 0;
        if (enemies.y[i]! > TUNING.baseLine) { state.hp = Math.max(1, state.hp - 3); emit({ tick: t, kind: 'base-hit', x: 270, amount: 3, hp: state.hp }); drop(enemies, i); }
      }
      if (t % 40 === 0 && enemies.count) for (let k = 0; k < 4; k++) {
        const rack = TUNING.racks[k % 3]!, i = add(shots, k === 3 ? 2 : 0, rack.x, rack.y);
        shots.target[i] = enemies.id[Math.floor(rnd() * enemies.count)]!; shots.vx[i] = (k - 1.5) * 1.5; shots.vy[i] = -4;
        emit({ tick: t, kind: 'fire', slot: 0, weapon: 'seeker-missiles', target: shots.target[i]! });
      }
      for (const w of state.weapons) if (w.weapon === 'lance-laser' || w.weapon === 'cryo-beam') { w.targets = enemies.count ? [enemies.id[w.weapon === 'cryo-beam' ? enemies.count - 1 : 0]!] : []; w.ramp = (t % 180) / 180; }
      for (let i = shots.count - 1; i >= 0; i--) {
        shots.prevX[i] = shots.x[i]!; shots.prevY[i] = shots.y[i]!;
        const e = enemies.id.subarray(0, enemies.count).indexOf(shots.target[i]!);
        if (e >= 0) {
          const dx = enemies.x[e]! - shots.x[i]!, dy = enemies.y[e]! - shots.y[i]!, d = Math.max(1, Math.sqrt(dx * dx + dy * dy));
          shots.vx[i]! += ((dx / d) * 7 - shots.vx[i]!) * 0.1; shots.vy[i]! += ((dy / d) * 7 - shots.vy[i]!) * 0.1;
          if (d < 20) {
            const amount = 6 + Math.floor(rnd() * 20), x = enemies.x[e]!, y = enemies.y[e]!;
            emit({ tick: t, kind: 'hit', target: enemies.id[e]!, x, y, amount, colour: 'green', focused: enemies.lit[e] === 1, armoured: enemies.kind[e] === 2 });
            if (shots.kind[i] === 2) emit({ tick: t, kind: 'splash', x, y, radius: 72, colour: 'red' });
            enemies.hp[e]! -= amount;
            if (enemies.hp[e]! <= 0) { state.kills++; state.light++; emit({ tick: t, kind: 'death', id: enemies.id[e]!, enemy: ENEMIES[enemies.kind[e]!]!.id, x, y, light: 1, elite: enemies.elite[e] === 1 }); drop(enemies, e); }
            drop(shots, i); continue;
          }
        } else if (shots.y[i]! < -40) { drop(shots, i); continue; }
        shots.x[i]! += shots.vx[i]!; shots.y[i]! += shots.vy[i]!;
      }
      if (state.waveTick >= 600) { state.waveTick = 0; state.wave++; state.level++; state.light = 0; emit({ tick: t, kind: 'wave-start', wave: state.wave }); openDraft(); }
    },
    drainEvents(into) { into.push(...events); events = []; },
    hash: () => state.tick,
    result: () => (state.phase === 'won' || state.phase === 'lost' ? { won: state.phase === 'won', wavesCleared: state.wave - 1, ticks: state.tick, level: state.level, kills: state.kills, hp: state.hp, config, fusions: [...state.fusions], cards: [...state.cards], elites: 0, bosses: [], blocked: 0, damageByWeapon: {} } : null),
  };
}
