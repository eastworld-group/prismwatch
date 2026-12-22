import type { Command } from './commands';
import type { SimEvent } from './events';
import type { CardEffect } from './content';
import type { BossId, CardId, EntityId, FusionColour, RobotId, SkillId, StageId, Tick, WeaponId } from './ids';

export interface RunConfig {
  readonly seed: number;
  readonly stage: StageId;
  /** Waves never end. A boss comes every 15th. */
  readonly endless: boolean;
  readonly robot: RobotId;
  /** 1 to 10. Sets the skill upgrades and the robot's look. */
  readonly robotLevel: number;
  /** The first one is in hand when the run starts. */
  readonly loadout: readonly WeaponId[];
  /** Everything permanent: levels, traits, base, modules. The sim does not know where they came from. */
  readonly effects: readonly CardEffect[];
  /** 0 to 10. */
  readonly ascension: number;
}

/** `bolt` is an enemy shot that falls to the base. `drone` circles and hunts. `charge` pulls enemies in where it bursts. */
export const PROJECTILE_KINDS = ['missile', 'mini-missile', 'rocket', 'charge', 'drone', 'bolt'] as const;
export type ProjectileKind = (typeof PROJECTILE_KINDS)[number];

/** Pooled entities as parallel arrays. Slots 0..count-1 are alive. A dead slot is filled by the last one. */
export interface Pool {
  count: number;
  readonly capacity: number;
  readonly id: Uint32Array;
  /** Index into the content list for this pool. */
  readonly kind: Uint16Array;
  readonly x: Float64Array;
  readonly y: Float64Array;
  /** Position one tick ago. Interpolate only when the id is unchanged. */
  readonly prevX: Float64Array;
  readonly prevY: Float64Array;
}

export interface EnemyPool extends Pool {
  readonly hp: Float64Array;
  readonly maxHp: Float64Array;
  readonly shield: Float64Array;
  /** Speed multiplier now, 1 is normal. */
  readonly slow: Float64Array;
  /** 1 while lit by Focus. */
  readonly lit: Uint8Array;
  readonly elite: Uint8Array;
}

/** `kind` is an index into PROJECTILE_KINDS. */
export interface ProjectilePool extends Pool {
  readonly vx: Float64Array;
  readonly vy: Float64Array;
  /** Enemy id it hunts, 0 for none. */
  readonly target: Uint32Array;
  readonly damage: Float64Array;
}

/** Patches on the field, for drawing. */
export const GROUND_KINDS = ['fire', 'frost', 'pull', 'mine'] as const;
export interface GroundPool {
  count: number;
  readonly capacity: number;
  /** Index into GROUND_KINDS. */
  readonly kind: Uint16Array;
  readonly x: Float64Array;
  readonly y: Float64Array;
  readonly radius: Float64Array;
  /** Ticks left. */
  readonly remaining: Uint16Array;
}

export interface SkillState {
  readonly id: SkillId;
  /** Ticks until it can be used. 0 is ready. */
  cooldown: number;
  cooldownMax: number;
  /** Ticks left of an effect that lasts, 0 for none. */
  active: number;
}

/** From Shield Pylon and Bulwark. It takes hits before the base does. */
export interface BarrierState { hp: number; maxHp: number }

export interface BossState {
  readonly boss: BossId;
  /** Its entity in the enemy pool. */
  readonly id: EntityId;
  second: boolean;
  /** Ticks left in which it takes extra damage, after a stopped attack. */
  stunned: number;
  attack: {
    readonly id: string;
    /** Ticks since the warning began, up to `warnTicks`. */
    tick: number;
    readonly warnTicks: number;
    /** Absolute field positions now. `lit` counts up to `need`. */
    readonly marks: { x: number; y: number; readonly radius: number; readonly need: number; lit: number }[];
  } | null;
}

export interface WeaponState {
  readonly weapon: WeaponId;
  rank: number;
  /** Ticks until the next shot. Beams do not use it. */
  cooldown: number;
  /** Enemies this weapon is hitting now. Beam weapons draw one line to each. */
  targets: EntityId[];
  /** Lance Laser: how far the damage has ramped up, 0 to 1. */
  ramp: number;
}

export interface FocusState {
  active: boolean;
  /** The Auto-Lock toggle. Manual always wins while a finger is down. */
  auto: boolean;
  /** True while the beam that is on now was started by Auto-Lock. */
  byAuto: boolean;
  x: number;
  y: number;
  /** Ticks of charge left in the meter. It drains while active and refills while not. */
  light: number;
  capacity: number;
}

export interface DraftState {
  readonly level: number;
  offers: readonly CardId[];
}

export type Phase = 'combat' | 'draft' | 'won' | 'lost';

export interface SimState {
  readonly config: RunConfig;
  tick: Tick;
  phase: Phase;
  wave: number;
  hp: number;
  maxHp: number;
  light: number;
  lightNeeded: number;
  level: number;
  /** Levels gained this wave. They become drafts when the wave ends. */
  picksOwed: number;
  rerollsLeft: number;
  bansLeft: number;
  /** Colour mixes in effect. */
  fusions: FusionColour[];
  kills: number;
  /** Ticks into the current wave. */
  waveTick: number;
  focus: FocusState;
  weapons: WeaponState[];
  cards: CardId[];
  /** Set only while phase is 'draft'. */
  draft: DraftState | null;
  skill: SkillState;
  /** Null until something raises one. */
  barrier: BarrierState | null;
  boss: BossState | null;
  /** Elites drop a core. The next card choice then holds only rare cards or better. */
  cores: number;
  readonly enemies: EnemyPool;
  readonly projectiles: ProjectilePool;
  readonly ground: GroundPool;
}

export interface RunResult {
  readonly won: boolean;
  readonly wavesCleared: number;
  readonly ticks: Tick;
  readonly level: number;
  readonly kills: number;
  readonly config: RunConfig;
  readonly fusions: readonly FusionColour[];
  readonly cards: readonly CardId[];
  readonly elites: number;
  readonly bosses: readonly BossId[];
  /** Boss attacks stopped by aiming. */
  readonly blocked: number;
  readonly hp: number;
  readonly damageByWeapon: Readonly<Partial<Record<WeaponId, number>>>;
}

export interface Sim {
  /** Borrowed: read it between steps, never write to it or keep it. */
  readonly state: Readonly<SimState>;
  /** Queue a command. One stamped with a past tick is an error. */
  send(command: Command): void;
  /**
   * Advance exactly one tick. In 'draft' only draft commands apply and the tick does not move,
   * so a draft that opens at a wave's end in the middle of an x4 batch freezes the run at once.
   * Opening a draft ends manual Focus and keeps the meter. Lighting it again needs a new 'focus-start',
   * so a thumb lifted during the draft can never leave Target Lock on.
   */
  step(): void;
  /** Events since the last drain, oldest first. Drain after every step so x4 loses none. */
  drainEvents(into: SimEvent[]): void;
  /** Hash of the whole state, including the random generator. Replays must match on every engine. */
  hash(): number;
  result(): RunResult | null;
}

export type CreateSim = (config: RunConfig) => Sim;
