import type { CardEffect, ForkDef, PathDef, RoadStep, TraitOption } from '../contracts/content';
import type { StatId } from '../contracts/content';
import type { WeaponId } from '../contracts/ids';

const step = (level: number, kind: RoadStep['kind'], title: string, text: string): RoadStep => ({ level, kind, title, text });
const stat = (id: StatId, amount: number): CardEffect => ({ kind: 'stat', stat: id, amount });
const gun = (weapon: WeaponId, mul: Readonly<Record<string, number>>, add: Readonly<Record<string, number>> = {}): CardEffect => ({ kind: 'weapon', weapon, mul, add });
const all = (...effects: CardEffect[]): CardEffect => ({ kind: 'all', effects });
const way = (name: string, text: string, effect: CardEffect): TraitOption => ({ name, text, effect });
const forks = (gunTitle: string, a: TraitOption, b: TraitOption, c: TraitOption, d: TraitOption): readonly [ForkDef, ForkDef] =>
  [{ level: 16, title: gunTitle, options: [a, b] }, { level: 18, title: 'What is it for?', options: [c, d] }];

type Named = readonly [title: string, text: string];
/** From the change at level 6 to the final machine at 20, nearly every level brings something. The player sees the whole road from the first day. */
function road(evolve: Named, guns: readonly [Named, Named, Named], frames: readonly [string, string, string, string]): readonly RoadStep[] {
  const [first, second, third] = guns;
  return [
    step(6, 'evolve', ...evolve),
    step(6, 'weapon', ...first),
    step(7, 'skill', 'Robot skill', 'One big button for bad moments'),
    step(8, 'weapon', ...second),
    step(9, 'look', frames[0], 'A new look and a stronger skill'),
    step(10, 'side', 'Side slot', 'Carry a weapon from another type'),
    step(11, 'weapon', ...third),
    step(12, 'look', frames[1], 'A new look and a stronger skill'),
    step(13, 'side', 'Second side slot', 'Five weapons at once'),
    step(15, 'look', frames[2], 'A new look and the best skill'),
    step(16, 'fork', 'Rebuild the main gun', 'Two ways to go. Switch whenever you like'),
    step(17, 'power', 'Skill, twice', 'The skill can store two uses'),
    step(18, 'fork', 'Pick a purpose', 'Two ways to go. Switch whenever you like'),
    step(19, 'power', 'Head start', 'The third weapon starts every run at rank 2'),
    step(20, 'look', frames[3], 'The final machine: a last look, and 25% more damage'),
  ];
}

/** The barebones robot everybody starts with. Five levels, then it becomes something. */
export const RUSTY_ROAD: readonly RoadStep[] = [
  step(1, 'weapon', 'Popgun', 'One barrel. It mostly works'),
  step(3, 'look', 'Two matching feet', 'Rusty stops leaning'),
  step(5, 'look', 'A coat of paint', 'Rusty stands up straight'),
  step(6, 'evolve', 'Choose what to become', 'Missile, laser, blade, turret, swarm or frost'),
];

export const PATHS: readonly PathDef[] = [
  {
    id: 'missile', name: 'Missile', text: 'Slow rockets that flatten a crowd', colour: 'red', robot: 'rook', weapons: ['siege-rocket', 'seeker-missiles', 'gravity-charge'],
    road: road(['Rook', 'A siege robot made of old fortress walls'],
      [['Siege Rocket', 'Your new main gun. Slow, with a huge blast where you aim'], ['Seeker Missiles', 'Volleys that hunt on their own'], ['Gravity Charge', 'Pulls a crowd together, then bursts']],
      ['Heavier armour', 'War frame', 'Crowned', 'Rook, the Citadel']),
    forks: forks('Rebuild the rocket',
      way('Twin Tubes', 'Two rockets a shot, each 60% as strong', gun('siege-rocket', { damage: 0.6 }, { count: 1 })),
      way('The Big One', 'One rocket with 90% more damage and a wider blast, fired 30% slower', gun('siege-rocket', { damage: 1.9, splash: 1.3, cooldown: 1.3 })),
      way('Crowd breaker', 'Every blast is 40% wider', stat('splash-radius', 0.4)),
      way('Giant breaker', '+50% damage to bosses', stat('boss-damage', 0.5))),
  },
  {
    id: 'laser', name: 'Laser', text: 'A beam that never stops and burns hotter', colour: 'red', robot: 'juno', weapons: ['lance-laser', 'cryo-beam', 'scorch-jet'],
    road: road(['Juno', 'A racer rebuilt as a gunner'],
      [['Lance Laser', 'Your new main gun. A beam along your aim that burns hotter on one target'], ['Cryo Beam', 'Slows whatever it touches'], ['Scorch Jet', 'Burns everything close to the city']],
      ['Racing frame', 'Hot frame', 'Burning wheels', 'Juno, the Comet']),
    forks: forks('Rebuild the laser',
      way('Needle', 'Heats up twice as fast', gun('lance-laser', { rampTicks: 0.5 })),
      way('Fan', 'One more beam, each 65% as strong', gun('lance-laser', { dps: 0.65 }, { beams: 1 })),
      way('Burner', '+35% red damage', stat('damage-red', 0.35)),
      way('Pacer', '+20% fire rate for everything', stat('fire-rate', 0.2))),
  },
  {
    id: 'blade', name: 'Blade', text: 'Spinning blades that slice through everything', colour: 'red', robot: 'nix', weapons: ['buzz-blade', 'arc-coil', 'gravity-charge'],
    road: road(['Nix', 'All claws and edges, built from enemy scrap'],
      [['Buzz Blade', 'Your new main gun. A blade slices along your aim, then comes back the same way'], ['Arc Coil', 'Lightning that jumps between enemies'], ['Gravity Charge', 'Pulls a crowd into your blades']],
      ['Sharper claws', 'Night frame', 'Dark halo', 'Nix, the Reaper']),
    forks: forks('Rebuild the blade',
      way('Pair', 'Two blades a throw, each 60% as strong', gun('buzz-blade', { damage: 0.6 }, { count: 1 })),
      way('Guillotine', 'A blade 60% wider that hits 30% harder, thrown 20% slower', gun('buzz-blade', { damage: 1.3, width: 1.6, cooldown: 1.2 })),
      way('Finisher', 'Finishes enemies below 12% health', { kind: 'behaviour', hook: 'execute', params: { share: 0.12 } }),
      way('Duellist', '+50% damage to bosses', stat('boss-damage', 0.5))),
  },
  {
    id: 'turret', name: 'Turret', text: 'Builds a wall of guns and lets nothing through', colour: 'green', robot: 'bram', weapons: ['rail-driver', 'shield-pylon', 'arc-coil'],
    road: road(['Bram', 'A huge, gentle construction robot'],
      [['Rail Driver', 'Your new main gun. Each shot goes through everything in line'], ['Shield Pylon', 'A barrier that bursts when broken'], ['Arc Coil', 'Lightning that jumps between enemies']],
      ['Builder frame', 'Storm frame', 'Turbine crown', 'Bram, the Breakwater']),
    forks: forks('Rebuild the rail gun',
      way('Long Rail', 'Shots hit 80% harder, fired 40% slower', gun('rail-driver', { damage: 1.8, cooldown: 1.4 })),
      way('Rattle', 'Fires twice as fast, 58% as strong', gun('rail-driver', { damage: 0.58, cooldown: 0.5 })),
      way('Fortress', '+60 city health, and repairs 4 after every wave', all({ kind: 'flat', flat: 'base-hp', amount: 60 }, { kind: 'flat', flat: 'repair', amount: 4 })),
      way('Foreman', 'Wall guns are 50% stronger', stat('turret-power', 0.5))),
  },
  {
    id: 'swarm', name: 'Swarm', text: 'Missiles and drones that hunt on their own', colour: 'green', robot: 'hive', weapons: ['seeker-missiles', 'gravity-charge', 'scorch-jet'],
    road: road(['Hive', 'A quiet drone carrier'],
      [['Seeker Missiles', 'Your new main gun. Volleys curve to whatever you aim near'], ['Gravity Charge', 'Pulls a crowd together, then bursts'], ['Scorch Jet', 'Burns everything close to the city']],
      ['Guard shell', 'Royal shell', 'Open wings', 'Hive, the Queen']),
    forks: forks('Rebuild the missiles',
      way('Flock', 'Twice the missiles, each 58% as strong', gun('seeker-missiles', { count: 2, damage: 0.58 })),
      way('Harpoon', 'Missiles hit 60% harder and go through their first target, fired 25% slower', gun('seeker-missiles', { damage: 1.6, cooldown: 1.25 }, { pierce: 1 })),
      way('Hunters', 'Every 10th kill sends out a drone', { kind: 'behaviour', hook: 'hunter', params: { every: 10, damage: 24 } }),
      way('Eager', '+20% energy, so more cards', stat('energy', 0.2))),
  },
  {
    id: 'frost', name: 'Frost', text: 'A freezing beam that holds the whole sky still', colour: 'blue', robot: 'isla', weapons: ['cryo-beam', 'rail-driver', 'gravity-charge'],
    road: road(['Isla', 'A calm deep-sea machine'],
      [['Cryo Beam', 'Your new main gun. Slows and hurts whatever you sweep'], ['Rail Driver', 'Shots that go through everything in line'], ['Gravity Charge', 'Pulls a crowd together, then bursts']],
      ['Deep frame', 'Ice frame', 'Halo of ice', 'Isla, the Undertow']),
    forks: forks('Rebuild the beam',
      way('Twin Current', 'One more beam, each 70% as strong', gun('cryo-beam', { dps: 0.7 }, { beams: 1 })),
      way('Deep Cold', 'The beam hurts 45% more', gun('cryo-beam', { dps: 1.45 })),
      way('Long winter', 'Slows last twice as long', stat('slow-time', 1)),
      way('Ice breaker', 'Slowed enemies take 25% more damage', { kind: 'behaviour', hook: 'shatter', params: { bonus: 0.25 } })),
  },
];
/** Level that opens each weapon, the skill, the side slots, and what the last levels bring. */
export const PATH_AT = { weapons: [6, 8, 11], evolve: 6, skill: 7, sides: [10, 13], forks: [16, 18], skillTwice: 17, headStart: 19, final: 20 } as const;
/** Extra damage of the final machine. */
export const FINAL_DAMAGE = 0.25;
