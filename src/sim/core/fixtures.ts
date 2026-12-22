import type { EnemyId, HookId, RunConfig, WeaponId } from '../../contracts';
import { CARDS, ENEMIES, TUNING } from '../../data';
import { createBuild } from '../build';
import type { Draft } from '../run';
import { createBattle, type Battle } from './battle';

export const config: RunConfig = {
  stage: 1, seed: 81, robot: 'rook', loadout: ['seeker-missiles', 'lance-laser', 'cryo-beam', 'siege-rocket'],
  effects: [], endless: false, robotLevel: 1, ascension: 0,
};

export const stub: Draft = {
  // Without the robot's passive, so tests see plain numbers.
  createBuild(c) {
    const build = createBuild(c);
    build.stats['focus-capacity'] = 1 + c.effects.reduce((sum, e) => sum + (e.kind === 'stat' && e.stat === 'focus-capacity' ? e.amount : 0), 0);
    return build;
  },
  gainEnergy({ state, build }, points) {
    state.light += points * TUNING.energyPerPoint * build.stats.energy;
    if (state.light >= state.lightNeeded) {
      state.light -= state.lightNeeded;
      state.picksOwed++;
      state.level++;
      state.lightNeeded += TUNING.energyPerLevel;
    }
  },
  open({ state }) {
    state.phase = 'draft';
    state.draft = { level: state.level, offers: ['power'] };
  },
  command({ state }, c) {
    if (c.kind === 'skip' && --state.picksOwed === 0) {
      state.draft = null;
      state.phase = 'combat';
    }
  },
  hash: (_, h) => h,
};

export function arena(weapon: WeaponId = 'lance-laser', rank = 1) {
  const run = createBattle({ ...config, loadout: [weapon] }, stub);
  run.cursor = run.plan.length;
  run.state.weapons[0]!.rank = rank;
  return run;
}

export function addEnemy(run: Battle, x: number, y: number, hp = 100, kind: EnemyId = 'scout') {
  const e = run.state.enemies;
  const i = e.count++;
  e.id[i] = run.nextId++;
  e.kind[i] = ENEMIES.findIndex(def => def.id === kind);
  e.points[i] = ENEMIES[e.kind[i]!]!.points;
  e.hp[i] = e.maxHp[i] = hp;
  e.x[i] = e.prevX[i] = x;
  e.y[i] = e.prevY[i] = y;
  return i;
}

export function hook(run: Battle, id: HookId, copies = 1) {
  for (const { effect } of CARDS) {
    if (effect.kind === 'behaviour' && effect.hook === id) {
      run.build.hooks.set(id, { copies, params: effect.params });
      return;
    }
  }
  throw new Error(id);
}
