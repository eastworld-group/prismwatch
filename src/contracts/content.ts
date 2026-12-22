import type { CardId, Colour, EnemyId, FusionColour, RobotId, RelicId, StageId, WeaponId } from './ids';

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
export const STATS = ['damage', 'damage-red', 'damage-green', 'damage-blue', 'fire-rate', 'focus-bonus', 'focus-capacity', 'energy', 'splash-radius'] as const;
export type StatId = (typeof STATS)[number];

/** Behaviour cards. Each name is a rule in src/sim/combat, and its numbers come from the card. */
export const HOOKS = ['extra-missiles', 'cluster-warheads', 'laser-split', 'tenth-shot', 'repulse', 'shatter', 'lock-blast', 'execute', 'last-stand', 'free-missile', 'armour-break', 'repair'] as const;
export type HookId = (typeof HOOKS)[number];

export type CardEffect =
  | { readonly kind: 'build'; readonly weapon: WeaponId }
  | { readonly kind: 'rank'; readonly weapon: WeaponId }
  | { readonly kind: 'fusion'; readonly colour: FusionColour }
  | { readonly kind: 'stat'; readonly stat: StatId; readonly amount: number }
  | { readonly kind: 'behaviour'; readonly hook: HookId; readonly params: Readonly<Record<string, number>> };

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
  readonly passive: { readonly text: string; readonly modifiers: Readonly<Record<string, number>> };
  readonly skill: { readonly name: string; readonly text: string; readonly cooldownTicks: number };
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
  readonly waves: readonly { readonly enemies: Readonly<Partial<Record<EnemyId, number>>>; readonly elite?: { readonly enemy: EnemyId; readonly points: number }; readonly boss?: string }[];
}
