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
  | 'popgun'
  | 'lance-laser' | 'siege-rocket' | 'scorch-jet'
  | 'seeker-missiles' | 'rail-driver' | 'arc-coil'
  | 'cryo-beam' | 'gravity-charge' | 'shield-pylon'
  | 'buzz-blade';
export type BossId = 'rivetmaw' | 'spindle-nest' | 'kilnback' | 'splitjaw' | 'hail-cabinet' | 'siege-parliament'
  | 'shuttlewight' | 'ladlejack' | 'twinpane' | 'hollow-crown';
/** Bosses live in the enemy pool too, so weapons need no special case. */
/** `warhead` and `dart` are falling missiles: they come down at a slant, speed up, and blow up on the city. */
export type EnemyId = 'warhead' | 'dart' | 'scout' | 'swarmer' | 'hulk' | 'warden' | 'splitter' | 'mender' | 'weaver' | 'bomber' | BossId;
/** Everybody starts as Rusty, then becomes one of the others. */
export type RobotId = 'rusty' | 'rook' | 'juno' | 'nix' | 'bram' | 'hive' | 'isla';
export type SkillId = 'barrage' | 'overdrive' | 'swarm' | 'deep-freeze' | 'bulwark' | 'eclipse';
/** Guns the player buys and puts on the city wall. They find their own targets. */
export type TurretId = 'missile-rack' | 'chatter-gun' | 'spark-pole' | 'cold-lamp' | 'scrap-mortar' | 'repair-crane';
export type CardId = string;
/** What Rusty can become at level 6. Each type is one robot with 3 weapons of its own. The player can own them all in time. */
export type PathId = 'missile' | 'laser' | 'blade' | 'turret' | 'swarm' | 'frost';
/** The six places on the robot that can be upgraded and wear gear. */
export type PartSlot = 'barrel' | 'loader' | 'plating' | 'generator' | 'optics' | 'toolkit';
/** Common, Good, Rare, Epic, Legendary. */
export type GearTier = 1 | 2 | 3 | 4 | 5;
/** Family and tier, for example "long-barrel:2". Equal keys are equal gear, so an inventory is only counts. */
export type GearKey = `${string}:${GearTier}`;
export type CrateId = 'salvage' | 'prime';
export type StageId = number;
