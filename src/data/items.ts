import type { CardEffect, FormDef, ItemDef, ItemPerk, SetDef, SlotDef, StatId, WayDef } from '../contracts/content';
import { SETS, SLOTS, type CrateId, type GunId, type ItemKey, type ItemSlot, type ItemTier, type SetId, type StageId, type WeaponId } from '../contracts/ids';
import { ROBOTS } from './robots';
import { TRAITS } from './traits';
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
  { slot: 'core', name: 'Core', stat: 'Energy', text: 'More card picks, and a faster suit skill', step: '+3%', perLevel: both(stat('energy', 0.03), stat('skill-rate', 0.03)),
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

/** From these tiers of the weapon on: its skill, a third weapon, two uses of the skill, and that third weapon at rank 2 from the first wave. */
export const GUN_AT = { skill: 1, third: 5, skillTwice: 6, headStart: 7 } as const;
/** A share of all damage the player has, so it is what it says at any level. */
const SHARE = 0.25;

/** Six sets. A weapon of a set makes Rusty fight like it, and 2 or 4 pieces of gear of a set pay a bonus. `weapons`: main gun, the one in the backpack, and the third, or the last one if that is already carried. */
export const SET_DEFS: readonly SetDef[] = [
  { id: 'rook', name: 'Rook', text: 'Huge blasts from a walking castle', shot: 'rocket', weapons: ['seeker-missiles', 'siege-rocket', 'arc-coil', 'gravity-charge'], bonuses: [
    { pieces: 2, text: 'Every blast is 25% wider', effect: stat('splash-radius', 0.25) },
    { pieces: 4, text: '+50% boss damage and +25% to all damage', effect: stat('boss-damage', 0.5), share: SHARE }], builds: [
    { name: 'Rocket', gun: 'Siege Rocket', finals: ['Sunlance', 'Ironfang'], text: 'One giant rocket becomes the main gun. Its blast is 40% wider', swap: true, effect: gun('siege-rocket', { splash: 1.4 }), shape: 2 },
    { name: 'Boulder', gun: 'Boulder Thrower', finals: ['Volcano', 'Earthsplitter'], text: 'Fires a rock that rolls through everything and throws machines back', swap: true, effect: gun('siege-rocket', {}, { roll: 96, shove: 70 }), shape: 1 }] },
  { id: 'juno', name: 'Juno', text: 'Fires fast and burns what comes close', shot: 'beam', weapons: ['lance-laser', 'scorch-jet', 'cryo-beam', 'gravity-charge'], bonuses: [
    { pieces: 2, text: 'All weapons fire 20% faster', effect: stat('fire-rate', 0.2) },
    { pieces: 4, text: '+35% red damage and +25% to all damage', effect: stat('damage-red', 0.35), share: SHARE }], builds: [
    { name: 'Laser', gun: 'Lance Laser', finals: ['Comet', 'Razorwind'], text: 'One beam goes through 2 more machines and heats up twice as fast', effect: gun('lance-laser', { rampTicks: 0.5 }, { pierce: 2 }), shape: 1 },
    { name: 'Fire', gun: 'Flame Jet', finals: ['Meteor', 'Wildfire'], text: 'A flamethrower becomes the main gun and reaches twice as far', swap: true, effect: gun('scorch-jet', {}, { far: 330 }), shape: 2 }] },
  { id: 'nix', name: 'Nix', text: 'One more card to choose from, and black holes', shot: 'disc', weapons: ['buzz-blade', 'gravity-charge', 'rail-driver', 'arc-coil'], bonuses: [
    { pieces: 2, text: 'Finishes machines below 10% health', effect: hook('execute', { share: 0.1 }) },
    { pieces: 4, text: '2 more cards at the start and +25% to all damage', effect: flat('start-picks', 2), share: SHARE }], builds: [
    { name: 'Blade', gun: 'Blade Thrower', finals: ['Night Hunter', 'Shadowflame'], text: 'One more blade per throw, each 80% as strong', effect: gun('buzz-blade', { damage: 0.8 }, { count: 1 }), shape: 1 },
    { name: 'Gravity', gun: 'Void Caster', finals: ['Doomcaller', 'Eclipse'], text: 'Black holes become the main gun, twice as often, and swallow crowds', swap: true, effect: gun('gravity-charge', { cooldown: 0.5, pull: 1.3 }), shape: 2 }] },
  { id: 'hive', name: 'Hive', text: 'A cloud of missiles, and lightning', shot: 'rocket', weapons: ['seeker-missiles', 'arc-coil', 'gravity-charge', 'siege-rocket'], bonuses: [
    { pieces: 2, text: 'A drone flies along and fires missiles', effect: hook('escort', { every: 60, count: 1, seconds: 0.35 }) },
    { pieces: 4, text: '2 more drones and +25% to all damage', effect: hook('escort', { every: 60, count: 2, seconds: 0.35 }), share: SHARE }], builds: [
    { name: 'Swarm', gun: 'Swarm Launcher', finals: ['Firefly', 'Hornet'], text: 'Twice the missiles, each 58% as strong', effect: gun('seeker-missiles', { count: 2, damage: 0.58, miniDamage: 0.58 }), shape: 1 },
    { name: 'Lightning', gun: 'Lightning Coil', finals: ['Thunderhead', 'Stormcaller'], text: 'Lightning becomes the main gun and jumps to 3 more machines', swap: true, effect: gun('arc-coil', {}, { jumps: 3 }), shape: 2 }] },
  { id: 'isla', name: 'Isla', text: 'Slows everything, and slowed machines break', shot: 'beam', weapons: ['lance-laser', 'cryo-beam', 'arc-coil', 'gravity-charge'], bonuses: [
    { pieces: 2, text: 'Slowed enemies take 25% more damage', effect: hook('shatter', { bonus: 0.25 }) },
    { pieces: 4, text: 'Slows last 50% longer and +25% to all damage', effect: stat('slow-time', 0.5), share: SHARE }], builds: [
    { name: 'Prism', gun: 'Prism Splitter', finals: ['Aurora', 'Snowblade'], text: 'A crystal splits the laser into 2 more beams, each 55% as strong', effect: gun('lance-laser', { dps: 0.55 }, { beams: 2 }), shape: 2 },
    { name: 'Frost', gun: 'Frost Lamp', finals: ['Avalanche', 'Icebreaker'], text: 'A freezing lamp becomes the main gun. Slowed machines take 25% more damage', swap: true, effect: both(hook('shatter', { bonus: 0.25 }), gun('cryo-beam', {}, { beams: 1 })), shape: 1 }] },
  { id: 'bram', name: 'Bram', text: 'A tougher city, and a forge flame', shot: 'disc', weapons: ['buzz-blade', 'scorch-jet', 'shield-pylon', 'gravity-charge'], bonuses: [
    { pieces: 2, text: 'Wall guns are 30% stronger, and +60 city health', effect: both(stat('turret-power', 0.3), flat('base-hp', 60)) },
    { pieces: 4, text: 'Wall guns are 50% stronger and +25% to all damage', effect: stat('turret-power', 0.5), share: SHARE }], builds: [
    { name: 'Saw', gun: 'Great Saw', finals: ['Ripsaw', 'Forgefire'], text: 'One huge saw, 80% wider, hits 30% harder, but reloads 20% slower', effect: gun('buzz-blade', { damage: 1.3, width: 1.8, cooldown: 1.2 }), shape: 2 },
    { name: 'Fortress', gun: 'Wall Hammer', finals: ['Stronghold', 'Lighthouse'], text: 'Wall guns are 100% stronger, and +80 city health', effect: both(stat('turret-power', 1), flat('base-hp', 80)), shape: 1 }] },
];
/** Strength of the main gun and the one in the backpack, by weapon and tier. Measured with simulated runs on the stages where each tier is worn, so that all twelve weapons are equally strong and the choice is a matter of taste. */
export const EVEN: Readonly<Record<SetId, readonly [Seven<number>, Seven<number>]>> = {
  rook: [[1.46, 1.31, 1.18, 1.18, 1.5, 2.21, 5.09], [1.03, 0.93, 1.09, 1.39, 1.81, 2.06, 5.64]],
  juno: [[0.73, 0.83, 0.77, 0.88, 0.79, 0.71, 1.1], [0.47, 0.54, 0.57, 0.72, 0.66, 0.59, 0.99]],
  nix: [[3.55, 3.37, 3.5, 4.39, 3.95, 4.72, 9.04], [3.26, 3.29, 3.62, 4.04, 3.64, 3.36, 4.02]],
  hive: [[0.54, 0.49, 0.69, 0.89, 1.06, 1.38, 2.21], [0.54, 0.49, 0.62, 0.97, 1.12, 1.64, 3.37]],
  isla: [[0.96, 0.86, 1.33, 1.21, 1.51, 1.55, 2.79], [0.6, 0.61, 0.87, 0.81, 1.04, 1.28, 2.43]],
  bram: [[0.99, 0.94, 1.29, 1.58, 2.74, 3.12, 3.02], [0.96, 1.01, 1.31, 1.6, 2.68, 3.52, 3.24]],
};
/** Strength of the third weapon of a set. Nix’s own weapons are light, and a full rail gun beside them would make them look like toys. */
export const THIRD_POWER: Partial<Readonly<Record<SetId, number>>> = { nix: 0.35 };
/** Twelve weapons. A boss gives his up the first time he is beaten. Who has it already gets a chest instead. */
export const GUN_STAGES: Readonly<Partial<Record<StageId, GunId>>> = {
  1: 'hive-0', 2: 'nix-0', 3: 'juno-1', 4: 'hive-1', 5: 'isla-1', 6: 'nix-1', 7: 'juno-0', 8: 'bram-0', 9: 'isla-0', 10: 'rook-0', 12: 'rook-1', 15: 'bram-1',
};
export const gunId = (set: SetId, build: 0 | 1): GunId => `${set}-${build}`;
export const gunParts = (gun: GunId): readonly [SetId, 0 | 1] => [gun.slice(0, -2) as SetId, Number(gun.at(-1)) as 0 | 1];
/** The four pieces of gear of a set, with any weapon and backpack, build a robot that fights beside Rusty. `tiers`: what all six need for each rank. It brings the first weapon of its set that Rusty does not carry, at this strength, and every rank of every robot adds a share to all damage for good. */
export const HERO = { tiers: [3, 4, 5, 6, 7], power: [0.35, 0.5, 0.7, 0.85, 1], share: 0.04 } as const;
/** Rusty evolves when all six worn items reach the next tier, whatever their set. */
export const FORMS: readonly FormDef[] = [
  { name: 'Scrap Rusty', needs: null, text: 'Built from what was lying around', effect: null, share: 0 },
  { asks: 'robot', name: 'Tin Rusty', needs: 2, text: '+10% to all damage and +40 city health', effect: flat('base-hp', 40), share: 0.1 },
  { asks: 'side', name: 'Iron Rusty', needs: 3, text: '+10% to all damage and 1 more reroll each run', effect: flat('rerolls', 1), share: 0.1 },
  { name: 'Steel Rusty', needs: 4, text: '+10% to all damage and 1 more card at the start', effect: flat('start-picks', 1), share: 0.1 },
  { asks: 'build', name: 'Golden Rusty', needs: 5, text: '+15% to all damage and +50% Power Shot damage', effect: stat('power-damage', 0.5), share: 0.15 },
  { name: 'Blazing Rusty', needs: 6, text: '+15% to all damage, and all weapons fire 15% faster', effect: stat('fire-rate', 0.15), share: 0.15 },
  { name: 'Prism Rusty', needs: 7, text: '+25% to all damage and 2 more cards at the start', effect: flat('start-picks', 2), share: 0.25 },
];
/** Three paths, two robots each. The first robot stands for the path until the player chooses at Tin. */
export const WAY_DEFS: readonly WayDef[] = [
  { id: 'missile', name: 'Missile', text: 'Volleys that hunt, and huge blasts', sets: ['rook', 'hive'], side: { weapon: 'seeker-missiles', text: 'Small missiles hunt on their own' } },
  { id: 'laser', name: 'Laser', text: 'A beam that never stops', sets: ['juno', 'isla'], side: { weapon: 'lance-laser', text: 'A small beam burns beside you' } },
  { id: 'blade', name: 'Blade', text: 'Spinning blades that cut through everything', sets: ['nix', 'bram'], side: { weapon: 'buzz-blade', text: 'Small blades fly out and come back' } },
];
/** Weapon and backpack always belong to the robot that Rusty is. The other four can come from any set. */
export const OWN_SLOTS: readonly ItemSlot[] = ['gun', 'pack'];
/** Strength of the weapon that a side path brings. */
export const SIDE_POWER = 0.4;
/** Coins to change a choice of the road. */
export const changeCost = (form: number): number => 100 * form;

/** Two sets share each main gun. The first takes the first way at every trait, the second the other, so they never play alike. */
const SECOND: ReadonlySet<SetId> = new Set(['hive', 'isla', 'bram']);

type Three = readonly [string, CardEffect];
const good = (b: Three, s: Three, sss: Three): readonly ItemPerk[] =>
  ([[3, b], [5, s], [7, sss]] as const).map(([tier, [text, effect]], i) => ({ tier, text, effect, ...(i && { better: true }) }));

function gunPerks(set: SetDef, build: 0 | 1): readonly ItemPerk[] {
  const { skill, passive } = ROBOTS.find((r) => r.id === set.id)!, type = set.builds[build], main = set.weapons[type.swap ? 1 : 0], way = SECOND.has(set.id) ? 1 : 0;
  const trait = (tier: ItemTier, i: number): ItemPerk => { const { text, effect } = TRAITS[main][i]!.options[way]; return { tier, text, effect }; };
  const better = (i: 0 | 1 | 2): ItemPerk => ({ tier: skill!.upgrades[i].tier, text: `${skill!.name}: ${skill!.upgrades[i].text.toLowerCase()}` });
  return [
    { tier: 1, text: type.text }, { tier: 1, text: passive.text }, { tier: 1, text: `Skill: ${skill!.name}. ${skill!.text}` },
    trait(2, 0), better(0), trait(3, 1), better(1), better(2),
    { tier: 5, text: `${WEAPONS.find((w) => w.id === set.weapons[2])!.name} joins as a third weapon` }, trait(5, 2),
    trait(6, 3), { tier: 6, text: `${skill!.name} can be stored twice` },
    { tier: 7, text: 'The third weapon starts every run at rank 2' }, { tier: 7, text: '+25% to all damage', share: SHARE },
  ];
}
function packPerks(set: SetDef, build: 0 | 1): readonly ItemPerk[] {
  const weapon = set.weapons[set.builds[build].swap ? 0 : 1], way = SECOND.has(set.id) ? 1 : 0, { name } = WEAPONS.find((w) => w.id === weapon)!;
  return [
    { tier: 1, text: `Brings the ${name}` },
    ...[0, 1, 2, 3].map((i) => { const { text, effect } = TRAITS[weapon][i]!.options[way]; return { tier: (i + 2) as ItemTier, text, effect }; }),
    { tier: 6, text: `${name} is 50% stronger`, effect: gun(weapon, {}, { power: 0.5 }) },
    { tier: 7, text: `${name} is twice as strong again`, effect: gun(weapon, { power: 2 }) },
  ];
}

const OTHERS: Readonly<Record<SetId, Readonly<Record<Exclude<ItemSlot, 'gun' | 'pack'>, readonly [string, readonly ItemPerk[]]>>>> = {
  rook: {
    armour: ['Castle Plate', good(['Survive one deadly hit a run', hook('spare-heart', { hp: 20 })], ['Survive one deadly hit with 60 health', hook('spare-heart', { hp: 60 })], ['Survive one deadly hit with 140 health', hook('spare-heart', { hp: 140 })])],
    core: ['Keep Furnace', good(['A pulse hits everything every 8 s', hook('pressure-valve', { damage: 25, every: 480 })], ['A stronger pulse hits everything every 6 s', hook('pressure-valve', { damage: 60, every: 360 })], ['A huge pulse hits everything every 5 s', hook('pressure-valve', { damage: 130, every: 300 })])],
    helmet: ['Battlement', good(['Power Shots are 25% wider', stat('power-size', 0.25)], ['Power Shots are 50% wider', stat('power-size', 0.5)], ['Power Shots are twice as wide', stat('power-size', 1)])],
    glove: ['Stone Fist', good(['+30% damage to bosses', stat('boss-damage', 0.3)], ['+70% damage to bosses', stat('boss-damage', 0.7)], ['+150% damage to bosses', stat('boss-damage', 1.5)])],
  },
  juno: {
    armour: ['Bumper', good(['City hits throw machines back, every 10 s', hook('repulse', { distance: 120, cooldown: 600 })], ['City hits throw machines back, every 6 s', hook('repulse', { distance: 180, cooldown: 360 })], ['City hits throw machines far back, every 4 s', hook('repulse', { distance: 260, cooldown: 240 })])],
    core: ['Turbo', good(['Every wave opens with 6 missiles', hook('opening-salvo', { missiles: 6, damage: 10 })], ['Every wave opens with 14 missiles', hook('opening-salvo', { missiles: 14, damage: 16 })], ['Every wave opens with 24 missiles', hook('opening-salvo', { missiles: 24, damage: 26 })])],
    helmet: ['Racing Goggles', good(['Golden shots speed up weapons 30% for 2 s', hook('power-rush', { rate: 1.3, ticks: 120 })], ['Golden shots speed up weapons 60% for 2.5 s', hook('power-rush', { rate: 1.6, ticks: 150 })], ['Golden shots double weapon speed for 3 s', hook('power-rush', { rate: 2, ticks: 180 })])],
    glove: ['Pit Glove', good(['1 more reroll each run', flat('rerolls', 1)], ['2 more rerolls and 1 more card to choose from', both(flat('rerolls', 2), flat('offers', 1))], ['3 more rerolls, 1 more card to choose from and 1 more at the start', both(flat('rerolls', 3), flat('offers', 1), flat('start-picks', 1))])],
  },
  nix: {
    armour: ['Shadow Cloak', good(['Below 30% city health, damage is 50% higher', hook('last-stand', { below: 0.3, multiplier: 1.5 })], ['Below 40% city health, damage doubles', hook('last-stand', { below: 0.4, multiplier: 2 })], ['Below 50% city health, damage is 2.5 times as high', hook('last-stand', { below: 0.5, multiplier: 2.5 })])],
    core: ['Stolen Heart', good(['Every 25 kills give 6 energy', hook('salvage', { every: 25, energy: 6 })], ['Every 15 kills give 8 energy', hook('salvage', { every: 15, energy: 8 })], ['Every 10 kills give 10 energy', hook('salvage', { every: 10, energy: 10 })])],
    helmet: ['Hood', good(['Every 14th shot hits 6 times as hard', hook('tenth-shot', { every: 14, multiplier: 6 })], ['Every 9th shot hits 8 times as hard', hook('tenth-shot', { every: 9, multiplier: 8 })], ['Every 6th shot hits 10 times as hard', hook('tenth-shot', { every: 6, multiplier: 10 })])],
    glove: ['Claws', good(['Finishes machines below 8% health', hook('execute', { share: 0.08 })], ['Finishes machines below 16% health', hook('execute', { share: 0.16 })], ['Finishes machines below 25% health', hook('execute', { share: 0.25 })])],
  },
  hive: {
    armour: ['Honeycomb', good(['City hits fire 8 missiles, every 6 s', hook('counterweight', { missiles: 8, damage: 12, cooldown: 360 })], ['City hits fire 16 missiles, every 4 s', hook('counterweight', { missiles: 16, damage: 18, cooldown: 240 })], ['City hits fire 28 missiles, every 3 s', hook('counterweight', { missiles: 28, damage: 28, cooldown: 180 })])],
    core: ['Queen Cell', good(['Every 15th kill sends out a drone', hook('hunter', { every: 15, damage: 20 })], ['Every 8th kill sends out a drone', hook('hunter', { every: 8, damage: 30 })], ['Every 5th kill sends out a drone', hook('hunter', { every: 5, damage: 48 })])],
    helmet: ['Antennas', good(['Power Shots fire 2 more to the sides, at 20%', hook('power-fan', { spread: 0.24, share: 0.2 })], ['Power Shots fire 2 more to the sides, at 45%', hook('power-fan', { spread: 0.24, share: 0.45 })], ['Power Shots fire 2 more to the sides, at 80%', hook('power-fan', { spread: 0.24, share: 0.8 })])],
    glove: ['Worker Bee', good(['The first hit of a wave repairs 5', hook('emergency-weld', { heal: 5 })], ['The first hit of a wave repairs 14', hook('emergency-weld', { heal: 14 })], ['The first hit of a wave repairs 28', hook('emergency-weld', { heal: 28 })])],
  },
  isla: {
    armour: ['Frost Mantle', good(['Every wave starts with a shield of 6%', hook('guard', { share: 0.06 })], ['Every wave starts with a shield of 13%', hook('guard', { share: 0.13 })], ['Every wave starts with a shield of 22%', hook('guard', { share: 0.22 })])],
    core: ['Ice Core', good(['Every 45 kills stun everything for 1 s', hook('blackout', { every: 45, ticks: 60 })], ['Every 30 kills stun everything for 1.5 s', hook('blackout', { every: 30, ticks: 90 })], ['Every 20 kills stun everything for 2 s', hook('blackout', { every: 20, ticks: 120 })])],
    helmet: ['Ice Crown', good(['Power Shots freeze what they hit for 0.7 s', hook('power-freeze', { ticks: 40 })], ['Power Shots freeze what they hit for 1.5 s', hook('power-freeze', { ticks: 90 })], ['Power Shots freeze what they hit for 2.5 s', hook('power-freeze', { ticks: 150 })])],
    glove: ['Ice Mitten', good(['Slowed enemies take 15% more damage', hook('shatter', { bonus: 0.15 })], ['Slowed enemies take 35% more damage', hook('shatter', { bonus: 0.35 })], ['Slowed enemies take 70% more damage', hook('shatter', { bonus: 0.7 })])],
  },
  bram: {
    armour: ['Forge Apron', good(['Wall guns are 25% stronger', stat('turret-power', 0.25)], ['Wall guns are 60% stronger', stat('turret-power', 0.6)], ['Wall guns are twice as strong', stat('turret-power', 1)])],
    core: ['Smelter', good(['4 missiles at the gun’s target every 5 s', hook('reserve-rack', { missiles: 4, damage: 10, cooldown: 300 })], ['8 missiles at the gun’s target every 4 s', hook('reserve-rack', { missiles: 8, damage: 14, cooldown: 240 })], ['14 missiles at the gun’s target every 3 s', hook('reserve-rack', { missiles: 14, damage: 22, cooldown: 180 })])],
    helmet: ['Welding Mask', good(['The gun’s target loses its armour and takes 25% more damage', both(hook('armour-break', {}), stat('lock-bonus', 0.25))], ['The gun’s target loses its armour and takes 60% more damage', both(hook('armour-break', {}), stat('lock-bonus', 0.6))], ['The gun’s target loses its armour and takes 120% more damage', both(hook('armour-break', {}), stat('lock-bonus', 1.2))])],
    glove: ['Smith’s Hammer', good(['Every bomb shot down repairs 4', hook('bomb-heal', { heal: 4 })], ['Every bomb shot down repairs 9', hook('bomb-heal', { heal: 9 })], ['Every bomb shot down repairs 16', hook('bomb-heal', { heal: 16 })])],
  },
};
/** 36 items: six sets for each of the six places. Every one exists in all seven tiers, and drops in any of them. */
export const ITEMS: readonly ItemDef[] = SET_DEFS.flatMap((set) => SLOTS.map((slot): ItemDef => {
  if (slot === 'gun') return { set: set.id, slot, name: set.builds[0].gun, perks: gunPerks(set, 0) };
  if (slot === 'pack') return { set: set.id, slot, name: `${set.name} Pack`, perks: packPerks(set, 0) };
  const [name, perks] = OTHERS[set.id][slot];
  return { set: set.id, slot, name, perks };
}));
const second = new Map(SET_DEFS.map((set) => [set.id, { gun: gunPerks(set, 1), pack: packPerks(set, 1) }]));
/** What an item does. Weapon and backpack depend on which weapon of the suit he holds. */
export const perksOf = (item: ItemDef, build: 0 | 1 | null): readonly ItemPerk[] =>
  build && (item.slot === 'gun' || item.slot === 'pack') ? second.get(item.set)![item.slot] : item.perks;
export const itemKey = (set: SetId, slot: ItemSlot, tier: ItemTier): ItemKey => `${set}-${slot}:${tier}`;

export interface CrateDef { readonly id: CrateId; readonly name: string; readonly pieces: number; /** By chest level. */ readonly cost: readonly number[]; /** By chest level: chance of each tier, in percent. Shown to the player. */ readonly odds: readonly Seven<number>[]; readonly pity: number | null }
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
