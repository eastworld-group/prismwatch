import type { CardDef, HookId, Rarity, Visitor } from '../contracts/content';
import type { WeaponId } from '../contracts/ids';
import { PAIRS } from './pairs';
import { WEAPONS } from './weapons';

const weaponCards: CardDef[] = WEAPONS.flatMap((w): CardDef[] => [
  // The starter's gun is always in hand and never a side weapon.
  ...(w.id === 'popgun' ? [] : [{ id: `build-${w.id}`, name: w.name, text: w.ranks[0]!.text, rarity: 'rare', weight: 10, maxCopies: 1, effect: { kind: 'build', weapon: w.id } } satisfies CardDef]),
  // The draft shows the text of the rank this card would reach.
  { id: `rank-${w.id}`, name: `${w.name} upgrade`, text: 'Raises this weapon by one rank', rarity: 'rare', weight: 11, maxCopies: 3, effect: { kind: 'rank', weapon: w.id }, needs: { weapons: [w.id] } },
]);

const seeker: WeaponId[] = ['seeker-missiles'], laser: WeaponId[] = ['lance-laser'], rocket: WeaponId[] = ['siege-rocket'], cryo: WeaponId[] = ['cryo-beam'];

export const DRAFT = { maxOffers: 5, openingBuilds: 2, pairRank: 3, fusionWeight: 2.5 } as const;
export { PAIRS };

function hook(hook: HookId, name: string, text: string, rarity: Rarity, params: Record<string, number>,
  needs?: CardDef['needs']): CardDef {
  return { id: hook, name, text, rarity, weight: rarity === 'legendary' ? 2 : 5, maxCopies: 1,
    effect: { kind: 'behaviour', hook, params }, needs };
}

function mod(weapon: WeaponId, id: string, name: string, text: string, add: Record<string, number>,
  rarity: Rarity = 'rare', mul?: Record<string, number>): CardDef {
  return { id, name, text, rarity, weight: rarity === 'epic' ? 4 : 6, maxCopies: 1,
    effect: { kind: 'weapon', weapon, add, mul }, needs: { weapons: [weapon] } };
}

const stat = (id: Extract<CardDef['effect'], { kind: 'stat' }>['stat'], amount: number): CardDef['effect'] => ({ kind: 'stat', stat: id, amount });
const both = (...effects: CardDef['effect'][]): CardDef['effect'] => ({ kind: 'all', effects });

const visit = (visitor: Visitor, id: string, name: string, text: string, deal: Omit<Extract<CardDef['effect'], { kind: 'deal' }>, 'kind'>): CardDef =>
  ({ id, name, text, visitor, rarity: 'rare', weight: 0, maxCopies: 1, effect: { kind: 'deal', ...deal } });

export const CARDS: readonly CardDef[] = [
  ...weaponCards,
  ...PAIRS,

  // Offered as soon as two colours reach the fusion rank. Never left to luck.
  { id: 'fusion-yellow', name: 'Yellow fusion', text: 'Direct kills explode for 20% of enemy max health', rarity: 'legendary', weight: 0, maxCopies: 1, effect: { kind: 'fusion', colour: 'yellow' }, needs: { colours: ['red', 'green'] } },
  { id: 'fusion-cyan', name: 'Cyan fusion', text: 'Direct hits slow and pierce for 60% damage', rarity: 'legendary', weight: 0, maxCopies: 1, effect: { kind: 'fusion', colour: 'cyan' }, needs: { colours: ['green', 'blue'] } },
  { id: 'fusion-magenta', name: 'Magenta fusion', text: 'Direct hits jump twice for 50% damage', rarity: 'legendary', weight: 0, maxCopies: 1, effect: { kind: 'fusion', colour: 'magenta' }, needs: { colours: ['red', 'blue'] } },

  // Every plain number is a trade or a big step, so taking one changes how the next wave goes.
  { id: 'power', name: 'Heavy rounds', text: '+45% damage, but weapons fire 15% slower', rarity: 'common', weight: 7, maxCopies: 2, effect: both(stat('damage', 0.45), stat('fire-rate', -0.15)) },
  { id: 'fast-loader', name: 'Overclock', text: '+45% fire rate, but hits are 12% weaker', rarity: 'common', weight: 7, maxCopies: 2, effect: both(stat('fire-rate', 0.45), stat('damage', -0.12)) },
  { id: 'sharp-lock', name: 'Dead aim', text: 'What you aim at takes 25% more damage', rarity: 'common', weight: 6, maxCopies: 2, effect: stat('lock-bonus', 1) },
  { id: 'wide-lock', name: 'Wide eye', text: 'Your aim cone is 70% wider', rarity: 'common', weight: 4, maxCopies: 1, effect: stat('lock-width', 0.7) },
  { id: 'scavenger', name: 'Scavenger', text: 'Kills give 30% more energy, so more cards', rarity: 'common', weight: 5, maxCopies: 1, effect: stat('energy', 0.3) },
  { id: 'wide-blast', name: 'Wide blast', text: 'Every explosion is 40% wider', rarity: 'common', weight: 5, maxCopies: 2, effect: stat('splash-radius', 0.4), needs: { weapons: rocket } },

  // The Power Shot. Only for a player who fires it.
  { id: 'power-big', name: 'Big one', text: 'Power Shots are 35% wider and hit 25% harder', rarity: 'common', weight: 6, maxCopies: 2, effect: both(stat('power-size', 0.35), stat('power-damage', 0.25)) },
  { id: 'power-quick', name: 'Quick hands', text: 'The Power Shot charges 40% faster', rarity: 'common', weight: 6, maxCopies: 2, effect: stat('power-rate', 0.4) },
  hook('power-fan', 'Three at once', 'A Power Shot fires 2 more to the sides, at 60%', 'rare', { spread: 0.24, share: 0.6 }),
  hook('power-freeze', 'Cold shot', 'What a Power Shot hits freezes for 2 s', 'rare', { ticks: 120 }),
  hook('power-burn', 'Napalm', 'A Power Shot leaves burning ground for 3 s', 'rare', { share: 0.35, ticks: 180 }),
  hook('power-pull', 'Black hole', 'A Power Shot drags machines into its blast', 'rare', { reach: 1.9, pull: 90 }),
  hook('power-echo', 'Double tap', 'A Power Shot goes off again for 60%', 'rare', { share: 0.6 }),
  hook('power-rush', 'Adrenaline', 'A golden shot makes all weapons 70% faster for 3 s', 'rare', { rate: 1.7, ticks: 180 }),
  hook('power-chain', 'On the beat', 'A golden shot gives 70% of the charge back', 'rare', { refund: 0.7 }),
  hook('bomb-wide', 'Bigger boom', 'Bombs you shoot explode 60% wider', 'rare', { wide: 1.6 }),
  hook('bomb-heal', 'Bomb squad', 'Every bomb you shoot down repairs 6', 'rare', { heal: 6 }),

  { id: 'extra-missiles', name: 'Extra launchers', text: '2 more Seekers in every volley', rarity: 'rare', weight: 7, maxCopies: 3, effect: { kind: 'behaviour', hook: 'extra-missiles', params: { count: 2 } }, needs: { weapons: seeker } },
  { id: 'cluster', name: 'Cluster warheads', text: 'Seekers splash nearby enemies for 60% damage', rarity: 'epic', weight: 5, maxCopies: 1, effect: { kind: 'behaviour', hook: 'cluster-warheads', params: { radius: 46, share: 0.6 } }, needs: { weapons: seeker } },
  { id: 'free-missile', name: 'Chain launch', text: 'Direct kills fire a missile at another enemy', rarity: 'legendary', weight: 2, maxCopies: 1, effect: { kind: 'behaviour', hook: 'free-missile', params: { damage: 6 } }, needs: { weapons: seeker, minLevel: 6 } },
  { id: 'laser-split', name: 'Splitter lens', text: 'The laser hits one more target', rarity: 'epic', weight: 5, maxCopies: 2, effect: { kind: 'behaviour', hook: 'laser-split', params: { beams: 1 } }, needs: { weapons: laser } },
  { id: 'shatter', name: 'Shatter', text: 'Slowed enemies take 35% more damage', rarity: 'rare', weight: 6, maxCopies: 2, effect: { kind: 'behaviour', hook: 'shatter', params: { bonus: 0.35 } }, needs: { weapons: cryo } },
  { id: 'tenth-shot', name: 'Tenth shot', text: 'Every 10th weapon shot deals 8× damage', rarity: 'epic', weight: 4, maxCopies: 1, effect: { kind: 'behaviour', hook: 'tenth-shot', params: { every: 10, multiplier: 8 } } },
  { id: 'lock-blast', name: 'Marked for scrap', text: 'Direct kills on Locked enemies cause an explosion', rarity: 'rare', weight: 6, maxCopies: 2, effect: { kind: 'behaviour', hook: 'lock-blast', params: { radius: 70, share: 0.5 } } },
  { id: 'armour-break', name: 'Armour breaker', text: 'Locked enemies lose all armour', rarity: 'rare', weight: 5, maxCopies: 1, effect: { kind: 'behaviour', hook: 'armour-break', params: {} } },
  { id: 'execute', name: 'Finisher', text: 'Hits finish non-bosses below 15% health', rarity: 'rare', weight: 5, maxCopies: 1, effect: { kind: 'behaviour', hook: 'execute', params: { share: 0.15 } } },
  { id: 'repulse', name: 'Repulsor', text: 'A hit on the city throws enemies back, every 8 s', rarity: 'rare', weight: 5, maxCopies: 1, effect: { kind: 'behaviour', hook: 'repulse', params: { distance: 150, cooldown: 480 } } },
  { id: 'repair', name: 'Repair crew', text: '+20 city health, and repairs 4 after every wave', rarity: 'common', weight: 6, maxCopies: 2, effect: { kind: 'behaviour', hook: 'repair', params: { max: 20, perWave: 4 } } },
  { id: 'last-stand', name: 'Last stand', text: 'Below 30% city health, all damage doubles', rarity: 'legendary', weight: 2, maxCopies: 1, effect: { kind: 'behaviour', hook: 'last-stand', params: { below: 0.3, multiplier: 2 } }, needs: { minLevel: 5 } },
  { id: 'giant-hunter', name: 'Giant hunter', text: '+35% damage to bosses', rarity: 'rare', weight: 5, maxCopies: 2, effect: { kind: 'stat', stat: 'boss-damage', amount: 0.35 } },
  { id: 'quick-charge', name: 'Quick charge', text: '+30% skill recharge rate', rarity: 'rare', weight: 5, maxCopies: 2, effect: { kind: 'stat', stat: 'skill-rate', amount: 0.3 } },

  hook('lock-echo', 'Lock echo', 'Enemies stay Locked 1 s after you aim away', 'rare', { ticks: 60 }),
  hook('reserve-rack', 'Reserve rack', '6 missiles at Locked enemies every 5 s', 'epic', { missiles: 6, damage: 10, cooldown: 300 }),
  hook('conductive', 'Conductive dust', 'Blasts jump to 3 enemies for 25% damage', 'epic', { share: 0.25, targets: 3 }, { weapons: rocket }),
  hook('emergency-weld', 'Emergency weld', 'Repair 8 after the first city hit each wave', 'rare', { heal: 8 }),
  hook('spare-heart', 'Spare heart', 'Survive one fatal hit with 20 health', 'legendary', { hp: 20 }),
  hook('counterweight', 'Counterweight', 'City hits fire 12 missiles, once per 6 s', 'epic', { missiles: 12, damage: 8, cooldown: 360 }),
  hook('pressure-valve', 'Pressure valve', 'Every 5 s a pulse hits all enemies for 60', 'legendary', { every: 300, damage: 60 }),
  hook('salvage', 'Salvage rain', 'Gain 8 Energy every 20 kills', 'rare', { every: 20, energy: 8 }),
  hook('blackout', 'Blackout', 'Every 30 kills freeze non-bosses for 1 s', 'epic', { every: 30, ticks: 60 }),
  hook('undertow', 'Undertow', 'Weapon impacts pull nearby enemies in by 35', 'rare', { pull: 35 }, { weapons: seeker }),
  hook('ice-shards', 'Splinter storm', 'Direct kills on frozen enemies fire 8 shards', 'epic', { count: 8, damage: 6 }, { weapons: cryo }),
  hook('thermal-debt', 'Thermal debt', 'Thawing deals 40 damage', 'rare', { damage: 40 }, { weapons: cryo }),
  hook('deep-crater', 'Deep crater', 'Blasts repeat at 60% power after 0.75 s', 'epic', { share: 0.6 }, { weapons: rocket }),
  hook('hot-swap', 'Hot swap', 'Laser kills keep the beam hot for 2 s', 'rare', { ticks: 120 }, { weapons: laser }),
  hook('hunter', 'Hunter tax', 'Every 12th kill launches a hunter drone', 'rare', { every: 12, damage: 20 }, { weapons: seeker }),
  hook('opening-salvo', 'Opening salvo', 'Start each wave with 10 missiles', 'epic', { missiles: 10, damage: 10 }),

  mod('popgun', 'rubber-slugs', 'Rubber slugs', 'Slugs bounce to 1 more enemy', { jumps: 1, jumpShare: 0.7 }),
  mod('popgun', 'hollow-points', 'Hollow points', 'Slugs burst on impact', { splash: 34 }),
  mod('popgun', 'big-nails', 'Big nails', 'Slugs go through 1 more enemy', { pierce: 1 }),
  mod('popgun', 'lucky-shot', 'Lucky shot', 'Every 5th slug hits 4 times as hard', { every: 5, everyMul: 4 }),
  mod('popgun', 'third-barrel', 'Third barrel', 'Fires 1 more slug. The tape holds', { count: 1 }),

  mod('seeker-missiles', 'backfill', 'Backfill', 'Every 4th Seeker deals triple damage', { every: 4, everyMul: 3 }),
  mod('seeker-missiles', 'buckshot', 'Buckshot', 'Each Seeker releases 2 extra small missiles', { minis: 2, miniDamage: 2 }, 'epic'),
  mod('seeker-missiles', 'needle', 'Needle tips', 'Seekers pierce 2 more enemies', { pierce: 2 }),
  mod('seeker-missiles', 'static', 'Static trail', 'Seekers jump to one more target', { jumps: 1 }),

  mod('buzz-blade', 'saw-teeth', 'Saw teeth', 'Blades cut a wider path', { width: 20 }),
  mod('buzz-blade', 'heavy-disc', 'Heavy disc', 'Every third blade deals triple damage', { every: 3, everyMul: 3 }),
  mod('buzz-blade', 'razor-wire', 'Razor wire', 'Blade hits jump to one more target', { jumps: 1 }),
  mod('buzz-blade', 'spare-disc', 'Spare disc', 'Throw one more blade', { count: 1 }, 'epic'),

  mod('lance-laser', 'afterimage', 'Afterimage', 'Laser burns targets for +8 damage per second', { burnDps: 8, burnTicks: 120 }),
  mod('lance-laser', 'prism-scar', 'Prism scar', 'Laser hits pierce 2 more enemies', { pierce: 2 }),
  mod('lance-laser', 'flare-tip', 'Flare tip', 'Every 10th laser pulse deals 5× damage', { every: 10, everyMul: 5 }),
  mod('lance-laser', 'wide-aperture', 'Wide aperture', 'Laser sweeps a narrow cone', { cone: 0.995 }, 'epic'),

  mod('siege-rocket', 'sidewind', 'Sidewind', 'Fire 1 more rocket per volley', { count: 1 }, 'epic'),
  mod('siege-rocket', 'furnace-rain', 'Furnace rain', 'Rockets scatter 5 more small missiles', { minis: 5, miniDamage: 4 }),
  mod('siege-rocket', 'vacuum-shell', 'Vacuum shell', 'Rockets pull enemies 100 units closer', { pull: 100 }),
  mod('siege-rocket', 'delayed-fuse', 'Delayed fuse', 'Rocket blasts leave 2 more timed mines', { mines: 2, mineDamage: 12 }),

  mod('cryo-beam', 'cold-wake', 'Cold wake', 'Cryo hits spread cold in a wider area', { splash: 60 }),
  mod('cryo-beam', 'ice-coffin', 'Ice coffin', 'Cryo gains bursts of freezing cold', { freezeEvery: 120, freezeTicks: 45 }, 'epic', { freezeEvery: 0.5 }),
  mod('cryo-beam', 'winter-circuit', 'Winter circuit', 'Cryo jumps to 2 more enemies', { jumps: 2 }),
  mod('cryo-beam', 'ice-fan', 'Ice fan', 'Cryo gains 1 beam and 20% longer slows', { beams: 1 }, 'epic', { slowTicks: 1.2 }),

  mod('scorch-jet', 'firebreak', 'Firebreak', 'Scorch fires 1 more cone', { beams: 1 }, 'epic'),
  mod('scorch-jet', 'firestorm', 'Firestorm', 'Scorch hits jump to 2 more targets', { jumps: 2 }),
  mod('scorch-jet', 'updraft', 'Updraft', 'Scorch pulls enemies into its flames', { pull: 10 }),
  mod('scorch-jet', 'ember', 'Flying embers', 'Each flame hit fires 1 more small missile', { minis: 1, miniDamage: 1 }),

  mod('rail-driver', 'crossfire', 'Crossfire', 'Rail Driver fires down 1 more line', { count: 1 }, 'epic'),
  mod('rail-driver', 'shrapnel', 'Shrapnel', 'Each rail hit fires 3 more small missiles', { minis: 3, miniDamage: 3 }),
  mod('rail-driver', 'rail-mines', 'Track layers', 'Each rail hit leaves 2 more mines', { mines: 2, mineDamage: 8 }),
  mod('rail-driver', 'brake', 'Brake pads', 'Rail hits slow targets', { slow: 0.35, slowTicks: 90 }),

  mod('arc-coil', 'twin-poles', 'Twin poles', 'Arc Coil fires 1 more bolt', { count: 1 }, 'epic'),
  mod('arc-coil', 'arc-fork', 'Forked path', 'Arc Coil jumps 3 more times', { jumps: 3 }),
  mod('arc-coil', 'spark-gap', 'Spark gap', 'Arc Coil pierces 2 more enemies', { pierce: 2 }),
  mod('arc-coil', 'surge', 'Power surge', 'Every 3rd bolt hits 4 times as hard', { every: 3, everyMul: 4 }),

  mod('gravity-charge', 'satellites', 'Satellites', 'Gravity blasts fire 4 more small missiles', { minis: 4, miniDamage: 4 }),
  mod('gravity-charge', 'event-horizon', 'Event horizon', 'Gravity wells freeze trapped enemies in bursts', { freezeEvery: 60, freezeTicks: 45 }),
  mod('gravity-charge', 'fault', 'Fault line', 'Gravity blasts leave 2 more mines', { mines: 2, mineDamage: 10 }),
  mod('gravity-charge', 'binary', 'Binary orbit', 'Fire 1 more Gravity Charge', { count: 1 }, 'epic'),

  mod('shield-pylon', 'shockwave', 'Shockwave', 'Repeat shield bursts for 60% extra damage', { echo: 0.6 }, 'epic'),
  mod('shield-pylon', 'firewall', 'Firewall', 'Shield bursts leave a ring of fire', { burnDps: 12, burnTicks: 120 }),
  mod('shield-pylon', 'scrap-trap', 'Scrap trap', 'Shield bursts leave 3 more mines', { mines: 3, mineDamage: 10 }),
  mod('shield-pylon', 'rebound', 'Rebound', 'Shield bursts fire 8 more small missiles', { minis: 8, miniDamage: 6 }),

  // After wave 5. A friend, so nothing here has a price.
  visit('mechanic', 'patch-up', 'Patch the walls', 'Repairs 40% of the city', { heal: 0.4 }),
  visit('mechanic', 'open-hood', 'Open the hood', '2 extra card picks right now', { picks: 2 }),
  visit('mechanic', 'good-parts', 'The good parts', 'Your next pick is Rare or better', { picks: 1, rare: 1 }),
  // After wave 10. Not a friend.
  visit('dealer', 'shady-core', 'Shady core', 'Lose 20% of full health. 2 picks, Rare or better', { max: -0.2, picks: 2, rare: 2 }),
  visit('dealer', 'loose-change', 'Loose change', '60 coins to take home', { coins: 60 }),
  visit('dealer', 'hot-goods', 'Hot goods', 'Lose 10% of full health. 3 extra picks', { max: -0.1, picks: 3 }),
];

/** What kind of choice a card is. Three offers come from three kinds as long as there are that many. */
export type CardType = 'new' | 'rank' | 'shot' | 'power' | 'arsenal' | 'city' | 'mix' | 'deal';
const CITY: ReadonlySet<string> = new Set(['repulse', 'repair', 'emergency-weld', 'spare-heart', 'counterweight', 'last-stand', 'salvage', 'scavenger', 'quick-charge']);
export function typeOf({ id, effect, needs }: CardDef): CardType {
  switch (effect.kind) {
    case 'build': return 'new';
    case 'rank': return 'rank';
    case 'fusion': return 'mix';
    case 'deal': return 'deal';
    default:
      if (id.startsWith('pair-')) return 'mix';
      if (id.startsWith('power-') || id.startsWith('bomb-')) return 'power';
      if (CITY.has(id)) return 'city';
      return effect.kind === 'weapon' || needs?.weapons?.length ? 'shot' : 'arsenal';
  }
}
