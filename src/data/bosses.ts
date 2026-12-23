import type { BossAttackDef, BossDef } from '../contracts';

export const BOSS = {
  arrival: 90, swayTicks: 480, stun: 120, exposed: 1.5,
  /** How much slower Auto-aim fills a mark. */
  autoFill: 0.5, secondAt: 0.5, slowShare: 0.5,
  overtime: 2400, escortInterval: 360, escort: 'scout', escortCount: 2,
  escortPoints: 70,
  /** This long into overtime the boss stops mending, and every escort interval costs the base more. No fight lasts forever. */
  rage: 1200, rageDamage: 6,
} as const;

function mark(x: number, y: number, need = 30) {
  return { x, y, need, radius: 36 };
}

function attack(id: string, name: string, warnTicks: number, restTicks: number,
  marks: BossAttackDef['marks'], hit: BossAttackDef['hit']): BossAttackDef {
  return { id, name, warnTicks, restTicks, marks, hit };
}

const mouths = [mark(-146, 24, 15), mark(0, 48, 15), mark(146, 24, 15)];
const fans = [mark(-120, 12, 15), mark(120, 12, 15)];

export const BOSSES: readonly BossDef[] = [
  {
    id: 'rivetmaw', name: 'Rivetmaw', text: 'Stop the pistons. Sweep both arms when the jaws open.',
    hp: 3010, armour: 0, radius: 92, y: 210, sway: 28,
    attacks: [
      attack('pile-driver', 'Pile-driver', 120, 120, [mark(-150, 50, 24)], { damage: 12 }),
      attack('cannon', 'Rivet cannon', 150, 90, [mark(150, 50, 36)], { damage: 18 }),
      attack('clamp', 'Crushing clamp', 180, 60, [mark(-150, 50, 18), mark(150, 50, 18)], { damage: 24 }),
    ],
    second: { rest: 0.8, attacks: [
      attack('jaw', 'Jaw slam', 120, 120, [mark(0, 0)], { damage: 16 }),
    ] },
  },
  {
    id: 'spindle-nest', name: 'Spindle Nest', text: 'Seal the hatch and sweep the eggs before the swarm hatches.',
    hp: 2940, armour: 0, radius: 88, y: 195, sway: 52,
    attacks: [
      attack('brood', 'Brood hatch', 120, 120, [mark(-102, 24)], { spawn: { enemy: 'splitter', count: 2 } }),
      attack('swarm', 'Egg rack', 150, 120, mouths, { spawn: { enemy: 'swarmer', count: 8 } }),
      attack('weld', 'Welding arm', 180, 90, [mark(128, -20)], { heal: 0.08 }),
    ],
    second: { rest: 0.75, attacks: [
      attack('spindle', 'Spindle strike', 120, 90, [mark(102, 24)], { damage: 18 }),
    ] },
  },
  {
    id: 'kilnback', name: 'Kilnback', text: 'Vent the furnace before it welds a fresh shell.',
    hp: 3010, armour: 1, radius: 98, y: 220, sway: 36,
    attacks: [
      attack('flame', 'Furnace jet', 120, 120, [mark(-112, 35)], { damage: 15 }),
      attack('mortar', 'Slag mortar', 180, 90, [mark(0, -75)], { damage: 20 }),
      attack('seal', 'Armour seal', 120, 120, [mark(110, -26)], { shield: 0.12 }),
    ],
    second: { rest: 0.7, attacks: [
      attack('vents', 'Twin vents', 150, 90, fans, { damage: 25 }),
    ] },
  },
  {
    id: 'splitjaw', name: 'Splitjaw', text: 'Cut the cable to stop the two heads sharing power.',
    hp: 3170, armour: 0, radius: 95, y: 210, sway: 68,
    attacks: [
      attack('crossfire', 'Crossfire', 120, 90, [mark(-128, 12)], { damage: 15 }),
      attack('transfer', 'Power transfer', 180, 120, [mark(0, 10)], { heal: 0.06, shield: 0.06 }),
      attack('dive', 'Diving bite', 150, 90, [mark(128, 80)], { damage: 25 }),
    ],
    second: { rest: 0.7, attacks: [
      attack('pincer', 'Pincer rush', 150, 120, fans, { damage: 15, spawn: { enemy: 'weaver', count: 2 } }),
    ] },
  },
  {
    id: 'hail-cabinet', name: 'Hail Cabinet', text: 'Sweep the fans to keep your weapons from icing over.',
    hp: 3060, armour: 0.5, radius: 86, y: 190, sway: 48,
    attacks: [
      attack('spear', 'Ice spear', 120, 90, [mark(0, 95)], { damage: 15 }),
      attack('blizzard', 'Blizzard', 180, 120, fans, { damage: 20, jamTicks: 180 }),
      attack('pump', 'Coolant theft', 120, 90, [mark(88, -34)], { heal: 0.08 }),
    ],
    second: { rest: 0.65, attacks: [
      attack('radiator', 'Cold snap', 120, 120, [mark(-85, -40, 40)], { damage: 20, jamTicks: 120 }),
    ] },
  },
  {
    id: 'siege-parliament', name: 'Siege Parliament', text: 'Silence all three mouths. Hold the middle one for the final verdict.',
    hp: 3360, armour: 1, radius: 108, y: 216, sway: 55,
    attacks: [
      attack('bombardment', 'Bombardment', 180, 150, mouths, { damage: 15 }),
      attack('decree', 'Shield decree', 120, 120, [mark(-96, -64)], { shield: 0.12 }),
      attack('verdict', 'Final verdict', 180, 150, [mark(0, 48, 60)], { damage: 25 }),
    ],
    second: { rest: 0.7, attacks: [
      attack('quorum', 'War council', 150, 120, mouths, { damage: 20, spawn: { enemy: 'warden', count: 2 } }),
    ] },
  },
];
