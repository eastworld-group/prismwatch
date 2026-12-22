import { TICKS_PER_SECOND } from '../../contracts';
import { COMBAT, ELITE, ENEMIES, TUNING } from '../../data';
import type { Battle } from '../core/battle';
import { damage } from './damage';
import { isBoss, type Stats } from './state';

export const BEAM_PERIOD = COMBAT.beamPeriod;
const speedPerTick = ENEMIES.map(enemy => enemy.speed / TICKS_PER_SECOND);
const cyanSlow = 1 - TUNING.fusion.cyan.slow;

export function refreshSlow(run: Battle, i: number) {
  const { tick, enemies: e } = run.state;
  const cryo = tick < e.cryoUntil[i]! ? e.cryoSlow[i]! : 1;
  const cyan = tick < e.cyanUntil[i]! ? cyanSlow : 1;
  const speed = Math.max(0, Math.min(cryo, cyan));
  e.slow[i] = isBoss(run, i) ? (1 + speed) / 2 : tick < e.frozenUntil[i]! ? 0 : speed;
}

export function freeze(run: Battle, source: number, i: number, ticks: number) {
  const { tick, enemies: e } = run.state;
  if (isBoss(run, i) || e.frozenUntil[i]! >= tick + ticks) return;
  e.frozenUntil[i] = tick + ticks;
  run.combat.burns.thawSource[i] = source;
  refreshSlow(run, i);
}

export function chill(run: Battle, source: number, i: number, stats: Stats) {
  const { tick, enemies: e } = run.state;
  if (stats.slow) {
    const speed = 1 - stats.slow;
    if (tick >= e.cryoUntil[i]! || speed <= e.cryoSlow[i]!) {
      e.cryoSlow[i] = speed;
      e.cryoUntil[i] = tick + Math.ceil((stats.slowTicks ?? COMBAT.slowTicks) * run.build.stats['slow-time']);
      refreshSlow(run, i);
    }
  }
  if (stats.freezeEvery && tick % stats.freezeEvery === 0) freeze(run, source, i, stats.freezeTicks ?? COMBAT.freezeTicks);
}

export function setAlight(run: Battle, source: number, i: number, stats: Stats) {
  const { enemies: e, tick } = run.state;
  const b = run.combat.burns;
  if (!stats.burnDps || (b.burningId[i] === e.id[i] && b.burnUntil[i]! > tick && b.burnDps[i]! > stats.burnDps)) return;
  b.burningId[i] = e.id[i]!;
  b.burnSource[i] = source;
  b.burnDps[i] = stats.burnDps;
  b.burnUntil[i] = tick + (stats.burnTicks ?? COMBAT.burnTicks);
}

export function expireSlows(run: Battle) {
  const { tick, enemies: e } = run.state;
  const b = run.combat.burns;
  for (let i = 0; i < e.count; i++) {
    if (tick % BEAM_PERIOD === 0 && b.burningId[i] === e.id[i] && b.burnUntil[i]! >= tick) {
      damage(run, b.burnSource[i]!, i, b.burnDps[i]! * BEAM_PERIOD / TICKS_PER_SECOND, true);
    }
    if (e.slow[i] === 1) continue;
    if (e.cryoUntil[i] === tick || e.frozenUntil[i] === tick || e.cyanUntil[i] === tick) refreshSlow(run, i);
    if (tick && e.frozenUntil[i] === tick) {
      const debt = run.build.hooks.get('thermal-debt');
      if (debt) damage(run, b.thawSource[i]!, i, debt.params.damage! * debt.copies, true);
    }
  }
}

export function advanceEnemies(run: Battle) {
  const e = run.state.enemies;
  for (let i = 0; i < e.count; i++) {
    e.prevX[i] = e.x[i]!;
    e.prevY[i] = e.y[i]!;
    const speed = speedPerTick[e.kind[i]!]! * (e.elite[i] ? ELITE.speed : 1);
    e.y[i]! += speed * e.slow[i]!;
  }
}
