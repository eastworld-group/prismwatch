import type { EnemyId, HookId, RunConfig, WeaponId } from '../../contracts';
import { BOSSES, bossFor, CARDS, ENEMIES, movesOf, STAGES, TUNING } from '../../data';
import { createBuild } from '../build';
import { draft } from '../draft';
import type { Draft } from '../run';
import { createBattle, type Battle } from './battle';

export const config: RunConfig = {
  stage: 1, seed: 81, robot: 'rook', loadout: ['seeker-missiles', 'lance-laser', 'cryo-beam', 'siege-rocket'],
  effects: [], turrets: [], endless: false, gunTier: 0, ascension: 0,
};

const finals = STAGES.map(({ id, waves }) => ({ stage: id, endless: false, wave: TUNING.waves as number, def: bossFor(id, waves.at(-1)!.boss!) }));
/** The last boss of every stage, and in Endless the ones that the campaign only shows small. */
export const FIGHTS = [...finals, ...BOSSES.flatMap((def, i) => finals.some(f => f.def.id === def.id) ? []
  : [{ stage: STAGES.length, endless: true, wave: TUNING.waves * (i + 1), def }])].map(fight => ({ ...fight, name: `${fight.def.name} on ${fight.stage}` }));
/** Every attack once, with the first fight that has it. `index` is its place in `movesOf`. */
export const ATTACKS = FIGHTS.flatMap(fight => movesOf(fight.def).map((attack, index) => ({ ...fight, index, attack, id: attack.id })))
  .filter((a, i, all) => all.findIndex(b => b.id === a.id) === i);
/** The share of its health at which a boss may do this one. */
export const shareFor = ({ def, index }: { def: (typeof BOSSES)[number]; index: number }) =>
  index < def.attacks.length ? 1 : index < def.attacks.length + def.second.attacks.length ? 0.4 : 0.24;

/** Without the one card every wave gives, so tests of the battle run straight on. Earned cards still open a choice. */
export const stub: Draft = {
  ...draft,
  open(run, visitor) {
    if (run.state.picksOwed === 1 && run.state.level === 1 && !run.state.cores && !visitor) run.state.picksOwed = 0;
    draft.open(run, visitor);
  },
  createBuild(c) {
    return createBuild({ ...c, robot: 'rusty' });
  },
};

export function arena(weapon: WeaponId = 'lance-laser', rank = 1) {
  const run = createBattle({ ...config, loadout: [weapon] }, stub);
  run.empty = run.quiet = true;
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
      run.build.hooks.set(id, { copies, params: effect.params, each: Array.from({ length: copies }, () => effect.params) });
      return;
    }
  }
  throw new Error(id);
}
