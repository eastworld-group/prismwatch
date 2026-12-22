import type { RobotId, NodeId, RelicId, Speed, StageId, WeaponId } from './ids';

export const SAVE_VERSION = 1;

export interface Settings {
  readonly speed: Speed;
  readonly autoFocus: boolean;
  readonly sound: number;
  readonly music: number;
  readonly vibration: boolean;
  readonly shake: boolean;
  readonly flashes: boolean;
  readonly textSize: 'normal' | 'large';
  readonly leftHanded: boolean;
}

export interface SaveV1 {
  readonly version: 1;
  /** Goes up on every write. The higher valid copy wins when loading. */
  readonly revision: number;
  readonly scrap: number;
  readonly bestWave: Readonly<Partial<Record<StageId, number>>>;
  readonly stagesWon: readonly StageId[];
  readonly robots: Readonly<Partial<Record<RobotId, { readonly level: number; readonly skills: readonly number[]; readonly paint: number }>>>;
  readonly weapons: Readonly<Partial<Record<WeaponId, number>>>;
  readonly tree: readonly NodeId[];
  readonly relics: readonly RelicId[];
  readonly loadout: readonly WeaponId[];
  readonly equippedRelics: readonly RelicId[];
  readonly settings: Settings;
}

export type Save = SaveV1;

export const DEFAULT_SETTINGS: Settings = {
  speed: 1, autoFocus: false, sound: 0.8, music: 0.6, vibration: true, shake: true, flashes: true, textSize: 'normal', leftHanded: false,
};
