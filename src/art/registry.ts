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

/** How many things are bought when a robot changes its look. Rusty is rebuilt into another robot before he gets far. */
const LOOKS = (id: RobotId): readonly number[] => (id === 'rusty' ? [3, 5] : [9, 12, 15, 20]);
/** The tiers a robot can reach. */
export const tiersOf = (id: RobotId): readonly Tier[] => TIERS.slice(0, LOOKS(id).length + 1);
export const lookTier = (id: RobotId, level: number): Tier => LOOKS(id).filter((l) => level >= l).length as Tier;

/** Every robot at every tier it can reach, for sheets and tests. The game asks for one at a time. */
export const robotArt: readonly CharacterArt[] = /* @__PURE__ */ (Object.keys(robots) as RobotId[]).flatMap((id) => tiersOf(id).map(robots[id]));

/** Equal keys look equal. */
export const outfitKey = ({ robot, level, gear }: Outfit): string => `${robot}-${lookTier(robot, level)}-${SLOTS.map((slot) => gear[slot]).join('')}`;

/** The robot with its gear on. Each piece is drawn into a part, so it moves with it. */
export function getOutfitArt(outfit: Outfit): CharacterArt {
  const look = lookTier(outfit.robot, outfit.level), bare = getRobotArt(outfit.robot, look), id = outfitKey(outfit);
  const pieces = SLOTS.flatMap((slot) => { const tier = outfit.gear[slot]; return tier ? [gearPiece(outfit.robot, slot, tier, id, look === 4)] : []; });
  return {
    ...bare, id,
    parts: bare.parts.map((part) => {
      const mine = pieces.filter((p) => p.part === part.name);
      return { ...part, svg: mine.map((p) => p.under).join('') + part.svg.replaceAll(`${bare.id}-`, `${id}-`) + mine.map((p) => p.over).join('') };
    }),
  };
}
