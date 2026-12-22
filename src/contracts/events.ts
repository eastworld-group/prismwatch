import type { Colour, EnemyId, EntityId, FusionColour, Tick, TurretId } from './ids';

/** What happened during a tick. Rendering and sound read these. They never change the run. */
export type SimEvent = { readonly tick: Tick } & (
  | { readonly kind: 'wave-start'; readonly wave: number }
  | { readonly kind: 'spawn'; readonly id: EntityId; readonly enemy: EnemyId }
  | { readonly kind: 'fire'; readonly slot: number; readonly turret: TurretId; readonly target: EntityId }
  | { readonly kind: 'hit'; readonly target: EntityId; readonly x: number; readonly y: number; readonly amount: number; readonly colour: Colour | FusionColour; readonly focused: boolean; readonly armoured: boolean }
  | { readonly kind: 'splash'; readonly x: number; readonly y: number; readonly radius: number; readonly colour: Colour | FusionColour }
  | { readonly kind: 'death'; readonly id: EntityId; readonly enemy: EnemyId; readonly x: number; readonly y: number; readonly light: number }
  | { readonly kind: 'lighthouse-hit'; readonly amount: number; readonly hp: number }
  | { readonly kind: 'focus'; readonly state: 'start' | 'end' | 'ready' }
  | { readonly kind: 'boss-warning'; readonly attack: string; readonly ticks: number }
  | { readonly kind: 'draft-open'; readonly level: number }
  | { readonly kind: 'draft-close' }
  | { readonly kind: 'fusion'; readonly colour: FusionColour }
  | { readonly kind: 'run-end'; readonly won: boolean }
);
