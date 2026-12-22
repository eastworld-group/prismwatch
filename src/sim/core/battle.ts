import { FIELD_W, type Command, type RunConfig, type SimEvent, type SimState, type WeaponId } from '../../contracts';
import { STAGES, TUNING } from '../../data';
import { Grid } from '../combat/grid';
import { Rng } from '../rng';
import type { Draft, Run } from '../run';
import { burningGround, enemyPool, projectilePool, remover, type Enemies, type Fires, type Shots } from './pools';
import { schedule } from './spawning';

export interface Battle extends Run {
  state: SimState & { enemies: Enemies; projectiles: Shots };
  draft: Draft;
  events: SimEvent[];
  commands: Command[];
  plan: ReturnType<typeof schedule>;
  cursor: number;
  nextId: number;
  fingerDown: boolean;
  depleted: boolean;
  shotCount: number;
  repulseReady: number;
  damage: Partial<Record<WeaponId, number>>;
  fires: Fires;
  removeFire(i: number): void;
  removeEnemy(i: number): void;
  removeShot(i: number): void;
  // Scratch space, valid only between spawning and base hits.
  grid: Grid;
  selected: Uint8Array;
  visited: Uint16Array;
  deaths: { count: number; enemy: Uint16Array; source: Uint16Array; secondary: Uint8Array };
}

export function createBattle(config: RunConfig, draft: Draft): Battle {
  const stage = STAGES.find(s => s.id === config.stage);
  if (!stage || !config.loadout.length) throw new Error('Expected a stage and a starting weapon');
  const combatRng = new Rng(config.seed);
  const build = draft.createBuild(config);
  const capacity = TUNING.focus.capacity * build.stats['focus-capacity'];
  const enemies = enemyPool(), projectiles = projectilePool(), fires = burningGround();
  const events: SimEvent[] = [];
  const state: Battle['state'] = {
    config, tick: 0, phase: 'combat', wave: 1, waveTick: 0,
    hp: TUNING.baseHp, maxHp: TUNING.baseHp, level: 1, light: 0,
    lightNeeded: TUNING.energyFirstLevel + TUNING.energyPerLevel,
    picksOwed: 0, rerollsLeft: TUNING.rerolls, bansLeft: TUNING.bans, kills: 0,
    fusions: [], cards: [], draft: null, enemies, projectiles,
    focus: { active: false, auto: false, byAuto: false, x: FIELD_W / 2, y: 0, light: capacity, capacity },
    weapons: [{ weapon: config.loadout[0]!, rank: 1, cooldown: 0, targets: [], ramp: 0 }],
  };
  return {
    state, draft, build, combatRng, draftRng: new Rng(config.seed ^ 0x9e3779b9),
    events, emit(event) { events.push(event); }, commands: [],
    plan: schedule(stage, combatRng), cursor: 0, nextId: 1,
    fingerDown: false, depleted: false, shotCount: 0, repulseReady: 0, damage: {},
    fires, removeFire: remover(fires), removeEnemy: remover(enemies), removeShot: remover(projectiles),
    grid: new Grid(enemies), selected: new Uint8Array(enemies.capacity),
    visited: new Uint16Array(TUNING.fusion.magenta.jumps + 1),
    deaths: {
      count: 0, enemy: new Uint16Array(enemies.capacity),
      source: new Uint16Array(enemies.capacity), secondary: new Uint8Array(enemies.capacity),
    },
  };
}
