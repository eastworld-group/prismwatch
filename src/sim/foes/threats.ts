import { dropBoost } from '../combat/boosts';
import { FIELD_W, type ThreatKind, type ThreatState, type HurtBy } from '../../contracts';
import { ECONOMY, THREATS, TUNING } from '../../data';
import type { Battle } from '../core/battle';
import { blastAll, worth } from '../combat/power';
import { mend } from '../combat/skills';

export type ThreatPlan = { tick: number; kind: ThreatKind }[];
export const threatRadius = (t: ThreatState) => THREATS.radius[t.kind];

/** Once at the start of each wave. */
export function planThreats(run: Battle) {
  const { wave, config } = run.state, rng = run.threatRng, index = (wave - 1) % TUNING.waves;
  // A minefield has bombs in every wave.
  const n = Math.max(THREATS.bombs[index]!, run.state.road?.id === 'minefield' ? 1 : 0) * run.rules.bombs;
  const plan: ThreatPlan = [];
  for (let j = 0; j < n; j++) plan.push({ tick: 100 + Math.floor((j + rng.float() * 0.8) * 640 / n), kind: 'bomb' });
  if ((THREATS.couriers as readonly number[]).includes(index + 1)) plan.push({ tick: 200 + rng.int(500), kind: 'courier' });
  for (let j = 0; j < run.rules.couriers; j++) plan.push({ tick: 120 + rng.int(640), kind: 'courier' });
  const beacons: readonly number[] = config.stage === 1 && !config.endless ? THREATS.beacons.first : THREATS.beacons.later;
  if (beacons.includes(index + 1)) plan.push({ tick: 60, kind: 'beacon' });
  run.threatPlan = plan;
}

export function addThreat(run: Battle, kind: ThreatKind, x?: number) {
  const { threatRng: rng, state: s } = run, id = run.nextId++;
  const right = rng.int(2) === 1, r = THREATS.radius[kind];
  const t: ThreatState = kind === 'bomb'
    ? { id, kind, x: x ?? 70 + rng.int(FIELD_W - 139), y: -r, prevX: 0, prevY: 0, vx: 0, vy: THREATS.bombFall, age: 0 }
    : kind === 'courier'
      ? { id, kind, x: right ? -r : FIELD_W + r, y: 150 + rng.int(160), prevX: 0, prevY: 0, vx: (right ? 1 : -1) * THREATS.courierSpeed, vy: 0, age: 0 }
      : { id, kind, x: x ?? 110 + rng.int(FIELD_W - 219), y: 170 + rng.int(60), prevX: 0, prevY: 0, vx: 0, vy: 0, age: 0 };
  t.prevX = t.x;
  t.prevY = t.y;
  s.threats.push(t);
  run.emit({ tick: s.tick, kind: 'threat', id, threat: kind, x: t.x, y: t.y });
  return t;
}

export function spawnThreats(run: Battle) {
  const s = run.state;
  for (let j = run.threatPlan.length - 1; j >= 0; j--) if (run.threatPlan[j]!.tick <= s.waveTick) addThreat(run, run.threatPlan.splice(j, 1)[0]!.kind);
  if (s.boss && !s.boss.mini && s.waveTick % Math.round(THREATS.bossEvery / run.rules.bombs) === 420 % Math.round(THREATS.bossEvery / run.rules.bombs)) addThreat(run, 'bomb');
}

/** The player shot it down. */
export function popThreat(run: Battle, index: number) {
  const s = run.state, { hooks } = run.build, [t] = s.threats.splice(index, 1);
  if (!t) return;
  const radius = t.kind === 'bomb' ? THREATS.bombRadius * (hooks.get('bomb-wide')?.params.wide ?? 1) : 0;
  run.emit({ tick: s.tick, kind: 'threat-pop', id: t.id, threat: t.kind, x: t.x, y: t.y, radius });
  if (t.kind === 'bomb') {
    run.bombs.popped++;
    const heal = hooks.get('bomb-heal');
    if (heal) mend(run, heal.params.heal!);
    blastAll(run, t.x, t.y, radius, worth(run, THREATS.bombSeconds));
  } else if (t.kind === 'courier') {
    s.coins += Math.round(THREATS.courierCoins * (1 + ECONOMY.perStage * (s.config.stage - 1)));
    dropBoost(run, t.x, t.y);
    run.draft.gainEnergy(run, s.lightNeeded * THREATS.courierPick / (TUNING.energyPerPoint * run.build.stats.energy));
  }
}

export function flyThreats(run: Battle, hitBase: (run: Battle, amount: number, x: number, by: HurtBy) => void) {
  const s = run.state;
  for (let j = s.threats.length - 1; j >= 0; j--) {
    const t = s.threats[j]!;
    t.prevX = t.x;
    t.prevY = t.y;
    t.x += t.vx;
    t.y += t.vy;
    t.age++;
    const landed = t.kind === 'bomb' && t.y >= TUNING.baseLine;
    if (!landed && !(t.kind === 'courier' && (t.x < -40 || t.x > FIELD_W + 40)) && !(t.kind === 'beacon' && t.age >= THREATS.beaconTicks)) continue;
    s.threats.splice(j, 1);
    run.emit({ tick: s.tick, kind: 'threat-gone', id: t.id, threat: t.kind, x: t.x, y: t.y });
    if (landed) {
      run.bombs.landed++;
      hitBase(run, s.maxHp * THREATS.bombHit, t.x, 'bomb');
    }
  }
}
