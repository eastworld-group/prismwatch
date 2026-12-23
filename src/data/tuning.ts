/** Every balance number that is not a weapon, enemy, card or wave. Bots correct these. */
export const TUNING = {
  waveTicks: 1200,
  /** Spawning stops this long before the wave ends. */
  spawnTicks: 960,
  waves: 15,
  hpPerPoint: 10.5,
  hpGrowthPerWave: 1.13,
  /** Enemy and boss health on each stage. Steepest early, where upgrades are cheapest. */
  stageHp: [1, 2, 3.2, 5, 5.8, 7.2, 10.5, 11.2, 15, 15.5],
  /** Waves with an elite. */
  eliteWaveHp: 1.35,
  /** A share of an armoured enemy's hit always gets through. */
  minHitShare: 0.2,
  baseHp: 60,
  /** Enemies crossing this line hit the base. */
  baseLine: 850,
  energyPerPoint: 1,
  energyFirstLevel: 5,
  energyPerLevel: 3,
  rerolls: 1,
  bans: 1,
  skipRepair: 6,
  offers: 3,
  /** Where shots start, matching the robot drawing. */
  gun: { x: 302, y: 815 },
  racks: [{ x: 239, y: 810 }, { x: 232, y: 817 }, { x: 248, y: 813 }],
  /** What the gun points at is Locked: it takes more damage and every weapon prefers it. Always on, never held. */
  lock: {
    bonus: 0.25,
    /** Tangent of the cone's half angle, about 6 degrees. */
    halfWidth: 0.105,
    /** Auto-aim: how much of the way it turns each tick, its share of the bonus, and how long an aim by hand wins over it. */
    autoTurn: 0.1, autoShare: 0.6, handTicks: 150,
  },
  /** Waves after which somebody comes by. */
  visitors: { 5: 'mechanic', 10: 'dealer' },
  maxEnemies: 512,
  maxProjectiles: 768,
  fusion: {
    /** Both colours need a weapon of this rank. */
    rank: 2,
    yellow: { radius: 62, damageShare: 0.35 },
    cyan: { slow: 0.3, slowTicks: 45, pierceShare: 0.4 },
    magenta: { jumps: 2, range: 130, damageShare: 0.35 },
  },
} as const;
