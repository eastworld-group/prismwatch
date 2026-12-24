import type { BossAttackDef, BossDef, BossState } from '../contracts';
import { LATE_BOSSES } from './lateBosses';

export const BOSS = {
  arrival: 90, swayTicks: 480, stun: 120, exposed: 1.5,
  /** How much slower Auto-aim fills a mark. */
  autoFill: 0.5, secondAt: 0.5, slowShare: 0.5,
  /** A small boss, and the bosses of Endless, have their own share of the numbers below. The campaign has one for each stage in `TUNING.bossHp`. */
  miniSize: 0.5, miniHp: 0.286, endlessHp: 5, miniTicks: 2400,
  pourStun: 240, tangledTurn: 0.5,
  overtime: 1800, escortInterval: 360, escort: 'scout', escortCount: 2,
  escortPoints: 70,
  /** This long into overtime the boss stops mending, and every escort interval costs the base more. No fight lasts forever. */
  rage: 600, rageDamage: 10,
} as const;

/** What the picture of a boss reads. Nothing is going on. */
export const restingTrait = () => ({ shut: 0, sunk: 0, count: 0, stopped: 0, learned: null, blinked: -1 }) as BossState['trait'];

/** A boss that nobody has touched yet. */
export const restingBoss = () => ({ last: false, combo: { count: 0, left: 0, best: 0 }, spots: [] }) as Pick<BossState, 'last' | 'combo' | 'spots'>;

function mark(x: number, y: number, need = 30, radius = 36) {
  return { x, y, need, radius };
}

function attack(id: string, name: string, warnTicks: number, restTicks: number,
  marks: BossAttackDef['marks'], hit: BossAttackDef['hit'], rule?: BossAttackDef['rule']): BossAttackDef {
  return { id, name, warnTicks, restTicks, marks, hit, rule };
}

const mouths = [mark(-146, 24, 15), mark(0, 48, 15), mark(146, 24, 15)];
const fans = [mark(-120, 12, 15), mark(120, 12, 15)];
const bobbins = [-90, 0, 90].map((x, i) => ({
  ...mark(x, 32, 15), open: [i / 3, (i + 1) / 3] as const,
}));
const bubbles = [-128, 0, 128].map((x, i) => ({
  ...mark(x, 24, 14), to: { x, y: 180 + 90 * i },
}));
// Each path crosses the same gap, a little later than the one before it.
const lamps = [1, 2, 3, 4, 5].map(n => ({
  ...mark(-40 * n, 24, 12, 19), to: { x: 40 * (6 - n), y: 24 },
}));

const CITY_BOSSES: readonly BossDef[] = [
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
  {
    id: 'shuttlewight', name: 'Shuttlewight', text: 'Follow the glowing spools. Tear the net before it slows your gun.',
    hp: 3280, armour: 0, radius: 94, y: 190, sway: 140,
    attacks: [
      attack('warp-line', 'Warp Line', 180, 105, bobbins, { damage: 21 }),
      attack('tangle', 'Tangle', 150, 90, [
        { ...mark(-72, 20, 42), to: { x: -72, y: 410 } },
      ], { tangleTicks: 240 }),
      attack('rail-strike', 'Rail Strike', 150, 105, [mark(86, 0, 42)], { damage: 22 }),
    ],
    second: { rest: 0.75, attacks: [
      attack('cross-stitch', 'Cross Stitch', 180, 90, [
        { ...mark(-90, 12, 26), to: { x: 90, y: 110 } },
        { ...mark(90, 90, 26), to: { x: -90, y: 12 } },
      ], { damage: 26 }),
    ] },
  },
  {
    id: 'ladlejack', name: 'Ladlejack', text: 'Turn the crank to cut the spill. Stop it to stun the crane.',
    hp: 3440, armour: 1, radius: 100, y: 206, sway: 54,
    attacks: [
      attack('pour', 'Pour', 180, 105, [mark(-132, 32, 72, 54)], { damage: 24 }, 'part'),
      attack('slag-bubbles', 'Slag Bubbles', 135, 105, bubbles, { damage: 21 }),
      attack('iron-hook', 'Iron Hook', 150, 90, [mark(112, 72, 40)], { damage: 20 }),
    ],
    second: { rest: 0.7, attacks: [
      attack('overflow', 'Overflow', 210, 120, [mark(0, 100, 78, 48)], { damage: 30 }, 'part'),
    ] },
  },
  {
    id: 'twinpane', name: 'Twinpane', text: 'It copies itself in a mirror. Only the pane that flashes twice is real.',
    hp: 3500, armour: 0, radius: 92, y: 210, sway: 56,
    attacks: [
      attack('echo-shot', 'Echo Shot', 210, 90, [mark(146, 24, 55)], { damage: 20 }, 'mirror'),
      attack('shutter', 'Shutter', 180, 105, mouths.map(m => ({ ...m, need: 44 })),
        { spawn: { enemy: 'weaver', count: 4 } }, 'true-one'),
      attack('splinters', 'Splinters', 150, 90, fans, { damage: 22 }),
    ],
    second: { rest: 0.7, attacks: [
      attack('double-echo', 'Double Echo', 195, 105, [mark(-136, 40, 34), mark(98, -28, 34)], { damage: 28 }, 'mirror'),
    ] },
  },
  {
    id: 'hollow-crown', name: 'The Hollow Crown', text: 'Hold the gap for the lamps. You can leave the gate and come back.',
    hp: 3800, armour: 1, radius: 112, y: 204, sway: 14,
    attacks: [
      attack('procession', 'Procession', 240, 90, lamps, { damage: 25 }),
      attack('descent', 'Descent', 360, 90, [
        { ...mark(0, 20, 90, 48), to: { x: 0, y: 460 } },
      ], { damage: 28 }),
      attack('tower-bells', 'Tower Bells', 150, 90, [mark(-170, 36, 24), mark(170, 36, 24)], { damage: 24 }),
    ],
    second: { rest: 0.65, attacks: [
      attack('crownfall', 'Crownfall', 210, 120, mouths.map(m => ({ ...m, need: 26 })), { damage: 35 }),
    ] },
  },
];

/** One for every stage, in order. */
export const BOSSES: readonly BossDef[] = [...CITY_BOSSES, ...LATE_BOSSES];
