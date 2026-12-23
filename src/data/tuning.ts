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
  stageHp: [1, 10, 19, 25, 34, 58, 110, 125, 260, 320],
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
    /** Tangents of the maximum turn per tick (3.5° auto, 1.5° assisted) and gun travel (80°). */
    autoTurn: 0.0612, assistTurn: 0.0262, widest: 5.67,
    /** Rusty lines up a new slug more slowly inside 27°. Once aligned it follows at full speed. */
    slugFineWidth: 0.5095, slugTurn: 0.0062,
    /** Keep the current threat unless another lands at least this many ticks earlier. */
    switchTicks: 24,
    /** Tangents of hand capture angles (3°, 6°, 9°), and fraction of angular error corrected. */
    assistWidth: { 1: 0.0524, 2: 0.105, 4: 0.1584 },
    assistShare: { 1: 0.65, 2: 0.95, 4: 1 },
    /** Fade out through the outer part of the cone so the gun releases smoothly. */
    assistFade: 0.18,
    /** Auto-aim's share of Locked damage and the hand's priority in real-time 60 Hz ticks. */
    autoShare: 0.65, handTicks: 150,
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
