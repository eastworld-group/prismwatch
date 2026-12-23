import type { CharacterArt } from '../contracts/art';
import type { RobotId } from '../contracts/ids';
import type { Choice, Outfit } from '../contracts/view';
import { MOUNTS, type ArtPart } from '../contracts/art';
import { PATH_AT, PATHS } from '../data/paths';
import { badgeArt, bolted, mountArt } from './mounts';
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

export const getRobotArt = (id: RobotId, tier: Tier, rebuild: Choice = 0): CharacterArt => robots[id](tier, rebuild);

/** How many things are bought when a robot changes its look. Rusty is rebuilt into another robot before he gets far. */
const LOOKS = (id: RobotId): readonly number[] => (id === 'rusty' ? [3, 5] : [9, 12, 15, 20]);
/** The tiers a robot can reach. */
export const tiersOf = (id: RobotId): readonly Tier[] => TIERS.slice(0, LOOKS(id).length + 1);
export const lookTier = (id: RobotId, level: number): Tier => LOOKS(id).filter((l) => level >= l).length as Tier;

/** Every robot at every tier it can reach, for sheets and tests. The game asks for one at a time. */
export const robotArt: readonly CharacterArt[] = /* @__PURE__ */ (Object.keys(robots) as RobotId[]).flatMap((id) => tiersOf(id).map((tier) => robots[id](tier)));

/** Equal keys look equal. */
export const outfitKey = ({ robot, level, gear, weapons, rebuild, purpose }: Outfit): string =>
  `${robot}-${lookTier(robot, level)}${rebuild}${purpose}-${SLOTS.map((slot) => gear[slot]).join('')}${weapons.map((w) => `-${w ?? 0}`).join('')}`;

interface Extra { readonly part: ArtPart['name']; readonly under: string; readonly over: string }

/** The robot as it stands now: body, rebuilt gun, carried weapons, badge and gear. Each piece is drawn into a part, so it moves with it. */
export function getOutfitArt(outfit: Outfit): CharacterArt {
  const look = lookTier(outfit.robot, outfit.level), bare = getRobotArt(outfit.robot, look, outfit.rebuild), id = outfitKey(outfit);
  const pieces: Extra[] = SLOTS.flatMap((slot) => { const tier = outfit.gear[slot]; return tier ? [gearPiece(outfit.robot, slot, tier, id, look === 4)] : []; });
  // Behind the part they hang on, so a shoulder hides the bolts.
  MOUNTS.forEach((name, i) => {
    const weapon = outfit.weapons[i], mount = bare.mounts?.[name];
    if (weapon && mount) pieces.push({ part: mount.part, under: bolted(mount, mountArt(weapon, `${id}-${name}`)), over: '' });
  });
  const path = PATHS.find((p) => p.robots.includes(outfit.robot));
  if (path && bare.badge && outfit.purpose) pieces.push({ part: bare.badge.part, under: '', over: bolted(bare.badge, badgeArt(path.id, outfit.purpose)) });
  return {
    ...bare, id,
    parts: bare.parts.map((part) => {
      const mine = pieces.filter((p) => p.part === part.name);
      return { ...part, svg: mine.map((p) => p.under).join('') + part.svg.replaceAll(`${bare.id}-`, `${id}-`) + mine.map((p) => p.over).join('') };
    }),
  };
}

/** A robot with everything its path holds after so many purchases, for previews. `forks` are the options taken for the gun and the purpose, 0 or 1. */
export function builtOutfit(robot: RobotId, level: number, forks: readonly [number, number] = [0, 0], gear: Outfit['gear'] = { barrel: 0, loader: 0, plating: 0, generator: 0, optics: 0, toolkit: 0 }): Outfit {
  const path = PATHS.find((p) => p.robots.includes(robot)), { weapons: at, forks: open } = PATH_AT;
  const taken = (i: 0 | 1): Choice => (path && level >= open[i + 1]! ? (forks[i] ? 2 : 1) : 0);
  return {
    robot, level, gear, rebuild: taken(0), purpose: taken(1),
    weapons: path ? [level >= at[1] ? path.weapons[1] : null, level >= at[2] ? path.weapons[2][path.robots.indexOf(robot)]! : null] : [],
  };
}
