import type { CardEffect, Focus, FormDef, ItemDef, ItemPerk, SetDef, SlotDef, StatId } from '../contracts/content';
import { SETS, type CrateId, type GunBuild, type GunId, type ItemKey, type ItemKind, type ItemSlot, type ItemTier, type SetId, type StageId, type WeaponId } from '../contracts/ids';
import { ROBOTS } from './robots';
import { TRAITS } from './traits';
import { TUNING } from './tuning';
import { WEAPONS } from './weapons';

type Hook = Extract<CardEffect, { kind: 'behaviour' }>['hook'];
const stat = (id: StatId, amount: number): CardEffect => ({ kind: 'stat', stat: id, amount });
const flat = (id: Extract<CardEffect, { kind: 'flat' }>['flat'], amount: number): CardEffect => ({ kind: 'flat', flat: id, amount });
const hook = (id: Hook, params: Record<string, number>): CardEffect => ({ kind: 'behaviour', hook: id, params });
const gun = (weapon: WeaponId, mul: Readonly<Record<string, number>>, add: Readonly<Record<string, number>> = {}): CardEffect => ({ kind: 'weapon', weapon, mul, add });
const both = (...effects: CardEffect[]): CardEffect => ({ kind: 'all', effects });
type Seven<T> = readonly [T, T, T, T, T, T, T];
const seven = <T>(list: Seven<number>, make: (n: number) => T): Seven<T> => list.map(make) as unknown as Seven<T>;

/** Worst to best. Three alike make one of the next. */
export const TIER_NAMES: Seven<string> = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];
export const MERGE = 3;
export const SLOT_MAX = 60;
/** How many stages must be won before each tier works and can be merged, D first. So every few stages bring a new tier, for everybody. */
export const TIER_OPENS: Seven<number> = [0, 1, 3, 6, 11, 17, 24];
/** The highest level of a place and of a wall gun: at the start, and what each won stage adds. */
export const LEVELS_OPEN = { slot: 8, slotPerStage: 3, wall: 4, wallPerStage: 1 } as const;

/** Six places on Rusty. What he wears there can change, the level of the place stays. */
export const SLOT_DEFS: readonly SlotDef[] = [
  { slot: 'gun', name: 'Weapon', stat: 'Damage', text: 'Decides how Rusty fights', step: '+10%', perLevel: stat('damage', 0.1),
    perTier: seven([0.1, 0.25, 0.5, 1, 1.8, 3, 5], (n) => stat('damage', n)), tierText: seven([10, 25, 50, 100, 180, 300, 500], (n) => `+${n}% damage`),
    marks: [
      { level: 5, text: 'Finishes machines below 6% health', effect: hook('execute', { share: 0.06 }) },
      { level: 15, text: 'The gun strips its target’s armour', effect: hook('armour-break', {}) },
      { level: 25, text: 'Every 12th shot hits 6 times as hard', effect: hook('tenth-shot', { every: 12, multiplier: 6 }) },
      { level: 40, text: 'Finishes machines below 12% health', effect: hook('execute', { share: 0.12 }) },
      { level: 55, text: 'Every 8th shot hits 9 times as hard', effect: hook('tenth-shot', { every: 8, multiplier: 9 }) },
    ] },
  { slot: 'pack', name: 'Backpack', stat: 'Fire rate', text: 'Carries a second weapon', step: '+3%', perLevel: stat('fire-rate', 0.03),
    perTier: seven([0.04, 0.08, 0.14, 0.22, 0.32, 0.45, 0.6], (n) => stat('fire-rate', n)), tierText: seven([4, 8, 14, 22, 32, 45, 60], (n) => `+${n}% fire rate`),
    marks: [
      { level: 5, text: 'Every wave opens with 6 missiles', effect: hook('opening-salvo', { missiles: 6, damage: 10 }) },
      { level: 15, text: '4 missiles at the gun’s target every 6 s', effect: hook('reserve-rack', { missiles: 4, damage: 10, cooldown: 360 }) },
      { level: 25, text: 'Golden shots speed up weapons 40% for 2 s', effect: hook('power-rush', { rate: 1.4, ticks: 120 }) },
      { level: 40, text: 'Every wave opens with 10 more missiles', effect: hook('opening-salvo', { missiles: 10, damage: 14 }) },
      { level: 55, text: 'A drone flies along and fires missiles', effect: hook('escort', { every: 60, count: 1, seconds: 0.35 }) },
    ] },
  { slot: 'armour', name: 'Armour', stat: 'City health', text: 'The city can take more hits', step: '+8', perLevel: flat('base-hp', 8),
    perTier: seven([10, 25, 45, 75, 120, 180, 260], (n) => flat('base-hp', n)), tierText: seven([10, 25, 45, 75, 120, 180, 260], (n) => `+${n} city health`),
    marks: [
      { level: 5, text: 'The first hit of a wave repairs 6', effect: hook('emergency-weld', { heal: 6 }) },
      { level: 15, text: 'City hits push machines back every 6 s', effect: hook('repulse', { distance: 120, cooldown: 360 }) },
      { level: 25, text: 'Survive one deadly hit per run', effect: hook('spare-heart', { hp: 20 }) },
      { level: 40, text: 'Every wave starts with a shield of 10%', effect: hook('guard', { share: 0.1 }) },
      { level: 55, text: 'Below 40% city health, damage is 60% higher', effect: hook('last-stand', { below: 0.4, multiplier: 1.6 }) },
    ] },
  { slot: 'core', name: 'Core', stat: 'Energy', text: 'More card picks, and a faster weapon skill', step: '+3%', perLevel: both(stat('energy', 0.03), stat('skill-rate', 0.03)),
    perTier: seven([0.04, 0.08, 0.14, 0.22, 0.32, 0.45, 0.6], (n) => both(stat('energy', n), stat('skill-rate', n))), tierText: seven([4, 8, 14, 22, 32, 45, 60], (n) => `+${n}% energy and skill speed`),
    marks: [
      { level: 5, text: 'Every 30 kills give 6 energy', effect: hook('salvage', { every: 30, energy: 6 }) },
      { level: 15, text: 'A pulse hits everything every 8 s', effect: hook('pressure-valve', { damage: 25, every: 480 }) },
      { level: 25, text: '1 more card to choose from', effect: flat('offers', 1) },
      { level: 40, text: 'Every 40 kills stun everything for 1 s', effect: hook('blackout', { every: 40, ticks: 60 }) },
      { level: 55, text: 'After the first wave you pick 2 cards more', effect: flat('start-picks', 2) },
    ] },
  { slot: 'helmet', name: 'Helmet', stat: 'Power Shot damage', text: 'Power Shots hit harder', step: '+8%', perLevel: stat('power-damage', 0.08),
    perTier: seven([0.1, 0.25, 0.5, 1, 1.8, 3, 5], (n) => stat('power-damage', n)), tierText: seven([10, 25, 50, 100, 180, 300, 500], (n) => `+${n}% Power Shot damage`),
    marks: [
      { level: 5, text: 'Power Shots are 20% wider', effect: stat('power-size', 0.2) },
      { level: 15, text: 'Power Shots fire again for 35% damage', effect: hook('power-echo', { share: 0.35 }) },
      { level: 25, text: 'Golden shots restore 85% charge', effect: hook('power-chain', { refund: 0.85 }) },
      { level: 40, text: 'Power Shots freeze what they hit for 1 s', effect: hook('power-freeze', { ticks: 60 }) },
      { level: 55, text: 'Power Shots fire 2 more to the sides, at 40%', effect: hook('power-fan', { spread: 0.24, share: 0.4 }) },
    ] },
  { slot: 'glove', name: 'Glove', stat: 'Repair', text: 'Repairs the city after every wave', step: '+1', perLevel: flat('repair', 1),
    perTier: seven([1, 2, 4, 6, 9, 13, 18], (n) => flat('repair', n)), tierText: seven([1, 2, 4, 6, 9, 13, 18], (n) => `+${n} repair a wave`),
    marks: [
      { level: 5, text: 'Every bomb shot down repairs 4', effect: hook('bomb-heal', { heal: 4 }) },
      { level: 15, text: '1 more reroll each run', effect: flat('rerolls', 1) },
      { level: 25, text: 'City hits fire 10 missiles every 6 s', effect: hook('counterweight', { missiles: 10, damage: 12, cooldown: 360 }) },
      { level: 40, text: 'The first hit of a wave repairs 15', effect: hook('emergency-weld', { heal: 15 }) },
      { level: 55, text: '2 more bans and 1 more reroll each run', effect: both(flat('bans', 2), flat('rerolls', 1)) },
    ] },
];

/** From these tiers of the weapon on: its skill, a third weapon, two uses of the skill, and that third weapon at rank 2 from the first wave. A special weapon brings its second half at once. */
export const GUN_AT = { skill: 1, third: 5, skillTwice: 6, headStart: 7 } as const;
/** A share of all damage the player has, so it is what it says at any level. */
const SHARE = 0.25;

/** What every weapon looks like at each tier. It starts small and each tier adds something that can be seen. How strong a tier is comes from EVEN, not from here. */
type Pair = readonly [number, number];
type Step = { readonly text: string; readonly effect: CardEffect };
const steps = <T>(values: Seven<T>, text: (v: T, tier: number) => string, effect: (v: T, tier: number) => CardEffect): Seven<Step> =>
  values.map((v, i) => ({ text: text(v, i + 1), effect: effect(v, i + 1) })) as unknown as Seven<Step>;
/** The special weapons do what both of their parents do at that tier. */
const joined = (a: Seven<Step>, b: Seven<Step>): Seven<Step> => a.map((s, i) => ({ text: `${s.text}. ${b[i]!.text}`, effect: both(s.effect, b[i]!.effect) })) as unknown as Seven<Step>;
const many = (n: number, one: string, more = `${one}s`) => n === 1 ? `1 ${one}` : `${n} ${more}`;

const SWARM = steps([2, 3, 4, 5, 7, 9, 12], (n, t) => `${n} missiles${t >= 7 ? ', and 2 giants at the end' : t >= 5 ? ', and a giant at the end' : ''}`,
  (n, t) => gun('seeker-missiles', {}, { count: n - 3, queens: t >= 7 ? 2 : t >= 5 ? 1 : 0 }));
const LIGHTNING = steps([[1, 2], [1, 3], [1, 4], [1, 6], [2, 6], [2, 8], [3, 10]] as Seven<Pair>, ([bolts, n]) => `${many(bolts, 'bolt')}, ${bolts > 1 ? 'each jumps' : 'jumps'} ${n} times`,
  ([bolts, n]) => gun('arc-coil', {}, { count: bolts - 1, jumps: n - 2 }));
const ROCKET = steps([[1, 0.75], [1, 0.95], [1, 1.15], [1, 1.4], [2, 1.4], [2, 1.65], [3, 1.8]] as Seven<Pair>, ([n, w], t) => `${many(n, ['small rocket', 'rocket', 'big rocket', 'giant rocket', 'giant rocket', 'giant rocket', 'giant rocket'][t - 1]!)}, blast ${Math.round(72 * w)} wide`,
  ([n, w]) => gun('siege-rocket', { splash: w }, { count: n - 1 }));
const BOULDER = steps([[1, 44], [1, 56], [1, 70], [1, 90], [2, 90], [2, 108], [3, 120]] as Seven<Pair>, ([n, w], t) => `${many(n, ['pebble', 'stone', 'rock', 'huge rock', 'huge rock', 'giant rock', 'giant rock'][t - 1]!)}, ${w} wide`,
  ([n, w]) => gun('siege-rocket', {}, { roll: w, shove: 40 + w / 3, count: n - 1 }));
const LASER = steps([[1, 0], [1, 1], [1, 2], [1, 4], [2, 4], [2, 6], [3, 8]] as Seven<Pair>, ([n, p]) => `${many(n, 'beam')}${p ? `, through ${many(p, 'more machine')}` : ''}`,
  ([n, p]) => gun('lance-laser', { rampTicks: 0.5 }, { pierce: p, beams: n - 1 }));
const FIRE = steps([[1, 70], [1, 150], [1, 230], [1, 330], [2, 330], [2, 400], [3, 460]] as Seven<Pair>, ([n, far]) => `${many(n, 'flame')}, ${330 + far} long`,
  ([n, far]) => gun('scorch-jet', {}, { far, beams: n - 1 }));
const BLADE = steps([[1, 0.8], [1, 1.1], [2, 1], [2, 1.2], [3, 1.2], [4, 1.2], [5, 1.35]] as Seven<Pair>, ([n, w]) => `${many(n, 'blade')}, ${Math.round(46 * w)} wide`,
  ([n, w]) => gun('buzz-blade', { width: w }, { count: n - 1 }));
const GRAVITY = steps([[1, 0.75], [1, 0.9], [1, 1.1], [1, 1.3], [2, 1.2], [2, 1.35], [3, 1.4]] as Seven<Pair>, ([n, w]) => `${many(n, 'black hole')}, ${Math.round(79 * w)} wide`,
  ([n, w]) => gun('gravity-charge', { cooldown: 0.5, pull: w, splash: w }, { count: n - 1 }));
const PRISM = steps([2, 3, 4, 5, 6, 7, 9], n => `${n} beams`, n => gun('lance-laser', { dps: 0.55 }, { beams: n - 1 }));
const FROST = steps([1, 2, 3, 4, 5, 6, 8], n => `${many(n, 'cold beam')}`, n => both(hook('shatter', { bonus: 0.25 }), gun('cryo-beam', {}, { beams: n - 1 })));
const SAW = steps([[1, 1.1], [1, 1.35], [1, 1.6], [1, 1.9], [1, 2.2], [2, 2], [2, 2.4]] as Seven<Pair>, ([n, w]) => `${many(n, 'saw')}, ${Math.round(46 * w)} wide`,
  ([n, w]) => gun('buzz-blade', { damage: 1.3, width: w, cooldown: 1.2 }, { count: n - 1 }));
const FORTRESS = steps([[0.3, 20], [0.5, 35], [0.75, 50], [1, 80], [1.3, 110], [1.6, 150], [2, 200]] as Seven<Pair>, ([p, hp]) => `Wall guns are ${Math.round(p * 100)}% stronger, +${hp} city health`,
  ([p, hp]) => both(stat('turret-power', p), flat('base-hp', hp)));
const VOLCANO = steps([[1, 44], [1, 56], [1, 70], [1, 90], [2, 90], [2, 108], [3, 120]] as Seven<Pair>, ([n, w]) => `${many(n, 'burning rock')}, ${w} wide, with a huge blast`,
  ([n, w]) => gun('siege-rocket', { splash: 1.4 }, { roll: w, shove: 40 + w / 3, count: n - 1, burnDps: 14, burnTicks: 40 }));
const COMET = joined(LASER, FIRE), DOOMCALLER = joined(BLADE, GRAVITY), STORMCALLER = joined(SWARM, LIGHTNING), AURORA = joined(PRISM, FROST), STRONGHOLD = joined(SAW, FORTRESS);

/** Six sets. A weapon of a set makes Rusty fight like it, and 2 or 4 pieces of armour of a set pay a bonus. */
export const SET_DEFS: readonly SetDef[] = [
  { id: 'rook', name: 'Rook', text: 'Huge blasts from a walking castle', shot: 'rocket', weapons: ['seeker-missiles', 'siege-rocket', 'arc-coil', 'gravity-charge'], pack: 'siege-rocket', bonuses: [
    { pieces: 2, text: 'Every blast is 25% wider', effect: stat('splash-radius', 0.25) },
    { pieces: 4, text: '+50% boss damage and +25% to all damage', effect: stat('boss-damage', 0.5), share: SHARE }], builds: [
    { name: 'Rocket', gun: 'Siege Rocket', text: 'One rocket with a wide blast. It grows into a giant', swap: true, steps: ROCKET, shape: 2 },
    { name: 'Boulder', gun: 'Boulder Thrower', text: 'A rock that rolls through everything, throws machines back and bounces off the sides', swap: true, steps: BOULDER, shape: 1 },
    { name: 'Volcano', gun: 'Volcano', text: 'Burning rocks with a huge blast roll through everything', swap: true, steps: VOLCANO, shape: 2 }] },
  { id: 'juno', name: 'Juno', text: 'Fires fast and burns what comes close', shot: 'beam', weapons: ['lance-laser', 'scorch-jet', 'cryo-beam', 'gravity-charge'], pack: 'scorch-jet', bonuses: [
    { pieces: 2, text: 'All weapons fire 20% faster', effect: stat('fire-rate', 0.2) },
    { pieces: 4, text: '+35% red damage and +25% to all damage', effect: stat('damage-red', 0.35), share: SHARE }], builds: [
    { name: 'Laser', gun: 'Lance Laser', text: 'One beam that heats up and goes through machines', steps: LASER, shape: 1 },
    { name: 'Fire', gun: 'Flame Jet', text: 'A flamethrower that reaches farther and farther', swap: true, steps: FIRE, shape: 2 },
    { name: 'Comet', gun: 'Comet', text: 'A piercing beam, and a flamethrower beside it', steps: COMET, shape: 2 }] },
  { id: 'nix', name: 'Nix', text: 'One more card to choose from, and black holes', shot: 'disc', weapons: ['buzz-blade', 'gravity-charge', 'rail-driver', 'arc-coil'], pack: 'gravity-charge', bonuses: [
    { pieces: 2, text: 'Finishes machines below 10% health', effect: hook('execute', { share: 0.1 }) },
    { pieces: 4, text: '2 more cards at the start and +25% to all damage', effect: flat('start-picks', 2), share: SHARE }], builds: [
    { name: 'Blade', gun: 'Blade Thrower', text: 'Blades that fly out and come back, more of them with every tier', steps: BLADE, shape: 1 },
    { name: 'Gravity', gun: 'Void Caster', text: 'Black holes that swallow crowds', swap: true, steps: GRAVITY, shape: 2 },
    { name: 'Doomcaller', gun: 'Doomcaller', text: 'Many blades, and black holes that pull the crowd into them', steps: DOOMCALLER, shape: 2 }] },
  { id: 'hive', name: 'Hive', text: 'A cloud of missiles, and lightning', shot: 'rocket', weapons: ['seeker-missiles', 'arc-coil', 'gravity-charge', 'siege-rocket'], pack: 'arc-coil', bonuses: [
    { pieces: 2, text: 'A drone flies along and fires missiles', effect: hook('escort', { every: 60, count: 1, seconds: 0.35 }) },
    { pieces: 4, text: '2 more drones and +25% to all damage', effect: hook('escort', { every: 60, count: 2, seconds: 0.35 }), share: SHARE }], builds: [
    { name: 'Swarm', gun: 'Swarm Launcher', text: 'Missiles that fan out, turn in and each hunt their own machine', steps: SWARM, shape: 1 },
    { name: 'Lightning', gun: 'Lightning Coil', text: 'Lightning that jumps from machine to machine', swap: true, steps: LIGHTNING, shape: 2 },
    { name: 'Stormcaller', gun: 'Stormcaller', text: 'A swarm of missiles, and lightning that jumps', steps: STORMCALLER, shape: 2 }] },
  { id: 'isla', name: 'Isla', text: 'Slows everything, and slowed machines break', shot: 'beam', weapons: ['lance-laser', 'cryo-beam', 'arc-coil', 'gravity-charge'], pack: 'cryo-beam', bonuses: [
    { pieces: 2, text: 'Slowed enemies take 25% more damage', effect: hook('shatter', { bonus: 0.25 }) },
    { pieces: 4, text: 'Slows last 50% longer and +25% to all damage', effect: stat('slow-time', 0.5), share: SHARE }], builds: [
    { name: 'Prism', gun: 'Prism Splitter', text: 'A crystal splits the laser into more and more beams', steps: PRISM, shape: 2 },
    { name: 'Frost', gun: 'Frost Lamp', text: 'A freezing lamp. Slowed machines take 25% more damage', swap: true, steps: FROST, shape: 1 },
    { name: 'Aurora', gun: 'Aurora', text: 'A fan of beams, and a freezing lamp. Slowed machines take 25% more damage', steps: AURORA, shape: 2 }] },
  { id: 'bram', name: 'Bram', text: 'A tougher city, and a forge flame', shot: 'disc', weapons: ['buzz-blade', 'scorch-jet', 'shield-pylon', 'gravity-charge'], pack: 'rail-driver', bonuses: [
    { pieces: 2, text: 'Wall guns are 30% stronger, and +60 city health', effect: both(stat('turret-power', 0.3), flat('base-hp', 60)) },
    { pieces: 4, text: 'Wall guns are 50% stronger and +25% to all damage', effect: stat('turret-power', 0.5), share: SHARE }], builds: [
    { name: 'Saw', gun: 'Great Saw', text: 'A huge saw that flies out and comes back', steps: SAW, shape: 2 },
    { name: 'Fortress', gun: 'Wall Hammer', text: 'Makes the wall guns much stronger, and the city tougher', steps: FORTRESS, shape: 1 },
    { name: 'Stronghold', gun: 'Stronghold', text: 'A huge saw, strong wall guns and a tough city', steps: STRONGHOLD, shape: 2 }] },
];
/** Strength of the main gun by weapon and tier. Measured with simulated runs on the stages where each tier is worn, so that all twelve weapons are equally strong and the choice is a matter of taste. Special weapons are stronger on purpose, and start at tier A. */
export const EVEN: Readonly<Record<SetId, readonly [Seven<number>, Seven<number>, Seven<number>]>> = {
  rook: [[1.27, 1.66, 1.57, 1.75, 1.03, 0.76, 1.19], [0.89, 1.16, 1.18, 1.27, 1.75, 1.65, 2.92], [1, 1, 1, 1.32, 1.63, 1.19, 1.93]],
  juno: [[0.89, 1.09, 1.3, 1.46, 1.7, 1.11, 1.95], [0.41, 0.47, 0.41, 0.71, 0.84, 0.73, 1.12], [1, 1, 1, 0.93, 1.12, 0.9, 1.11]],
  nix: [[3.07, 3.4, 2.88, 3.77, 3.14, 5.47, 8.47], [4.38, 2.86, 1.87, 2.55, 3.33, 2.61, 3.23], [1, 1, 1, 3.12, 2.26, 2.22, 3]],
  hive: [[0.67, 0.68, 1.4, 1.6, 1.13, 1.28, 3.74], [0.47, 0.49, 0.74, 0.85, 0.75, 0.99, 1.86], [1, 1, 1, 1.13, 1.68, 2.13, 3.82]],
  isla: [[0.83, 1.13, 1.65, 1.56, 2.11, 2.1, 4.17], [0.52, 0.53, 0.41, 0.62, 0.9, 1.26, 2.32], [1, 1, 1, 1.09, 1.41, 1.86, 2.17]],
  bram: [[1.26, 0.82, 0.64, 0.54, 1.11, 1.62, 6.76], [1.31, 0.88, 0.65, 0.53, 0.89, 2.26, 7.52], [1, 1, 1, 1.33, 1.48, 2.66, 4.21]],
};
/** Strength of the backpack's weapon, by set, and of the third weapon. Nix’s own weapons are light, and a full rail gun beside them would make them look like toys. */
export const PACK_POWER: Readonly<Record<SetId, number>> = { rook: 0.82, juno: 0.95, nix: 1.13, hive: 1.12, isla: 1.02, bram: 0.72 };
export const THIRD_POWER: Partial<Readonly<Record<SetId, number>>> = { nix: 0.35 };
/** What a backpack brings if Rusty holds its weapon already. */
export const SPARE_PACK: readonly WeaponId[] = ['seeker-missiles', 'rail-driver'];
/** The first real weapon is one of these. */
export const FIRST_GUNS: readonly GunId[] = ['rook-0', 'juno-0', 'nix-0'];
/** Twelve weapons. A boss gives his up the first time he is beaten. Who has had it already gets a chest instead. */
export const GUN_STAGES: Readonly<Partial<Record<StageId, GunId>>> = {
  1: 'hive-0', 2: 'nix-0', 3: 'juno-1', 4: 'hive-1', 5: 'isla-1', 6: 'nix-1', 7: 'juno-0', 8: 'bram-0', 9: 'isla-0', 10: 'rook-0', 12: 'rook-1', 15: 'bram-1',
};
export const gunId = (set: SetId, build: GunBuild): GunId => `${set}-${build}`;
export const gunParts = (gun: GunId): readonly [SetId, GunBuild] => [gun.slice(0, -2) as SetId, Number(gun.at(-1)) as GunBuild];
/** Both weapons of a set, from this tier on, merge into its special weapon. In the power number its second half counts this much. */
export const SPECIAL_FROM: ItemTier = 4;
export const SPECIAL_WORTH = 1.5;
/** The four pieces of armour of a set, with any weapon and backpack, build a small robot that flies beside Rusty. `tiers`: what all six need for each rank. It brings the first weapon of its set that Rusty does not carry, at this strength, and every rank of every helper adds a share to all damage for good. */
export const HERO = { tiers: [3, 4, 5, 6, 7], power: [0.35, 0.5, 0.7, 0.85, 1], share: 0.04 } as const;
/** Rusty grows with his weapon: the first time he holds one of a tier, he takes that form for good. */
export const FORMS: readonly FormDef[] = [
  { name: 'Scrap Rusty', needs: 1, text: 'Built from what was lying around', effect: null, share: 0 },
  { name: 'Tin Rusty', needs: 2, text: '+10% to all damage and +40 city health', effect: flat('base-hp', 40), share: 0.1 },
  { name: 'Iron Rusty', needs: 3, text: '+10% to all damage and 1 more reroll each run', effect: flat('rerolls', 1), share: 0.1 },
  { name: 'Steel Rusty', needs: 4, text: '+10% to all damage and 1 more card at the start', effect: flat('start-picks', 1), share: 0.1 },
  { name: 'Golden Rusty', needs: 5, text: '+15% to all damage and +50% Power Shot damage', effect: stat('power-damage', 0.5), share: 0.15 },
  { name: 'Blazing Rusty', needs: 6, text: '+15% to all damage, and all weapons fire 15% faster', effect: stat('fire-rate', 0.15), share: 0.15 },
  { name: 'Prism Rusty', needs: 7, text: '+25% to all damage and 2 more cards at the start', effect: flat('start-picks', 2), share: 0.25 },
];
/** Two sets share each main gun. The first takes the first way at every trait, the second the other, so they never play alike. */
const SECOND: ReadonlySet<SetId> = new Set(['hive', 'isla', 'bram']);

/** One bonus that grows. `values` by tier, `text` and `effect` read one of them. */
const focus = <T>(word: string, values: Seven<T>, text: (v: T) => string, effect: (v: T) => CardEffect): Focus =>
  ({ word, text: values.map(text) as unknown as Seven<string>, effect: values.map(effect) as unknown as Seven<CardEffect> });
const share = (n: number) => `${Math.round(n * 100)}%`;

/** What each of the twelve weapons is good at. */
const GUN_FOCUS: Readonly<Record<SetId, readonly [Focus, Focus]>> = {
  rook: [
    focus('Blast', [0.05, 0.1, 0.15, 0.2, 0.27, 0.35, 0.45], n => `Blasts are ${share(n)} wider`, n => stat('splash-radius', n)),
    focus('Bosses', [0.1, 0.2, 0.3, 0.45, 0.6, 0.8, 1.1], n => `+${share(n)} damage to bosses`, n => stat('boss-damage', n))],
  juno: [
    focus('Heat', [1.05, 1.1, 1.15, 1.2, 1.27, 1.35, 1.45], n => `The beam gets ${share(n - 1)} hotter on one target`, n => gun('lance-laser', { rampMax: n })),
    focus('Burn', [0.05, 0.08, 0.12, 0.16, 0.2, 0.26, 0.34], n => `Burning machines take ${share(n)} more damage`, n => hook('kindling', { bonus: n }))],
  nix: [
    focus('Speed', [0.04, 0.08, 0.12, 0.16, 0.21, 0.27, 0.35], n => `Weapons fire ${share(n)} faster`, n => stat('fire-rate', n)),
    focus('Pull', [1.06, 1.12, 1.18, 1.25, 1.33, 1.42, 1.55], n => `Black holes are ${share(n - 1)} wider`, n => gun('gravity-charge', { splash: n, pull: n }))],
  hive: [
    focus('Power Shot', [0.1, 0.2, 0.35, 0.5, 0.75, 1.1, 1.6], n => `Power Shots hit ${share(n)} harder`, n => stat('power-damage', n)),
    focus('Chain', [1.06, 1.12, 1.18, 1.25, 1.33, 1.42, 1.55], n => `Lightning jumps ${share(n - 1)} farther`, n => gun('arc-coil', { jumpRange: n }))],
  isla: [
    focus('Target', [0.08, 0.14, 0.2, 0.28, 0.38, 0.5, 0.7], n => `The gun’s target takes ${share(n)} more damage`, n => stat('lock-bonus', n / TUNING.lock.bonus)),
    focus('Slow', [0.1, 0.2, 0.3, 0.4, 0.5, 0.65, 0.8], n => `Slows last ${share(n)} longer`, n => stat('slow-time', n))],
  bram: [
    focus('Width', [1.05, 1.1, 1.15, 1.2, 1.27, 1.35, 1.45], n => `The saw is ${share(n - 1)} wider`, n => gun('buzz-blade', { width: n })),
    focus('Walls', [0.08, 0.15, 0.22, 0.3, 0.42, 0.56, 0.75], n => `Wall guns are ${share(n)} stronger`, n => stat('turret-power', n))],
};
/** A special weapon has what both of its parents are good at. */
const pair = ([a, b]: readonly [Focus, Focus]): Focus => ({
  word: `${a.word} + ${b.word}`,
  text: a.text.map((t, i) => `${t}. ${b.text[i]!}`) as unknown as Seven<string>,
  effect: a.effect.map((e, i) => both(e, b.effect[i]!)) as unknown as Seven<CardEffect>,
});

/** Armour that does more with this weapon than with another. Only a hint in the menus. */
const FITS: Readonly<Record<SetId, readonly [readonly ItemKind[], readonly ItemKind[]]>> = {
  rook: [['rook-glove', 'hive-core', 'nix-helmet'], ['rook-glove', 'bram-helmet', 'juno-armour']],
  juno: [['bram-helmet', 'isla-glove', 'nix-glove'], ['juno-armour', 'nix-glove', 'isla-helmet']],
  nix: [['nix-helmet', 'nix-core', 'isla-glove'], ['isla-core', 'nix-core', 'isla-glove']],
  hive: [['hive-core', 'juno-core', 'bram-core'], ['nix-core', 'isla-core', 'hive-helmet']],
  isla: [['bram-helmet', 'isla-glove', 'isla-core'], ['isla-glove', 'isla-helmet', 'nix-glove']],
  bram: [['nix-helmet', 'nix-core', 'bram-core'], ['bram-armour', 'hive-glove', 'isla-armour']],
};
export function fitsWith(gun: GunId): readonly ItemKind[] {
  const [set, build] = gunParts(gun), own = FITS[set];
  return build === 2 ? [...new Set([...own[0], ...own[1]])] : own[build];
}

/** The main gun of a weapon. */
export const gunWeapon = (set: SetId, build: GunBuild): WeaponId => { const { weapons, builds } = SET_DEFS.find((d) => d.id === set)!; return weapons[builds[build].swap ? 1 : 0]; };

/** What Rusty carries beside his main gun: the weapon in the backpack, and the third. Nothing twice. The second half of a special weapon counts as its third weapon, and joins at once. */
export function carried(gun: { readonly set: SetId; readonly build: GunBuild; readonly tier: ItemTier } | null, pack: SetId | null): readonly [pack: WeaponId | null, third: WeaponId | null] {
  const main: WeaponId = gun ? gunWeapon(gun.set, gun.build) : 'popgun', taken: (WeaponId | null)[] = [main];
  const free = (...ids: readonly WeaponId[]) => { const id = ids.find((w) => !taken.includes(w)) ?? null; taken.push(id); return id; };
  const special = gun?.build === 2, [first, second, ...late] = gun ? SET_DEFS.find((d) => d.id === gun.set)!.weapons : [];
  const twin = special ? free(first!, second!, ...late) : null;
  const back = pack && free(SET_DEFS.find((d) => d.id === pack)!.pack, ...SPARE_PACK);
  return [back, special ? twin : gun && gun.tier >= GUN_AT.third ? free(...late) : null];
}

function gunPerks(set: SetDef, build: GunBuild): readonly ItemPerk[] {
  const { skill, passive } = ROBOTS.find((r) => r.id === set.id)!, main = gunWeapon(set.id, build), way = SECOND.has(set.id) ? 1 : 0;
  const trait = (tier: ItemTier, i: number): ItemPerk => { const { text, effect } = TRAITS[main][i]!.options[way]; return { tier, text, effect }; };
  const better = (i: 0 | 1 | 2): ItemPerk => ({ tier: skill!.upgrades[i].tier, text: `${skill!.name}: ${skill!.upgrades[i].text.toLowerCase()}` });
  const third = WEAPONS.find((w) => w.id === set.weapons[2])!.name;
  return [
    { tier: 1, text: passive.text }, { tier: 1, text: `Skill: ${skill!.name}. ${skill!.text}` },
    trait(2, 0), better(0), trait(3, 1), better(1), better(2),
    build === 2 ? { tier: SPECIAL_FROM, text: `${WEAPONS.find((w) => w.id === carried({ set: set.id, build, tier: SPECIAL_FROM }, null)[1])!.name} fires beside it` } : { tier: 5, text: `${third} joins as a third weapon` }, trait(5, 2),
    trait(6, 3), { tier: 6, text: `${skill!.name} can be stored twice` },
    { tier: 7, text: 'The third weapon starts every run at rank 2' }, { tier: 7, text: '+25% to all damage', share: SHARE },
  ];
}
function packItem(set: SetDef, weapon = set.pack): readonly [string, Focus, readonly ItemPerk[]] {
  const way = SECOND.has(set.id) ? 1 : 0, { name } = WEAPONS.find((w) => w.id === weapon)!;
  return [`${set.name} Pack`,
    focus(name, [1, 1.1, 1.2, 1.35, 1.5, 1.9, 3], n => n === 1 ? `Brings the ${name}` : `Brings the ${name}, ${share(n - 1)} stronger`, n => gun(weapon, { power: n })),
    [0, 1, 2, 3].map((i) => { const { text, effect } = TRAITS[weapon][i]!.options[way]; return { tier: (i + 2) as ItemTier, text: `${name}: ${text.toLowerCase()}`, effect }; })];
}

type Armour = Exclude<ItemSlot, 'gun' | 'pack'>;
type Triple = readonly [number, number, number];
/** 24 pieces of armour. Each does one thing, from tier D on. */
const ARMOUR: Readonly<Record<SetId, Readonly<Record<Armour, readonly [string, Focus]>>>> = {
  rook: {
    armour: ['Castle Plate', focus('Second life', [10, 15, 20, 35, 60, 95, 140], n => `Survive one deadly hit a run with ${n} health`, n => hook('spare-heart', { hp: n }))],
    core: ['Keep Furnace', focus('Pulse', [[12, 600], [18, 540], [25, 480], [40, 420], [60, 360], [90, 330], [130, 300]] as Seven<Pair>, ([, t]) => `A pulse hits everything every ${t / 60} s`, ([damage, every]) => hook('pressure-valve', { damage, every }))],
    helmet: ['Battlement', focus('Size', [0.1, 0.17, 0.25, 0.37, 0.5, 0.72, 1], n => `Power Shots are ${share(n)} wider`, n => stat('power-size', n))],
    glove: ['Stone Fist', focus('Bosses', [0.1, 0.2, 0.3, 0.5, 0.7, 1.05, 1.5], n => `+${share(n)} damage to bosses`, n => stat('boss-damage', n))],
  },
  juno: {
    armour: ['Bumper', focus('Push', [[80, 780], [100, 690], [120, 600], [150, 480], [180, 360], [220, 300], [260, 240]] as Seven<Pair>, ([, t]) => `City hits throw machines back, every ${t / 60} s`, ([distance, cooldown]) => hook('repulse', { distance, cooldown }))],
    core: ['Turbo', focus('Opening', [[3, 7], [4, 8], [6, 10], [10, 13], [14, 16], [19, 21], [24, 26]] as Seven<Pair>, ([n]) => `Every wave opens with ${n} missiles`, ([missiles, damage]) => hook('opening-salvo', { missiles, damage }))],
    helmet: ['Racing Goggles', focus('Rush', [[1.12, 90], [1.2, 120], [1.3, 120], [1.45, 150], [1.6, 150], [1.8, 180], [2, 180]] as Seven<Pair>, ([n, t]) => `Golden shots speed up weapons ${share(n - 1)} for ${t / 60} s`, ([rate, ticks]) => hook('power-rush', { rate, ticks }))],
    glove: ['Pit Glove', focus('Luck', [[1, 0, 0], [2, 0, 0], [3, 0, 0], [2, 1, 0], [3, 1, 0], [3, 1, 1], [4, 1, 2]] as Seven<Triple>,
      ([r, o, p]) => [`${r} more reroll${r > 1 ? 's' : ''}`, ...(o ? ['1 more card to choose from'] : []), ...(p ? [`${p} more at the start`] : [])].join(', '),
      ([r, o, p]) => both(flat('rerolls', r), ...(o ? [flat('offers', o)] : []), ...(p ? [flat('start-picks', p)] : [])))],
  },
  nix: {
    armour: ['Shadow Cloak', focus('Rage', [[0.2, 1.2], [0.25, 1.35], [0.3, 1.5], [0.35, 1.75], [0.4, 2], [0.45, 2.25], [0.5, 2.5]] as Seven<Pair>, ([b, m]) => `Below ${share(b)} city health, +${share(m - 1)} damage`, ([below, multiplier]) => hook('last-stand', { below, multiplier }))],
    core: ['Stolen Heart', focus('Energy', [[40, 5], [32, 5], [25, 6], [20, 7], [15, 8], [12, 9], [10, 10]] as Seven<Pair>, ([k, e]) => `Every ${k} kills give ${e} energy`, ([every, energy]) => hook('salvage', { every, energy }))],
    helmet: ['Hood', focus('Critical', [[20, 4], [17, 5], [14, 6], [11, 7], [9, 8], [7, 9], [6, 10]] as Seven<Pair>, ([n, m]) => `Every ${n}th shot hits ${m} times as hard`, ([every, multiplier]) => hook('tenth-shot', { every, multiplier }))],
    glove: ['Claws', focus('Finish', [0.03, 0.05, 0.08, 0.12, 0.16, 0.2, 0.25], n => `Finishes machines below ${share(n)} health`, n => hook('execute', { share: n }))],
  },
  hive: {
    armour: ['Honeycomb', focus('Revenge', [[4, 8, 480], [6, 10, 420], [8, 12, 360], [12, 15, 300], [16, 18, 240], [22, 23, 210], [28, 28, 180]] as Seven<Triple>, ([n, , t]) => `City hits fire ${n} missiles, every ${t / 60} s`, ([missiles, damage, cooldown]) => hook('counterweight', { missiles, damage, cooldown }))],
    core: ['Queen Cell', focus('Drones', [[25, 14], [20, 17], [15, 20], [11, 25], [8, 30], [6, 38], [5, 48]] as Seven<Pair>, ([n]) => `Every ${n}th kill sends out a drone`, ([every, damage]) => hook('hunter', { every, damage }))],
    helmet: ['Antennas', focus('Fan', [0.08, 0.14, 0.2, 0.32, 0.45, 0.62, 0.8], n => `Power Shots fire 2 more to the sides, at ${share(n)}`, n => hook('power-fan', { spread: 0.24, share: n }))],
    glove: ['Worker Bee', focus('Repair', [2, 3, 5, 9, 14, 20, 28], n => `The first hit of a wave repairs ${n}`, n => hook('emergency-weld', { heal: n }))],
  },
  isla: {
    armour: ['Frost Mantle', focus('Shield', [0.03, 0.045, 0.06, 0.09, 0.13, 0.17, 0.22], n => `Every wave starts with a shield, ${Math.round(n * 1000) / 10}% of city health`, n => hook('guard', { share: n }))],
    core: ['Ice Core', focus('Stun', [[70, 45], [55, 60], [45, 60], [36, 75], [30, 90], [25, 105], [20, 120]] as Seven<Pair>, ([k, t]) => `Every ${k} kills stun everything for ${t / 60} s`, ([every, ticks]) => hook('blackout', { every, ticks }))],
    helmet: ['Ice Crown', focus('Freeze', [18, 30, 42, 66, 90, 120, 150], t => `Power Shots freeze what they hit for ${t / 60} s`, ticks => hook('power-freeze', { ticks }))],
    glove: ['Ice Mitten', focus('Shatter', [0.05, 0.1, 0.15, 0.25, 0.35, 0.5, 0.7], n => `Slowed machines take ${share(n)} more damage`, n => hook('shatter', { bonus: n }))],
  },
  bram: {
    armour: ['Forge Apron', focus('Walls', [0.08, 0.16, 0.25, 0.42, 0.6, 0.8, 1], n => `Wall guns are ${share(n)} stronger`, n => stat('turret-power', n))],
    core: ['Smelter', focus('Missiles', [[2, 8, 360], [3, 9, 330], [4, 10, 300], [6, 12, 270], [8, 14, 240], [11, 18, 210], [14, 22, 180]] as Seven<Triple>, ([n, , t]) => `${n} missiles at the gun’s target every ${t / 60} s`, ([missiles, damage, cooldown]) => hook('reserve-rack', { missiles, damage, cooldown }))],
    helmet: ['Welding Mask', focus('Pierce', [0.02, 0.04, 0.0625, 0.1, 0.15, 0.22, 0.3], n => `The gun’s target loses its armour and takes ${share(n)} more damage`, n => both(hook('armour-break', {}), stat('lock-bonus', n / TUNING.lock.bonus)))],
    glove: ['Smith’s Hammer', focus('Bombs', [2, 3, 4, 6, 9, 12, 16], n => `Every bomb shot down repairs ${n}`, n => hook('bomb-heal', { heal: n }))],
  },
};
/** 48 kinds of items: for each of the six sets two weapons, a special one, a backpack and four pieces of armour. */
export const ITEMS: readonly ItemDef[] = SET_DEFS.flatMap((set): ItemDef[] => {
  const own = GUN_FOCUS[set.id], [name, bonus, perks] = packItem(set);
  return [
    ...([0, 1, 2] as const).map((build): ItemDef => ({ kind: gunId(set.id, build), set: set.id, slot: 'gun', build, name: set.builds[build].gun, focus: build === 2 ? pair(own) : own[build], perks: gunPerks(set, build) })),
    { kind: `${set.id}-pack`, set: set.id, slot: 'pack', build: null, name, focus: bonus, perks },
    ...(['armour', 'core', 'helmet', 'glove'] as const).map((slot): ItemDef => ({ kind: `${set.id}-${slot}`, set: set.id, slot, build: null, name: ARMOUR[set.id][slot][0], focus: ARMOUR[set.id][slot][1], perks: [] })),
  ];
});
/** What an item does in his hands. A backpack whose gun he already holds brings another one, and then all it does is for that one. */
export function fitted<T extends Pick<ItemDef, 'slot' | 'set' | 'focus' | 'perks'>>(item: T, pack: WeaponId | null): T {
  const set = SET_DEFS.find((d) => d.id === item.set)!;
  if (item.slot !== 'pack' || !pack || pack === set.pack) return item;
  const [, focus, perks] = packItem(set, pack);
  return { ...item, focus, perks };
}
/** The mark in a save that he has seen a kind of item, and that he keeps both halves of a special weapon. */
export const seenItem = (kind: ItemKind): string => /-[012]$/.test(kind) ? `gun-${kind}` : `item-${kind}`;
export const keepsBoth = (set: SetId, tier: ItemTier): string => `kept-${set}-${tier}`;
export const itemKey = (kind: ItemKind, tier: ItemTier): ItemKey => `${kind}:${tier}`;
/** A special weapon starts at tier A. */
export const tiersOf = ({ build }: ItemDef): readonly ItemTier[] => ([1, 2, 3, 4, 5, 6, 7] as const).filter((t) => build !== 2 || t >= SPECIAL_FROM);

export interface CrateDef { readonly id: CrateId; readonly name: string; readonly pieces: number; /** By chest level. */ readonly cost: readonly number[]; /** By chest level: chance of each tier, in percent. Shown to the player. */ readonly odds: readonly Seven<number>[]; readonly pity: number | null }
/** A prime chest always holds one weapon. A weapon is the one in his hands this often, in percent, because copies make it grow. */
export const CHEST_GUN = { sure: 'prime', held: 35 } as const;
/** Chests get better with every five stages won, so that a merge late in the game needs no hundreds of small pieces. */
export const CHEST_STAGES = 5;
export const chestLevel = (stagesWon: number): number => Math.min(CRATES.prime.odds.length - 1, Math.floor(stagesWon / CHEST_STAGES));
/** Earned by playing. The coin price is there for spare coins. Odds are always on screen. */
export const CRATES: Readonly<Record<CrateId, CrateDef>> = {
  salvage: { id: 'salvage', name: 'Salvage chest', pieces: 2, cost: [90, 150, 230, 330, 450, 600], odds: [
    [92, 8, 0, 0, 0, 0, 0], [82, 17, 1, 0, 0, 0, 0], [62, 32, 6, 0, 0, 0, 0], [38, 44, 17, 1, 0, 0, 0], [10, 48, 35, 7, 0, 0, 0], [0, 25, 50, 22, 3, 0, 0]], pity: null },
  prime: { id: 'prime', name: 'Prime chest', pieces: 3, cost: [300, 500, 750, 1050, 1400, 1900], odds: [
    [45, 50, 5, 0, 0, 0, 0], [20, 62, 17, 1, 0, 0, 0], [0, 58, 36, 6, 0, 0, 0], [0, 30, 50, 18, 2, 0, 0], [0, 0, 52, 38, 10, 0, 0], [0, 0, 24, 48, 24, 4, 0]], pity: 10 },
};
/** After `pity` prime chests without one, the next holds a piece of this tier, by chest level. */
export const SURE: readonly ItemTier[] = [3, 4, 5, 5, 6, 6];
/** Every stage pays a chest the first time the player gets this far. */
export const MILESTONES: readonly { readonly wave: number; readonly crate: CrateId }[] = [
  { wave: 3, crate: 'salvage' }, { wave: 7, crate: 'salvage' }, { wave: 11, crate: 'salvage' }, { wave: 15, crate: 'prime' },
];

/** What machines drop, by stage: chance of each tier, in percent. The last line that fits counts. */
const DROPS: readonly (readonly [from: StageId, odds: Seven<number>])[] = [
  [1, [95, 5, 0, 0, 0, 0, 0]], [4, [85, 14, 1, 0, 0, 0, 0]], [8, [70, 26, 4, 0, 0, 0, 0]], [11, [50, 38, 11, 1, 0, 0, 0]],
  [16, [30, 44, 22, 4, 0, 0, 0]], [21, [8, 45, 37, 9, 1, 0, 0]], [26, [0, 25, 48, 23, 4, 0, 0]],
];
export const dropOdds = (stage: StageId): Seven<number> => DROPS.filter(([from]) => stage >= from).at(-1)![1];
/** Loose pieces of a run: one for this many waves, one for each elite up to a limit, and one from the boss of a won stage that is a tier better. `hunt` is how many of a hundred pieces belong to the set of the stage. */
export const LOOT = { wavesPerPiece: 7, fromElites: 1, bossBetter: 1, bossBest: 5, hunt: 50 } as const;
/** The set a stage drops more often than any other. */
export const huntOf = (stage: StageId): SetId => SETS[(stage - 1) % SETS.length]!;
