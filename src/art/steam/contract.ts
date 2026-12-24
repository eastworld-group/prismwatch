import type { ItemSlot, SetId } from '../../contracts/ids';

/** A material in three hard steps: shadow, field, light. */
export type Ramp = readonly [shadow: string, field: string, light: string];
/** 0 is his own scrap, worn while the slot is empty. */
export type Tier = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
/** 2 is the special weapon of the set: both of its weapons merged into one, from tier 4 on. */
export type Build = 0 | 1 | 2 | null;

/** How he holds himself in a suit. Same bones, another attitude. Canvas 600 x 720, soles at y 684. */
export interface Stance {
  /** Hip centre, x. */
  readonly hip: number;
  /** Degrees, positive leans to the right, into the fight. */
  readonly lean: number;
  readonly look: number;
  /** Standing: ankle x of the near and the far foot. Flying: turns of thigh, shin and boot of both legs. */
  readonly feet: readonly [near: number, far: number] | readonly [near: readonly [number, number, number], far: readonly [number, number, number]];
  /** Palm of the near hand, with the red glove. */
  readonly hand: readonly [x: number, y: number];
  /** Direction of the barrel in degrees, -90 is straight up. */
  readonly aim: number;
}

/**
 * One role of Rusty: everything he can wear in six slots. Every function returns SVG in the frame it names,
 * without gradients except `url(#amber)`. He himself (skull, lenses, jaw, scarf, joints, boots) belongs to `base.ts`.
 */
export interface Suit {
  readonly set: SetId;
  readonly coat: Ramp;
  readonly stand: Stance;
  readonly fly: Stance;
  /** From palm to muzzle, along the bore. The muzzle always ends on (519, 66), the hand moves instead. */
  reach(tier: Tier): number;
  /** Origin at the palm, +x along the bore, bore axis at y -39. */
  gun(tier: Tier, build: Build): string;
  /** Rocket pack with engine, chimneys, bell and flame. Origin at its centre, +y towards the bell. */
  pack(tier: Tier, build: Build, flying: boolean): string;
  /** Tier 4 and up, frame of the pack. Drawn behind everything. May leave the canvas by 135 at tier 7. */
  wings(tier: Tier, build: Build): string;
  /** Slot armour. Coat tails, cape or apron. Origin at the middle of the hips, +y down. `back` hangs behind the legs, else in front. */
  tails(tier: Tier, back: boolean): string;
  /** Slot armour. Plates over the boiler chest, frame of the chest joint. */
  chest(tier: Tier): string;
  /** Origin at the shoulder joint. */
  shoulder(tier: Tier, near: boolean): string;
  /** Origin at the elbow, +y towards the wrist, 83 long. */
  bracer(tier: Tier, near: boolean): string;
  /** Origin at the knee, +y towards the ankle, 132 long. */
  greave(tier: Tier, near: boolean): string;
  /** Slot core. Origin at the middle of the fire port, about 40 in radius at the start. */
  core(tier: Tier): string;
  /** Slot helmet. Cap shell, brow, ear pieces and what stands on them. Origin at the head. */
  helmet(tier: Tier, build: Build): string;
  /** Slot glove. Cuff, gauntlet and tool around the red fist. Origin at the near wrist, +y towards the fist. */
  glove(tier: Tier): string;
  /** Middle and width of the picture of each item, in its own frame. */
  crop(slot: ItemSlot, tier: Tier): { readonly x: number; readonly y: number; readonly span: number };
}
