import type { CharacterArt } from '../contracts/art';
import type { RobotId } from '../contracts/ids';
import { TIERS, type DrawRobot, type Tier } from './kit';
import bram from './robots/bram';
import hive from './robots/hive';
import isla from './robots/isla';
import juno from './robots/juno';
import nix from './robots/nix';
import rook from './robots/rook';

export type { Tier } from './kit';

/** In the order they join. */
const robots: Readonly<Record<RobotId, DrawRobot>> = { rook, juno, bram, hive, isla, nix };

export const getRobotArt = (id: RobotId, tier: Tier): CharacterArt => robots[id](tier);

/** Every robot at every tier, for sheets and tests. The game asks for one at a time. */
export const robotArt: readonly CharacterArt[] = /* @__PURE__ */ Object.values(robots).flatMap((draw) => TIERS.map(draw));
