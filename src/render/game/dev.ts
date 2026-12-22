// The private test page behind dev-render.html. Not part of the game.
// ?scene=play|volley|beam|elite|crowd|stress|fusion|breach|won|lost|kinds  &speed=1|2|4  &hide=1
import type { EnemyPool, ProjectilePool, RunConfig, Sim, SimEvent, SimState, Speed, WeaponId } from '../../contracts';
import { ELITE, ENEMIES } from '../../data/enemies';
import { TUNING } from '../../data/tuning';
import { createFakeSim } from '../../dev/fakeSim';
import { FixedClock } from '../clock';
import { createGameView } from './index';

const query = new URLSearchParams(location.search), scene = query.get('scene') ?? 'play';
const loadout: WeaponId[] = scene === 'beam' ? ['lance-laser', 'cryo-beam'] : scene === 'stress' || scene === 'crowd' || scene === 'play' ? ['seeker-missiles', 'lance-laser', 'cryo-beam'] : ['seeker-missiles'];
const config: RunConfig = { seed: Number(query.get('seed') ?? 7), stage: 1, robot: 'rook', loadout, effects: [], endless: false, robotLevel: 1, ascension: 0 };
const sim: Sim = createFakeSim(config), state = sim.state as SimState;
const clock = new FixedClock();
clock.speed = Number(query.get('speed') ?? 1) as Speed;
const E = state.enemies, P = state.projectiles;
let nextId = 500_000, paused = false;
const rnd = Math.random;

const put = (pool: EnemyPool | ProjectilePool, kind: number, x: number, y: number) => {
  const i = pool.count++;
  pool.id[i] = nextId++; pool.kind[i] = kind; pool.x[i] = pool.prevX[i] = x; pool.y[i] = pool.prevY[i] = y;
  return i;
};
const enemy = (kind: number, x: number, y: number, hp: number, elite = false, share = 1) => {
  const i = put(E, kind, x, y);
  E.hp[i] = hp * share; E.maxHp[i] = hp; E.slow[i] = 1; E.shield[i] = 0; E.lit[i] = 0; E.elite[i] = elite ? 1 : 0;
  return i;
};
const drop = (pool: EnemyPool | ProjectilePool, i: number) => {
  const last = --pool.count;
  for (const v of Object.values(pool)) if (ArrayBuffer.isView(v)) (v as Float64Array)[i] = (v as Float64Array)[last]!;
};

/** A full field that stays full: 400 enemies and 600 projectiles, with hits, deaths and splashes at a high rate. */
function flood(events: SimEvent[], enemies: number, shots: number): void {
  const tick = state.tick;
  while (E.count < enemies) enemy(rnd() < 0.12 ? 2 : rnd() < 0.5 ? 1 : 0, 20 + rnd() * 500, rnd() * 780, 30, rnd() < 0.02, 0.2 + rnd() * 0.8);
  while (P.count < shots) {
    const rack = TUNING.racks[P.count % 3]!, kind = rnd() < 0.1 ? 2 : rnd() < 0.4 ? 1 : 0, i = put(P, kind, rack.x, rack.y - rnd() * 60);
    P.vx[i] = (rnd() - 0.5) * 6; P.vy[i] = -4 - rnd() * 3; P.target[i] = E.id[Math.floor(rnd() * E.count)]!;
  }
  const at = new Map<number, number>();
  for (let i = 0; i < E.count; i++) { at.set(E.id[i]!, i); E.lit[i] = state.focus.active && Math.abs(E.x[i]! - state.focus.x) < 70 ? 1 : 0; E.slow[i] = i % 7 === 0 ? 0.5 : 1; }
  for (let i = P.count - 1; i >= 0; i--) {
    const e = at.get(P.target[i]!);
    P.prevX[i] = P.x[i]!; P.prevY[i] = P.y[i]!;
    if (e === undefined || E.id[e] !== P.target[i]) { P.target[i] = E.id[Math.floor(rnd() * E.count)]!; }
    else {
      const dx = E.x[e]! - P.x[i]!, dy = E.y[e]! - P.y[i]!, d = Math.max(1, Math.hypot(dx, dy));
      P.vx[i]! += ((dx / d) * 6 - P.vx[i]!) * 0.05; P.vy[i]! += ((dy / d) * 6 - P.vy[i]!) * 0.05;
      if (d < 22) {
        const amount = 4 + Math.floor(rnd() * 30), x = E.x[e]!, y = E.y[e]!;
        events.push({ tick, kind: 'hit', target: E.id[e]!, x, y, amount, colour: P.kind[i] === 2 ? 'red' : 'green', focused: E.lit[e] === 1, armoured: E.kind[e] === 2 });
        if (P.kind[i] === 2) events.push({ tick, kind: 'splash', x, y, radius: 72, colour: 'red' });
        E.hp[e]! -= amount * 0.6;
        if (E.hp[e]! <= 0) { events.push({ tick, kind: 'death', id: E.id[e]!, enemy: ENEMIES[E.kind[e]!]!.id, x, y, light: 1 , elite: false}); drop(E, e); at.clear(); for (let k = 0; k < E.count; k++) at.set(E.id[k]!, k); }
        drop(P, i);
        continue;
      }
    }
    P.x[i]! += P.vx[i]!; P.y[i]! += P.vy[i]!;
  }
}

function kinds(): void {
  E.count = 0;
  for (const [row, kind] of [[0, 0], [1, 1], [2, 2]] as const) {
    const y = 120 + row * 150;
    enemy(kind, 50, y, 100); enemy(kind, 125, y, 100, false, 0.5); enemy(kind, 200, y, 100, false, 0.2);
    E.slow[enemy(kind, 275, y, 100)] = 0.55; E.slow[enemy(kind, 340, y, 100)] = 0;
    E.lit[enemy(kind, 405, y, 100)] = 1; enemy(kind, 485, y, 100, true, 0.6);
  }
  for (let i = 0; i < E.count; i++) E.kind[i] = [0, 1, 2][Math.floor(i / 7)]!;
}

const start = () => {
  if (scene === 'volley') for (let i = 0; i < 9; i++) enemy(i % 4 === 3 ? 2 : i % 3 === 1 ? 1 : 0, 60 + i * 52, 120 + (i % 3) * 70, 40);
  if (scene === 'beam') { enemy(2, 170, 230, 1e6, true, 0.7); enemy(2, 400, 330, 1e6); for (let i = 0; i < 12; i++) enemy(i % 2, 40 + i * 42, 90 + (i % 4) * 45, 1e6); }
  if (scene === 'elite') { enemy(2, 270, 380, 100, true, 0.3); for (let i = 0; i < 8; i++) enemy(i % 2, 60 + i * 60, 200 + (i % 3) * 60, 1e6); }
  if (scene === 'breach') for (let i = 0; i < 5; i++) enemy([0, 2, 1, 0, 1][i]!, 60 + i * 100, 838 - i * 3, 1e6);
  if (scene === 'kinds') { kinds(); paused = false; }
  if (scene === 'won' || scene === 'lost') { state.phase = scene; if (scene === 'lost') state.hp = 0; }
};
start();

const events: SimEvent[] = [];
const cost: number[] = [];
const view = createGameView(document.querySelector<HTMLElement>('#stage')!);
const extra = (kind: string) => {
  const tick = state.tick;
  if (kind === 'elite') {
    const e = Array.from(E.elite.subarray(0, E.count)).indexOf(1);
    if (e < 0) return;
    events.push({ tick, kind: 'hit', target: E.id[e]!, x: E.x[e]!, y: E.y[e]!, amount: 84, colour: 'red', focused: true, armoured: false });
    events.push({ tick, kind: 'death', id: E.id[e]!, enemy: 'hulk', x: E.x[e]!, y: E.y[e]!, light: 12 , elite: false});
    drop(E, e);
  } else if (kind === 'fusion') events.push({ tick, kind: 'fusion', colour: 'magenta' });
  else if (kind === 'wave') events.push({ tick, kind: 'wave-start', wave: 5 });
  else if (kind === 'splash') events.push({ tick, kind: 'splash', x: 270, y: 300, radius: 72, colour: 'red' });
};
view.onAim = (kind, x, y) => {
  aims.push([kind, x, y]);
  sim.send(kind === 'end' ? { kind: 'focus-end', tick: state.tick, seq: 0 } : { kind: kind === 'start' ? 'focus-start' : 'focus-aim', x, y, tick: state.tick, seq: 0 });
};
const aims: [string, number, number][] = [];
const still = scene === 'kinds' || scene === 'won' || scene === 'lost';
view.onFrame = (seconds) => {
  events.length = events.length && queued ? events.length : 0;
  queued = false;
  if (!paused && !still) clock.advance(seconds, () => {
    if (scene === 'stress') { state.tick++; for (let i = 0; i < E.count; i++) { E.prevX[i] = E.x[i]!; E.prevY[i] = E.y[i]!; E.y[i]! += 0.25; if (E.y[i]! > 820) E.y[i] = E.prevY[i] = -20; } flood(events, 400, 600); for (const w of state.weapons) { w.targets = [E.id[3]!, E.id[9]!]; w.ramp = (state.tick % 180) / 180; } }
    else {
      sim.step(); sim.drainEvents(events);
      // Nobody picks cards here.
      if (state.phase === 'draft') sim.send({ kind: 'skip', tick: state.tick, seq: 0 });
      if (scene === 'crowd') flood(events, 170, 70);
      if (scene === 'beam') { for (const w of state.weapons) w.targets = w.weapon === 'lance-laser' ? [500_000] : [500_001]; E.slow[1] = 0.55; }
    }
    return true;
  });
  if (still) state.tick++;
  return { state, alpha: clock.alpha, events, speed: clock.speed, paused };
};
let queued = false;

const read = document.querySelector<HTMLElement>('#read')!;
if (!query.has('hide')) setInterval(() => { read.textContent = `${view.fps.toFixed(0)} fps, ${E.count} enemies, ${P.count} projectiles`; }, 500);
view.ready.then(() => { document.documentElement.dataset['ready'] = 'true'; }, (e: unknown) => { read.textContent = String(e); });
Object.assign(window, { dev: { view, state, sim, clock, aims, cost, ELITE, fire: (k: string) => { extra(k); queued = true; }, pause: (on: boolean) => { paused = on; }, phase: (p: SimState['phase']) => { state.phase = p; } } });
