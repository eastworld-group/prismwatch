import type { TurretDef } from '../contracts/content';
import type { StageId } from '../contracts/ids';

/** Guns for the city wall, cheapest first. They help, and the aim still wins the game. */
export const TURRETS: readonly TurretDef[] = [
  {
    id: 'missile-rack', name: 'Missile Rack', cost: 60, job: 'Homing missiles', text: 'Fires homing missiles at whatever is lowest',
    stats: { damage: 2, speed: 9, turn: 0.2, cooldown: 150, count: 1, splash: 0 },
    steps: [
      { level: 5, text: 'Fires 2 missiles at once', stats: { count: 2 } },
      { level: 10, text: 'Missiles explode', stats: { splash: 44 } },
      { level: 15, text: 'Fires 4 missiles at once', stats: { count: 4 } },
      { level: 20, text: 'Fires twice as often', stats: { cooldown: 75 } },
    ],
  },
  {
    id: 'chatter-gun', name: 'Chatter Gun', cost: 120, job: 'Fast little shots', text: 'Never stops shooting at the nearest enemy',
    stats: { damage: 0.36, speed: 13, cooldown: 24, count: 1, pierce: 1 },
    steps: [
      { level: 5, text: 'A second barrel', stats: { count: 2 } },
      { level: 10, text: 'Shots go through 2 enemies', stats: { pierce: 2 } },
      { level: 15, text: 'Fires 50% faster', stats: { cooldown: 16 } },
      { level: 20, text: 'Four barrels', stats: { count: 4 } },
    ],
  },
  {
    id: 'cold-lamp', name: 'Cold Lamp', cost: 180, job: 'Slows enemies', text: 'Holds the lowest enemy in a freezing light',
    stats: { damage: 0.15, cooldown: 12, count: 1, slow: 0.35, slowTicks: 30 },
    steps: [
      { level: 5, text: 'Slows by half', stats: { slow: 0.5 } },
      { level: 10, text: 'Holds 2 enemies', stats: { count: 2 } },
      { level: 15, text: 'Hurts three times as much', stats: { damage: 0.45 } },
      { level: 20, text: 'Holds 4 enemies', stats: { count: 4 } },
    ],
  },
  {
    id: 'spark-pole', name: 'Spark Pole', cost: 260, job: 'Jumping lightning', text: 'Lightning that jumps through a crowd',
    stats: { damage: 1, cooldown: 130, jumps: 2 },
    steps: [
      { level: 5, text: 'Jumps to 4 enemies', stats: { jumps: 4 } },
      { level: 10, text: 'Stuns for half a second', stats: { stunTicks: 30 } },
      { level: 15, text: 'Jumps to 7 enemies', stats: { jumps: 7 } },
      { level: 20, text: 'Strikes twice as often', stats: { cooldown: 65 } },
    ],
  },
  {
    id: 'repair-crane', name: 'Repair Crane', cost: 340, job: 'Mends the city', text: 'Repairs the city while you fight',
    stats: { heal: 0.6, cooldown: 480, barrier: 0 },
    steps: [
      { level: 5, text: 'Repairs every 6 seconds', stats: { cooldown: 360 } },
      { level: 10, text: 'Every wave starts with a small barrier', stats: { barrier: 12 } },
      { level: 15, text: 'Repairs twice as much', stats: { heal: 1.2 } },
      { level: 20, text: 'A barrier twice as strong', stats: { barrier: 24 } },
    ],
  },
  {
    id: 'scrap-mortar', name: 'Scrap Mortar', cost: 450, job: 'Big slow blasts', text: 'Lobs scrap into the thickest crowd',
    stats: { damage: 1.5, speed: 6, turn: 0.12, cooldown: 260, splash: 78, fire: 0 },
    steps: [
      { level: 5, text: 'A wider blast', stats: { splash: 104 } },
      { level: 10, text: 'The crater burns for 3 seconds', stats: { fire: 180, fireShare: 0.3 } },
      { level: 15, text: 'Hits twice as hard', stats: { damage: 3 } },
      { level: 20, text: 'Fires twice as often', stats: { cooldown: 130 } },
    ],
  },
];
/** Extra strength of every level after the first. The robot's own damage bonus counts for a turret too, at this share, so it never falls behind. */
export const TURRET = {
  power: 0.74, robotShare: 0.5,
  /** Of the city's full health, the most that one repair of the crane gives back. */
  mostRepair: 0.03,
  /** The joints the guns turn on, matching the drawing. Shots start there and come out of the muzzle. The robot stands between 1 and 2, and the buttons in the corners leave this much room. */
  pads: [{ x: 132, y: 883 }, { x: 189, y: 883 }, { x: 351, y: 883 }, { x: 408, y: 883 }],
  /** Stage that opens each pad. The first is there from the start. */
  opensAt: [null, 1, 3, 5] as readonly (StageId | null)[],
} as const;
/** To reach a level, from 2 on. */
export const turretCost = (to: number): number => 25 + 12 * (to - 2) + (to - 2) * (to - 2);
