/** Simulation time. 60 ticks are one second at x1. A tick never changes length. */
export type Tick = number;
/** Unique for a whole run and never reused, so the renderer can tell a recycled slot from the same enemy. */
export type EntityId = number;

export const TICKS_PER_SECOND = 60;
/** The field in world units. The renderer scales it to the screen. y grows downward, and the robot guards the base at the bottom. */
export const FIELD_W = 540;
export const FIELD_H = 960;

export type Speed = 1 | 2 | 4;
export const SPEEDS: readonly Speed[] = [1, 2, 4];

export type Colour = 'red' | 'green' | 'blue';
export type FusionColour = 'yellow' | 'cyan' | 'magenta';

export type WeaponId =
  | 'lance-laser' | 'siege-rocket' | 'scorch-jet'
  | 'seeker-missiles' | 'rail-driver' | 'arc-coil'
  | 'cryo-beam' | 'gravity-charge' | 'shield-pylon';
export type BossId = 'rivetmaw' | 'spindle-nest' | 'kilnback' | 'splitjaw' | 'hail-cabinet' | 'siege-parliament';
/** Bosses live in the enemy pool too, so weapons need no special case. */
export type EnemyId = 'scout' | 'swarmer' | 'hulk' | 'warden' | 'splitter' | 'mender' | 'weaver' | 'bomber' | BossId;
export type RobotId = 'rook' | 'juno' | 'hive' | 'isla' | 'bram' | 'nix';
export type SkillId = 'barrage' | 'overdrive' | 'swarm' | 'deep-freeze' | 'bulwark' | 'eclipse';
export type CardId = string;
export type RelicId = string;
export type NodeId = string;
export type StageId = number;
