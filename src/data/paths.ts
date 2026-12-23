import type { CardEffect, PathDef, RoadStep, TraitOption } from '../contracts/content';
import type { StatId } from '../contracts/content';
import type { WeaponId } from '../contracts/ids';

const step = (level: number, kind: RoadStep['kind'], title: string, text: string): RoadStep => ({ level, kind, title, text });
const stat = (id: StatId, amount: number): CardEffect => ({ kind: 'stat', stat: id, amount });
const gun = (weapon: WeaponId, mul: Readonly<Record<string, number>>, add: Readonly<Record<string, number>> = {}): CardEffect => ({ kind: 'weapon', weapon, mul, add });
const all = (...effects: CardEffect[]): CardEffect => ({ kind: 'all', effects });
const way = (name: string, text: string, effect: CardEffect): TraitOption => ({ name, text, effect });
const none = all();
const forks = (names: readonly [string, string], a: TraitOption, b: TraitOption, gunTitle: string, c: TraitOption, d: TraitOption, e: TraitOption, f: TraitOption): PathDef['forks'] =>
  [{ level: 11, title: `${names[0]} or ${names[1]}?`, options: [a, b] }, { level: 16, title: gunTitle, options: [c, d] }, { level: 18, title: 'What is it for?', options: [e, f] }];

type Named = readonly [title: string, text: string];
/** Everything on a path is bought with coins, one thing after the other. Every purchase has a name, and the player sees the whole road from the first day. `level` counts what was bought. */
function road(evolve: Named, main: Named, second: Named, again: Named, third: Named): readonly RoadStep[] {
  return [
    step(6, 'evolve', ...evolve),
    step(6, 'weapon', ...main),
    step(7, 'skill', 'Robot skill', 'One big button for bad moments'),
    step(8, 'weapon', ...second),
    step(9, 'look', 'Heavier armour', 'A new look and a stronger skill'),
    step(10, 'side', 'Side slot', 'Carry a weapon from another path'),
    step(11, 'fork', ...again),
    step(12, 'weapon', ...third),
    step(12, 'look', 'War frame', 'A new look and a stronger skill'),
    step(13, 'side', 'Second side slot', 'Five weapons at once'),
    step(14, 'power', 'Bigger reactor', 'More damage and a tougher city'),
    step(15, 'look', 'Elite form', 'A new look and the best skill'),
    step(16, 'fork', 'Rebuild the main gun', 'Two ways to go. Switch whenever you like'),
    step(17, 'power', 'Skill, twice', 'The skill can store two uses'),
    step(18, 'fork', 'Pick a purpose', 'Two ways to go. Switch whenever you like'),
    step(19, 'power', 'Head start', 'The third weapon starts every run at rank 2'),
    step(20, 'look', 'The final machine', 'The last and greatest look, and 25% more damage'),
  ];
}

/** The barebones robot everybody starts with. Four cheap things to buy, then a path. */
export const RUSTY_ROAD: readonly RoadStep[] = [
  step(1, 'weapon', 'Popgun', 'One barrel. It mostly works'),
  step(2, 'power', 'Tighter screws', 'Fewer parts fall off'),
  step(3, 'look', 'Two matching feet', 'Rusty stops leaning'),
  step(4, 'power', 'A real battery', 'No more lemons'),
  step(5, 'look', 'A coat of paint', 'Rusty stands up straight'),
  step(6, 'evolve', 'Choose your path', 'Missile, laser or blade'),
];

export const PATHS: readonly PathDef[] = [
  {
    id: 'missile', name: 'Missile', text: 'Volleys that hunt, rockets that flatten a crowd', colour: 'green',
    robots: ['rook', 'hive'], weapons: ['seeker-missiles', 'siege-rocket', ['gravity-charge', 'arc-coil']],
    road: road(['Rook', 'A stubborn siege robot'], ['Seeker Missiles', 'Your new main gun. Volleys curve to whatever you aim near'], ['Siege Rocket', 'Slow, with a huge blast'],
      ['Evolve again', 'Stay Rook for bigger blasts, or become Hive and let drones hunt'], ['Third weapon', 'Gravity Charge for Rook, Arc Coil for Hive']),
    forks: forks(['Rook', 'Hive'],
      way('Rook', 'Bigger blasts, and a barrage across the whole sky', none),
      way('Hive', 'More missiles, stronger green hits and hunting drones', none),
      'Rebuild the missiles',
      way('Flock', 'Twice the missiles, each 58% as strong', gun('seeker-missiles', { count: 2, damage: 0.58, miniDamage: 0.58 })),
      way('Harpoon', 'Pierce one more enemy. +60% damage, +25% reload time', gun('seeker-missiles', { damage: 1.6, cooldown: 1.25 }, { pierce: 1 })),
      way('Crowd breaker', 'Every blast is 25% wider', stat('splash-radius', 0.25)),
      way('Giant breaker', '+50% boss damage and +25% Seeker impact damage', all(stat('boss-damage', 0.5), gun('seeker-missiles', { damage: 1.25 })))),
  },
  {
    id: 'laser', name: 'Laser', text: 'A beam that never stops. Melt them or freeze them', colour: 'red',
    robots: ['juno', 'isla'], weapons: ['lance-laser', 'cryo-beam', ['scorch-jet', 'gravity-charge']],
    road: road(['Juno', 'A reckless racer rebuilt as a gunner'], ['Lance Laser', 'Your new main gun. A beam along your aim that burns hotter on one target'], ['Cryo Beam', 'Slows whatever it touches'],
      ['Evolve again', 'Stay Juno for heat and speed, or become Isla and freeze the sky'], ['Third weapon', 'Scorch Jet for Juno, Gravity Charge for Isla']),
    forks: forks(['Juno', 'Isla'],
      way('Juno', 'Faster fire, more red damage, and an overdrive', none),
      way('Isla', 'Longer slows that make enemies weaker, and a deep freeze', none),
      'Rebuild the laser',
      way('Needle', 'Heats up twice as fast', gun('lance-laser', { rampTicks: 0.5 })),
      way('Fan', 'One more beam, each 65% as strong', gun('lance-laser', { dps: 0.65 }, { beams: 1 })),
      way('Burner', '+35% red damage', stat('damage-red', 0.35)),
      way('Ice breaker', 'Slowed enemies take 25% more damage', { kind: 'behaviour', hook: 'shatter', params: { bonus: 0.25 } })),
  },
  {
    id: 'blade', name: 'Blade', text: 'Spinning blades that slice through everything and come back', colour: 'blue',
    robots: ['nix', 'bram'], weapons: ['buzz-blade', 'arc-coil', ['rail-driver', 'shield-pylon']],
    road: road(['Nix', 'All claws and edges, built from enemy scrap'], ['Buzz Blade', 'Your new main gun. A blade slices along your aim, then comes back the same way'], ['Arc Coil', 'Lightning that jumps between enemies'],
      ['Evolve again', 'Stay Nix for extra card choices, or become Bram and build a fortress'], ['Third weapon', 'Rail Driver for Nix, Shield Pylon for Bram']),
    forks: forks(['Nix', 'Bram'],
      way('Nix', 'One more card to choose from, and all three fusions at once', none),
      way('Bram', 'Wall guns are 40% stronger, a tougher city, and a barrier', none),
      'Rebuild the blade',
      way('Pair', 'One more blade per throw, each 80% as strong', gun('buzz-blade', { damage: 0.8 }, { count: 1 })),
      way('Guillotine', '60% wider blades, +30% damage, +20% reload time', gun('buzz-blade', { damage: 1.3, width: 1.6, cooldown: 1.2 })),
      way('Finisher', 'Finishes non-bosses below 12% health', { kind: 'behaviour', hook: 'execute', params: { share: 0.12 } }),
      way('Foreman', 'Wall guns are 50% stronger, and the city has 60 more health', all(stat('turret-power', 0.5), { kind: 'flat', flat: 'base-hp', amount: 60 }))),
  },
];
/** Level that opens each weapon, the skill, the side slots and the forks, and what the last levels bring. */
export const PATH_AT = { evolve: 6, weapons: [6, 8, 12], skill: 7, sides: [10, 13], forks: [11, 16, 18], skillTwice: 17, headStart: 19, final: 20 } as const;
/** Extra damage of the final machine. */
export const FINAL_DAMAGE = 0.25;
