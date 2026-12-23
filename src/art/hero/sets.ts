import type { SetId, WayId } from '../../contracts/ids';

export const enamel = { missile: '#ff5d22', laser: '#46ecff', blade: '#d582ff' };
const metal = ['tin', 'tin', 'chrome', 'polished', 'brass', 'gold', 'fire', 'pearl'] as const;

export function piece(set: SetId, tier: number, side: WayId | null = null, shape = 0, mate = false) {
  const trim = metal[tier]!;
  const shell = tier < 3 ? trim : set;
  return {
    set, tier, trim, shell, shape, mate, side: side && enamel[side],
    edge: tier === 7 ? 'prism' : tier === 6 ? 'edge' : trim, size: 1 + .055 * Math.max(0, tier - 2)
  };
}
export type Piece = ReturnType<typeof piece>;

// The castings around the pressure gauge, helmet radio and fire port are
// interchangeable. Even bare tin has the tooling marks of its workshop.
export const flanges = {
  rook: 'M-45 -25L-32 -37H32L45 -25V25L31 37H-31L-45 25Z',
  hive: 'M-45 -19L0 -44 45 -19V19L0 44 -45 19Z',
  juno: 'M-45 -42L0 -29 45 -42 36 11 0 44 -36 11Z',
  isla: 'M-45 -24H-30V-37H-12V-45H12V-37H30V-24H45V24H29V35H13V45H-13V35H-29V24H-45Z',
  nix: 'M-45 4Q-42 -40 0 -45L-7 -34Q33 -44 45 0L33 -6Q44 33 0 45L6 33Q-35 46 -45 4Z',
  bram: 'M-45 -11L-34 -14 -39 -32 -17 -30 -10 -45H10L17 -30 39 -32 34 -14 45 -11V11L34 14 39 32 17 30 10 45H-10L-17 30 -39 32 -34 14 -45 11Z',
};
