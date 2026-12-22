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
  baseHp: 100,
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
  gun: { x: 316, y: 786 },
  racks: [{ x: 226, y: 780 }, { x: 216, y: 789 }, { x: 238, y: 784 }],
  focus: {
    bonus: 0.6,
    autoShare: 0.7,
    capacity: 240,
    refillPerTick: 0.5,
    /** An empty meter needs this share before the beam can start again. */
    restartShare: 0.25,
    /** Cosine of the beam's half angle, about 8.6 degrees. */
    halfAngleCos: 0.98877,
    /** Auto-Lock starts when the meter is full and runs until empty. */
  },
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
