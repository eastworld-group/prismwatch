import type { TraitDef, WeaponId } from '../contracts';

const none: readonly TraitDef[] = [];
export const TRAITS: Readonly<Record<WeaponId, readonly TraitDef[]>> = {
  'seeker-missiles': none, 'lance-laser': none, 'siege-rocket': none, 'scorch-jet': none, 'rail-driver': none, 'arc-coil': none, 'cryo-beam': none, 'gravity-charge': none, 'shield-pylon': none,
};
