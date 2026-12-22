import type { BossId, CardId, Colour, EnemyId, FusionColour, NodeId, RobotId, RelicId, SkillId, StageId, WeaponId } from './ids';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export type Shape = 'triangle' | 'square' | 'circle';
export const COLOUR_SHAPE: Readonly<Record<Colour, Shape>> = { red: 'triangle', green: 'square', blue: 'circle' };

export interface WeaponDef {
  readonly id: WeaponId;
  readonly name: string;
  readonly colour: Colour;
  readonly job: string;
  readonly role: 'damage' | 'control' | 'defence';
  readonly range: number;
  /** Four entries, one per rank. Ranks 2 and 4 name a new behaviour. */
  readonly ranks: readonly { readonly stats: Readonly<Record<string, number>>; readonly text: string; readonly behaviour?: string }[];
}

export interface EnemyDef {
  readonly id: EnemyId;
  readonly name: string;
  /** Cost in wave budget points. HP follows from it. */
  readonly points: number;
  readonly speed: number;
  readonly radius: number;
  readonly armour: number;
  readonly shieldShare: number;
  readonly contactDamage: number;
  readonly question: string;
}

/** Multipliers start at 1 and add up: two +15% cards make 1.3. */
export const STATS = ['damage', 'damage-red', 'damage-green', 'damage-blue', 'fire-rate', 'focus-bonus', 'focus-capacity', 'energy', 'splash-radius', 'slow-time', 'skill-rate', 'boss-damage'] as const;
export type StatId = (typeof STATS)[number];

/** Whole amounts that start at 0 and add up. `repair` is health per wave, `offers` is extra cards per choice. */
export const FLATS = ['base-hp', 'repair', 'start-energy', 'rerolls', 'bans', 'offers'] as const;
export type FlatId = (typeof FLATS)[number];

/** Behaviour cards. Each name is a rule in src/sim/combat, and its numbers come from the card. */
export const HOOKS = ['extra-missiles', 'cluster-warheads', 'laser-split', 'tenth-shot', 'repulse', 'shatter', 'lock-blast', 'execute', 'last-stand', 'free-missile', 'armour-break', 'repair',
  // Phase 3
  'lock-echo', 'reserve-rack', 'conductive', 'emergency-weld', 'spare-heart', 'counterweight', 'pressure-valve', 'salvage', 'blackout', 'undertow', 'ice-shards', 'thermal-debt', 'deep-crater', 'hot-swap', 'hunter', 'opening-salvo'] as const;
export type HookId = (typeof HOOKS)[number];

export type CardEffect =
  | { readonly kind: 'build'; readonly weapon: WeaponId }
  | { readonly kind: 'rank'; readonly weapon: WeaponId }
  | { readonly kind: 'fusion'; readonly colour: FusionColour }
  | { readonly kind: 'stat'; readonly stat: StatId; readonly amount: number }
  | { readonly kind: 'behaviour'; readonly hook: HookId; readonly params: Readonly<Record<string, number>> }
  | { readonly kind: 'flat'; readonly flat: FlatId; readonly amount: number }
  /**
   * Changes the numbers of one weapon at every rank: first `add`, then `mul`. A stat the weapon lacks counts as 0,
   * so `add: { pierce: 2 }` gives a missile a behaviour it never had. The names are listed in docs/tasks/p3-common.md.
   */
  | { readonly kind: 'weapon'; readonly weapon: WeaponId; readonly add?: Readonly<Record<string, number>>; readonly mul?: Readonly<Record<string, number>> }
  /** Several at once. Used by modules, traits and pair cards. */
  | { readonly kind: 'all'; readonly effects: readonly CardEffect[] };

/** Permanent choice for one weapon at levels 5, 10, 15 and 20. Swapping between A and B is free. */
export interface TraitDef {
  readonly level: 5 | 10 | 15 | 20;
  readonly options: readonly [TraitOption, TraitOption];
}
export interface TraitOption { readonly name: string; readonly text: string; readonly effect: CardEffect }

export interface NodeDef {
  readonly id: NodeId;
  readonly branch: 'armour' | 'repair' | 'energy' | 'power' | 'command';
  /** 1 to 8. A node needs the one before it in its branch. */
  readonly step: number;
  readonly name: string;
  readonly text: string;
  readonly cost: number;
  readonly effect: CardEffect;
}

export interface CardDef {
  readonly id: CardId;
  readonly name: string;
  readonly text: string;
  readonly rarity: Rarity;
  readonly weight: number;
  readonly maxCopies: number;
  readonly effect: CardEffect;
  /** All must hold before the card can be offered, so no offer is dead. */
  readonly needs?: { readonly weapons?: readonly WeaponId[]; readonly colours?: readonly Colour[]; readonly cards?: readonly CardId[]; readonly minLevel?: number };
}

export interface RobotDef {
  readonly id: RobotId;
  readonly name: string;
  readonly personality: string;
  readonly passive: { readonly text: string; readonly effect: CardEffect };
  readonly skill: {
    readonly id: SkillId; readonly name: string; readonly text: string; readonly cooldownTicks: number;
    readonly params: Readonly<Record<string, number>>;
    /** Free at robot levels 4, 7 and 10. Later params replace earlier ones. */
    readonly upgrades: readonly { readonly level: 4 | 7 | 10; readonly text: string; readonly params: Readonly<Record<string, number>>; readonly cooldownTicks?: number }[];
  };
}

export interface RelicDef {
  readonly id: RelicId;
  readonly name: string;
  readonly text: string;
  readonly effect: CardEffect;
}

export interface StageDef {
  readonly id: StageId;
  readonly name: string;
  /** Which sky and city the renderer paints. */
  readonly look: 'night' | 'dusk' | 'ice' | 'furnace' | 'void';
  /** A boss wave has a boss, and only the escort listed. Its health comes from the boss, not the wave budget. */
  readonly waves: readonly { readonly enemies: Readonly<Partial<Record<EnemyId, number>>>; readonly elite?: { readonly enemy: EnemyId; readonly points: number }; readonly boss?: BossId }[];
}

/** One warned attack. The player stops it by holding Target Lock on its marks. */
export interface BossAttackDef {
  readonly id: string;
  readonly name: string;
  /** At least 90. */
  readonly warnTicks: number;
  /** Quiet time after it. */
  readonly restTicks: number;
  /** Where to aim, as offsets from the boss. `need` is lit ticks. All marks must be filled. */
  readonly marks: readonly { readonly x: number; readonly y: number; readonly radius: number; readonly need: number }[];
  /** What happens if it is not stopped. */
  readonly hit: { readonly damage?: number; readonly spawn?: { readonly enemy: EnemyId; readonly count: number }; readonly heal?: number; readonly shield?: number; readonly jamTicks?: number };
}

export interface BossDef {
  readonly id: BossId;
  readonly name: string;
  readonly text: string;
  /** Before stage and ascension scaling. */
  readonly hp: number;
  readonly armour: number;
  readonly radius: number;
  /** It flies in, then hovers here. `sway` is how far it drifts to each side. */
  readonly y: number;
  readonly sway: number;
  /** Repeats in this order. */
  readonly attacks: readonly BossAttackDef[];
  /** Below half health. Marks swap sides, rests shrink by `rest`, and these attacks join the cycle. */
  readonly second: { readonly rest: number; readonly attacks: readonly BossAttackDef[] };
}
