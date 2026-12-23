import type { CharacterArt } from '../contracts/art';
import type { RobotId } from '../contracts/ids';
import type { Outfit } from '../contracts/view';
import { TIERS, type DrawRobot, type Tier } from './kit';
import bram from './robots/bram';
import hive from './robots/hive';
import isla from './robots/isla';
import juno from './robots/juno';
import nix from './robots/nix';
import rook from './robots/rook';

export type { Tier } from './kit';

/** In the order they join. */
const robots: Readonly<Record<RobotId, DrawRobot>> = { rusty: rook, rook, juno, bram, hive, isla, nix };

export const getRobotArt = (id: RobotId, tier: Tier): CharacterArt => robots[id](tier);

/** Every robot at every tier, for sheets and tests. The game asks for one at a time. */
export const robotArt: readonly CharacterArt[] = /* @__PURE__ */ Object.values(robots).flatMap((draw) => TIERS.map(draw));

/** Levels at which a robot changes its look. */
const LOOKS = (id: RobotId): readonly number[] => (id === 'rusty' ? [3, 5] : [4, 7, 10]);
export const lookTier = (id: RobotId, level: number): Tier => LOOKS(id).filter((l) => level >= l).length as Tier;

/** The robot with its gear on. */
export const getOutfitArt = (outfit: Outfit): CharacterArt => getRobotArt(outfit.robot, lookTier(outfit.robot, outfit.level));
/** Equal keys look equal. */
export const outfitKey = (outfit: Outfit): string => `${outfit.robot}-${lookTier(outfit.robot, outfit.level)}-${Object.values(outfit.gear).join('')}`;
