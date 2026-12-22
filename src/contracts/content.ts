import type { CardId, Colour, EnemyId, FusionColour, KeeperId, RelicId, StageId, TurretId } from './ids';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export type Shape = 'triangle' | 'square' | 'circle';
export const COLOUR_SHAPE: Readonly<Record<Colour, Shape>> = { red: 'triangle', green: 'square', blue: 'circle' };

export interface TurretDef {
  readonly id: TurretId;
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

export type CardEffect =
  | { readonly kind: 'build'; readonly turret: TurretId }
  | { readonly kind: 'rank'; readonly turret: TurretId }
  | { readonly kind: 'fusion'; readonly colour: FusionColour }
  | { readonly kind: 'stat'; readonly stat: string; readonly amount: number }
  | { readonly kind: 'behaviour'; readonly hook: string; readonly params: Readonly<Record<string, number>> };

export interface CardDef {
  readonly id: CardId;
  readonly name: string;
  readonly text: string;
  readonly rarity: Rarity;
  readonly weight: number;
  readonly maxCopies: number;
  readonly effect: CardEffect;
  /** All must hold before the card can be offered, so no offer is dead. */
  readonly needs?: { readonly turrets?: readonly TurretId[]; readonly colours?: readonly Colour[]; readonly minLevel?: number };
}

export interface KeeperDef {
  readonly id: KeeperId;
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
  readonly waves: readonly { readonly enemies: Readonly<Partial<Record<EnemyId, number>>>; readonly elite?: EnemyId; readonly boss?: string }[];
}
