import type { Visitor } from './content';
import type { BossId, Colour, EnemyId, EntityId, FusionColour, SkillId, Tick, WeaponId } from './ids';

/** What happened during a tick. Rendering and sound read these. They never change the run. */
export type SimEvent = { readonly tick: Tick } & (
  | { readonly kind: 'wave-start'; readonly wave: number }
  | { readonly kind: 'spawn'; readonly id: EntityId; readonly enemy: EnemyId }
  | { readonly kind: 'fire'; readonly slot: number; readonly weapon: WeaponId; readonly target: EntityId }
  | { readonly kind: 'hit'; readonly target: EntityId; readonly x: number; readonly y: number; readonly amount: number; readonly colour: Colour | FusionColour; readonly focused: boolean; readonly armoured: boolean }
  /** A jump of electricity, or a rail shot's line. */
  | { readonly kind: 'arc'; readonly from: { readonly x: number; readonly y: number }; readonly to: { readonly x: number; readonly y: number }; readonly colour: Colour | FusionColour; readonly rail: boolean }
  | { readonly kind: 'splash'; readonly x: number; readonly y: number; readonly radius: number; readonly colour: Colour | FusionColour }
  | { readonly kind: 'death'; readonly id: EntityId; readonly enemy: EnemyId; readonly x: number; readonly y: number; readonly light: number; readonly elite: boolean }
  | { readonly kind: 'base-hit'; /** What hit it, or null for a bolt or a boss. */ readonly enemy: EnemyId | null; readonly x: number; readonly amount: number; readonly hp: number }
  /** The barrier took it. `broke` when it is gone. */
  | { readonly kind: 'barrier'; readonly x: number; readonly amount: number; readonly broke: boolean }
  | { readonly kind: 'skill'; readonly skill: SkillId }
  | { readonly kind: 'core'; readonly x: number; readonly y: number }
  | { readonly kind: 'boss-start'; readonly boss: BossId; readonly id: EntityId }
  | { readonly kind: 'boss-warning'; readonly attack: string; readonly ticks: number }
  | { readonly kind: 'boss-attack'; readonly attack: string; readonly stopped: boolean; readonly x: number; readonly y: number }
  | { readonly kind: 'boss-second' }
  | { readonly kind: 'boss-death'; readonly boss: BossId; readonly x: number; readonly y: number }
  | { readonly kind: 'draft-open'; readonly level: number; readonly visitor: Visitor | null }
  | { readonly kind: 'draft-close' }
  | { readonly kind: 'fusion'; readonly colour: FusionColour }
  | { readonly kind: 'run-end'; readonly won: boolean }
);
