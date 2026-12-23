import type { CharacterArt } from '../contracts/art';
import type { RobotId } from '../contracts/ids';
import type { Outfit } from '../contracts/view';
import { gearPiece, SLOTS } from './gear';
import { TIERS, type DrawRobot, type Tier } from './kit';
import bram from './robots/bram';
import hive from './robots/hive';
import isla from './robots/isla';
import juno from './robots/juno';
import nix from './robots/nix';
import rook from './robots/rook';
import rusty from './robots/rusty';

export type { Tier } from './kit';

/** In the order they join. */
const robots: Readonly<Record<RobotId, DrawRobot>> = { rusty, rook, juno, bram, hive, isla, nix };

export const getRobotArt = (id: RobotId, tier: Tier): CharacterArt => robots[id](tier);

/** Every robot at every tier, for sheets and tests. The game asks for one at a time. */
export const robotArt: readonly CharacterArt[] = /* @__PURE__ */ Object.values(robots).flatMap((draw) => TIERS.map(draw));

/** Levels at which a robot changes its look. */
const LOOKS = (id: RobotId): readonly number[] => (id === 'rusty' ? [3, 5] : [4, 7, 10]);
export const lookTier = (id: RobotId, level: number): Tier => LOOKS(id).filter((l) => level >= l).length as Tier;

/** Equal keys look equal. */
export const outfitKey = ({ robot, level, gear }: Outfit): string => `${robot}-${lookTier(robot, level)}-${SLOTS.map((slot) => gear[slot]).join('')}`;

/** The robot with its gear on. Each piece is drawn into a part, so it moves with it. */
export function getOutfitArt(outfit: Outfit): CharacterArt {
  const bare = getRobotArt(outfit.robot, lookTier(outfit.robot, outfit.level)), id = outfitKey(outfit);
  const pieces = SLOTS.flatMap((slot) => { const tier = outfit.gear[slot]; return tier ? [gearPiece(outfit.robot, slot, tier, id)] : []; });
  return {
    ...bare, id,
    parts: bare.parts.map((part) => {
      const mine = pieces.filter((p) => p.part === part.name);
      return { ...part, svg: mine.map((p) => p.under).join('') + part.svg.replaceAll(`${bare.id}-flare`, `${id}-flare`) + mine.map((p) => p.over).join('') };
    }),
  };
}
