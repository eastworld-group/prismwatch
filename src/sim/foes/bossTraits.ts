import { FIELD_W, TICKS_PER_SECOND, type BossDef, type BossState, type BossTraitKind, type EnemyId, type HurtBy, type WeaponId } from '../../contracts';
import { BOSS, ENEMIES, FOES } from '../../data';
import type { Battle } from '../core/battle';
import { kinds, spawnEnemy } from '../core/spawning';
import { triangle } from './enemies';

export type HitBase = (run: Battle, amount: number, x: number, by: HurtBy) => void;

// Part of bossClock, so the replay hash includes timers and hits between lessons.
export interface TraitClock {
  elapsed: number;
  brokenAt?: number;
  broods: number;
  lastBlink: number;
  offset: number;
  descentStart: number;
  shellSince: number;
  lesson?: Partial<Record<WeaponId, number>>;
  charge?: { start: number; damage: number };
}

export function escorts(run: Battle, i: number, enemy: EnemyId, count: number) {
  const kind = kinds.get(enemy)!, points = ENEMIES[kind]!.points;
  const hp = run.state.enemies.maxHp[i]! * points / BOSS.escortPoints;
  for (let j = 0; j < count; j++) {
    const x = FOES.margin + run.combatRng.int(FIELD_W - 2 * FOES.margin + 1);
    if (spawnEnemy(run, kind, hp, x, points) < 0) break;
  }
}

export function traitScale(state: BossState['trait'], def: BossDef, weapon?: WeaponId) {
  let scale = 1;
  for (const trait of def.traits!) {
    if (trait.kind === 'shell' && state.shut) scale *= 1 - trait.block;
    if (trait.kind === 'adapt' && state.learned === weapon) scale *= 1 - trait.block;
  }
  return scale;
}

// Hits still count when the trait clock is paused. Power Shots use the main
// slot for stats, but do not teach the boss to resist that weapon.
export function recordBossHit(run: Battle, weapon: WeaponId, amount: number, absorbed: number) {
  const clock = run.bossClock.traits!;
  if (clock.lesson && !run.piercing) clock.lesson[weapon] = (clock.lesson[weapon] ?? 0) + amount;
  if (clock.charge && clock.elapsed > clock.charge.start) clock.charge.damage += amount - absorbed;
}

export function signal(run: Battle, i: number, trait: BossTraitKind, on = true) {
  const { enemies: e, tick } = run.state;
  run.emit({ tick, kind: 'boss-trait', trait, on, x: e.x[i]!, y: e.y[i]! });
}

function learn(run: Battle, i: number, clock: TraitClock) {
  let most = 0, learned: WeaponId | null = null;
  for (const { weapon } of run.state.weapons) {
    const amount = clock.lesson![weapon] ?? 0;
    if (amount > most) {
      learned = weapon;
      most = amount;
    }
  }
  clock.lesson = {};
  if (learned) {
    run.state.boss!.trait.learned = learned;
    signal(run, i, 'adapt');
  }
}

function hasMachine(e: Battle['state']['enemies'], boss: number) {
  for (let j = 0; j < e.count; j++) {
    if (j === boss || e.hp[j]! <= 0) continue;
    const id = ENEMIES[e.kind[j]!]!.id;
    if (id !== 'warhead' && id !== 'dart') return true;
  }
  return false;
}

/** The share of the last boss that earlier tries broke for good. It never mends. */
export const scarOf = ({ state: { config } }: Battle) => config.endless ? 0 : config.bossScar ?? 0;

/** Broods that an old scar has already set free do not come again. */
function broodsGone(run: Battle, def: BossDef) {
  const brood = def.traits?.find(t => t.kind === 'brood');
  return brood ? Math.floor(scarOf(run) / brood.step + 1e-9) : 0;
}

export function tickTraits(run: Battle, i: number, def: BossDef, overtime: boolean, stopped: boolean, hitBase: HitBase) {
  const { enemies: e, tick } = run.state, boss = run.state.boss!, state = boss.trait;
  const clock: TraitClock = run.bossClock.traits ??= {
    elapsed: 0, broods: broodsGone(run, def), lastBlink: 0, offset: 0, descentStart: 0, shellSince: 0,
  };
  // Preserve thresholds crossed before any repair on this tick.
  const t = clock.elapsed, max = e.maxHp[i]!, lost = max - e.hp[i]!;
  if (overtime && state.shut) {
    state.shut = 0;
    signal(run, i, 'shell', false);
  }
  if (overtime && e.shield[i] && def.traits!.some(trait => trait.kind === 'plates')) e.shield[i] = 0;
  if (boss.stunned) return;

  for (const trait of def.traits!) {
    switch (trait.kind) {
      case 'plates':
        if (overtime) break;
        if (e.shield[i]) {
          clock.brokenAt = undefined;
          break;
        }
        if (t > 0) {
          clock.brokenAt ??= t;
          if (t - clock.brokenAt < trait.every) break;
        }
        e.shield[i] = max * trait.share;
        clock.brokenAt = undefined;
        signal(run, i, trait.kind);
        break;
      case 'brood':
        while (lost >= max * trait.step * (clock.broods + 1)) {
          clock.broods++;
          escorts(run, i, trait.enemy, trait.count);
          signal(run, i, trait.kind);
        }
        break;
      case 'blink': {
        if (boss.attack || t - clock.lastBlink < trait.every) break;
        // Start at the outside of the new drift, then sway inward from there.
        const side = e.prevX[i]! < FIELD_W / 2 ? 1 : -1;
        clock.offset = side * (trait.reach - def.sway);
        run.bossClock.sway = BOSS.swayTicks * (side > 0 ? 1 : 3) / 4;
        e.prevX[i] = e.x[i] = FIELD_W / 2 + side * trait.reach;
        state.blinked = tick;
        clock.lastBlink = t;
        signal(run, i, trait.kind);
        break;
      }
      case 'descend': {
        // A stop on the very last tick still prevents the landing.
        if (stopped) clock.descentStart = t;
        const down = (t - clock.descentStart) % (trait.ticks + trait.rise);
        state.sunk = down <= trait.ticks ? down / trait.ticks : 1 - (down - trait.ticks) / trait.rise;
        e.y[i] = def.y + state.sunk * trait.depth;
        if (down === trait.ticks) {
          signal(run, i, trait.kind);
          hitBase(run, trait.damage * run.rules.bossDamage, e.x[i]!, 'boss');
        }
        break;
      }
      case 'shell':
        if (overtime || boss.attack || t - clock.shellSince < (state.shut ? trait.shut : trait.open)) break;
        state.shut = 1 - state.shut;
        clock.shellSince = t;
        signal(run, i, trait.kind, !!state.shut);
        break;
      case 'helpers':
        if (t && t % trait.every === 0) {
          escorts(run, i, trait.enemy, trait.count);
          signal(run, i, trait.kind);
        }
        if (!overtime && e.hp[i]! > 0 && hasMachine(e, i)) {
          e.hp[i] = Math.min(max * (1 - scarOf(run)), e.hp[i]! + max * trait.heal / TICKS_PER_SECOND);
        }
        break;
      case 'orbit':
        e.x[i] = FIELD_W / 2 + def.sway * triangle(t, trait.ticks);
        e.y[i] = def.y + trait.depth * (1 - triangle(t + trait.ticks / 4, trait.ticks)) / 2;
        break;
      case 'adapt':
        if (!t) clock.lesson = {};
        else if (t % trait.every === 0) learn(run, i, clock);
        break;
      case 'countdown': {
        // The last moves are the whole danger then.
        if (boss.finale) {
          state.count = state.stopped = 0;
          break;
        }
        const charge = clock.charge ??= { start: t, damage: 0 };
        const age = t - charge.start;
        if (age < 0) break;
        if (!age) signal(run, i, trait.kind);
        state.count = age / trait.ticks;
        state.stopped = Math.min(1, charge.damage / (max * trait.share));
        if (state.stopped < 1 && age < trait.ticks) break;
        const hit = state.stopped < 1;
        signal(run, i, trait.kind, hit);
        if (hit && trait.damage) hitBase(run, trait.damage * run.rules.bossDamage, e.x[i]!, 'boss');
        state.count = state.stopped = charge.damage = 0;
        charge.start = t + trait.ticks / 3;
        break;
      }
    }
  }
  clock.elapsed++;
}
