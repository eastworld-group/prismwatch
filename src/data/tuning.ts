/** Every balance number that is not a weapon, enemy, card or wave. Bots correct these. */
export const TUNING = {
  waveTicks: 1200,
  /** Spawning stops this long before the wave ends. */
  spawnTicks: 960,
  waves: 15,
  hpPerPoint: 10,
  /** Steep up to wave `lateFrom`, so every early run ends a little further on. Then gentler, so no single wave is a wall. */
  hpGrowth: { early: 1.38, late: 1.2, lateFrom: 8 },
  /** On top of the numbers in bosses.ts. */
  bossHp: 2.6,
  /** Enemy and boss health on each stage. Steepest early, where upgrades are cheapest. */
  stageHp: [1, 10, 19, 25, 38, 55, 110, 110, 210, 250],
  /** Waves with an elite. */
  eliteWaveHp: 1.35,
  /** A share of an armoured enemy's hit always gets through. */
  minHitShare: 0.2,
  baseHp: 85,
  /** Enemies crossing this line hit the base. */
  baseLine: 850,
  energyPerPoint: 1,
  energyFirstLevel: 4,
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
    autoTurn: 0.15, autoShare: 0.8, handTicks: 150,
  },
  /** How far behind the first enemy a slug can still hit another one. */
  slugCarry: 160,
  /** Waves after which somebody comes by. */
  visitors: { 5: 'mechanic', 10: 'dealer' },
  maxEnemies: 512,
  maxProjectiles: 768,
  fusion: {
    /** Both colours need a weapon of this rank. */
    rank: 2,
    yellow: { radius: 62, damageShare: 0.2 },
    cyan: { slow: 0.3, slowTicks: 45, pierceShare: 0.6 },
    magenta: { jumps: 2, range: 130, damageShare: 0.5 },
  },
} as const;
