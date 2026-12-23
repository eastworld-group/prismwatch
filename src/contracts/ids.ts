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
  | 'shuttlewight' | 'ladlejack' | 'twinpane' | 'hollow-crown' | WastesBossId | FoundryBossId;
/** The second chapter: each bends one rule. */
export type WastesBossId = 'salt-strider' | 'podmother' | 'dredger' | 'prism-idol' | 'dead-channel' | 'cinderbell' | 'frostvault' | 'storm-organ' | 'scrap-surgeon' | 'iron-regent';
/** The third chapter: each bends two. */
export type FoundryBossId = 'slag-barge' | 'the-press' | 'coil-serpent' | 'thousand-eyes' | 'white-engine' | 'assembler-nine' | 'red-crucible' | 'belt-hydra' | 'core-keeper' | 'first-machine';
/** What a run is about, chosen after its first wave. The first seven are families, see src/data/plans.ts. */
export type PlanId = 'fire' | 'ice' | 'shock' | 'blast' | 'swarm' | 'force' | 'city' | 'glass' | 'fortress' | 'big-gun' | 'collector' | 'boss-hunter' | 'treasure';
export type RoadId = 'quiet' | 'short-cut' | 'supply' | 'storm' | 'nest' | 'patrol' | 'minefield' | 'racetrack';
/** Bosses live in the enemy pool too, so weapons need no special case. */
/** `warhead` and `dart` are falling missiles: they come down at a slant, speed up, and blow up on the city. */
export type EnemyId = 'warhead' | 'dart' | 'scout' | 'swarmer' | 'hulk' | 'warden' | 'splitter' | 'mender' | 'weaver' | 'bomber' | BossId;
/** Rusty's three paths. Each leads to two of the six robots. */
export const WAYS = ['missile', 'laser', 'blade'] as const;
export type WayId = (typeof WAYS)[number];

/** Six robots, and six sets of items named after them. */
export const SETS = ['rook', 'juno', 'nix', 'hive', 'isla', 'bram'] as const;
export type SetId = (typeof SETS)[number];
/** There is one robot, Rusty. The set of the weapon he wears decides how he fights. `rusty` is him with his popgun. */
export type RobotId = 'rusty' | SetId;
export type SkillId = 'barrage' | 'overdrive' | 'swarm' | 'deep-freeze' | 'bulwark' | 'eclipse';
/** Guns the player buys and puts on the city wall. They find their own targets. */
export type TurretId = 'missile-rack' | 'chatter-gun' | 'spark-pole' | 'cold-lamp' | 'scrap-mortar' | 'repair-crane';
export type CardId = string;
/** The six places on Rusty that wear an item. */
export const SLOTS = ['gun', 'pack', 'armour', 'core', 'helmet', 'glove'] as const;
export type ItemSlot = (typeof SLOTS)[number];
/** D, C, B, A, S, SS, SSS. */
export const ITEM_TIERS = [1, 2, 3, 4, 5, 6, 7] as const;
export type ItemTier = (typeof ITEM_TIERS)[number];
/** Set, place and tier, for example "rook-gun:2". Equal keys are equal items, so a bag is only counts. */
export type ItemKey = `${SetId}-${ItemSlot}:${ItemTier}`;
/** One of the twelve weapons: the suit it belongs to, and which of its two. What Rusty holds decides his path, his suit and how he fights. */
export type GunId = `${SetId}-${0 | 1}`;
export type CrateId = 'salvage' | 'prime';
export type StageId = number;
