import type { PathDef, RoadStep } from '../contracts/content';

const step = (level: number, kind: RoadStep['kind'], title: string, text: string): RoadStep => ({ level, kind, title, text });

/** The starter is a pile of scrap. Five levels, then it becomes a real robot. */
export const RUSTY_ROAD: readonly RoadStep[] = [
  step(1, 'weapon', 'Popgun', 'One barrel. It mostly works'),
  step(3, 'look', 'Two matching feet', 'Rusty stops leaning'),
  step(5, 'path', 'Choose a path', 'Rebuild Rusty as a missile, laser or storm robot'),
];

/** Ten levels, and every one with a mark on it changes something. The player sees the whole road. */
export const PATHS: readonly PathDef[] = [
  {
    id: 'missile', name: 'Missile', text: 'Volleys that hunt, rockets that flatten a crowd', colour: 'green',
    robots: ['rook', 'hive'], weapons: ['seeker-missiles', 'siege-rocket', 'gravity-charge'],
    road: [
      step(1, 'weapon', 'Seeker Missiles', 'Your new main gun. Volleys curve to whatever you aim near'),
      step(2, 'skill', 'Robot skill', 'One big button for bad moments'),
      step(3, 'weapon', 'Siege Rocket', 'Slow, with a huge blast'),
      step(4, 'look', 'Heavier armour', 'A new look and a stronger skill'),
      step(5, 'side', 'Side slot', 'Carry a weapon from another path'),
      step(6, 'robot', 'Hive', 'A drone carrier. Swap robots whenever you like'),
      step(6, 'weapon', 'Gravity Charge', 'Pulls a crowd together, then bursts'),
      step(7, 'look', 'War frame', 'A new look and a stronger skill'),
      step(8, 'side', 'Second side slot', 'Five weapons at once'),
      step(10, 'look', 'Final form', 'The last look and the best skill'),
    ],
  },
  {
    id: 'laser', name: 'Laser', text: 'A beam that never stops. Sweep it, melt them, freeze the rest', colour: 'red',
    robots: ['juno', 'isla'], weapons: ['lance-laser', 'cryo-beam', 'scorch-jet'],
    road: [
      step(1, 'weapon', 'Lance Laser', 'Your new main gun. A beam along your aim that burns hotter on one target'),
      step(2, 'skill', 'Robot skill', 'One big button for bad moments'),
      step(3, 'weapon', 'Cryo Beam', 'Slows whatever it touches'),
      step(4, 'look', 'Racing frame', 'A new look and a stronger skill'),
      step(5, 'side', 'Side slot', 'Carry a weapon from another path'),
      step(6, 'robot', 'Isla', 'A deep-sea machine. Swap robots whenever you like'),
      step(6, 'weapon', 'Scorch Jet', 'Burns everything close to the city'),
      step(7, 'look', 'Hot frame', 'A new look and a stronger skill'),
      step(8, 'side', 'Second side slot', 'Five weapons at once'),
      step(10, 'look', 'Final form', 'The last look and the best skill'),
    ],
  },
  {
    id: 'storm', name: 'Storm', text: 'Shots through a whole line, lightning, and a shield over the city', colour: 'blue',
    robots: ['bram', 'nix'], weapons: ['rail-driver', 'arc-coil', 'shield-pylon'],
    road: [
      step(1, 'weapon', 'Rail Driver', 'Your new main gun. Each shot goes through everything in line'),
      step(2, 'skill', 'Robot skill', 'One big button for bad moments'),
      step(3, 'weapon', 'Arc Coil', 'Lightning that jumps between enemies'),
      step(4, 'look', 'Builder frame', 'A new look and a stronger skill'),
      step(5, 'side', 'Side slot', 'Carry a weapon from another path'),
      step(6, 'robot', 'Nix', 'An enemy machine that changed sides. Swap robots whenever you like'),
      step(6, 'weapon', 'Shield Pylon', 'A barrier that bursts when broken'),
      step(7, 'look', 'Storm frame', 'A new look and a stronger skill'),
      step(8, 'side', 'Second side slot', 'Five weapons at once'),
      step(10, 'look', 'Final form', 'The last look and the best skill'),
    ],
  },
];
/** Path level that opens each of the path's own weapons, the second robot, the skill and the side slots. */
export const PATH_AT = { weapons: [1, 3, 6], robot: 6, skill: 2, sides: [5, 8] } as const;
