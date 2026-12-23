import type { CardEffect } from '../contracts/content';
import type { StageId, WeaponId } from '../contracts/ids';
import type { Feature } from '../contracts/meta';
import type { RunResult } from '../contracts/sim';
import { familyCounts } from './families';

/** Cards of one colour that the second star asks for. More than a power needs, so it takes a plan. */
export const STAR_FAMILY = 8;

/** Their positions are the goal numbers stored in a save. */
export const STAR_GOALS = [
  { text: 'Win', met: (r: RunResult) => r.won },
  { text: `Win with ${STAR_FAMILY} cards of one colour`, met: (r: RunResult) => r.won && Object.values(familyCounts(r.cards)).some((n) => n >= STAR_FAMILY) },
  { text: 'Win with the city at full health', met: (r: RunResult) => r.won && r.hp >= r.maxHp },
] as const;

/** Prices, pay and unlocks. Nothing costs money, nothing is lost by losing. */
export const ECONOMY = {
  /** Every finished run pays this, win or lose. Enough for one upgrade even after the worst run. */
  base: 20,
  perWave: 10,
  win: 40,
  firstWin: 80,
  /** Once per goal, scaled by stage. */
  star: 60,
  /** Extra Power for unlocking a part ability, even on the starter robot. */
  partMarkPower: 5,
  perBlocked: 3,
  /** Found on the field. */
  perElite: 10, perBoss: 25,
  /** Each stage after the first pays this much more. */
  perStage: 0.2,
  /** Elites and bosses of one run that leave a piece of gear. */
  piecesFromElites: 6,
  perAscension: 0.15,
  /** Endless pays per wave only up to here, so waiting is never the best plan. */
  endlessWaves: 60,
  /** One loose piece of gear for this many waves cleared, and one for each elite. */
  wavesPerPiece: 5,
  /** Damage and city health of every purchase on the road. */
  robot: { damage: 0.12, baseHp: 5 },
  weaponPower: 0.06,
  /** Each wall gun supports a fraction of the main arsenal. */
  turretShare: 0.06,
  /** Another path. Up to the level of the best one, its levels then cost this share: it learns from the others. */
  firstPath: 100, openPath: 250, catchUp: 0.5,
  /** Coins gathered while away. It fills up and then waits, so nothing is ever missed by not coming back sooner. */
  patrol: { hours: 8, perHour: 8, perStage: 4 },
} as const;

/** Every lost try makes the robot stronger on that stage, until it is won, and each one more than the last: a hard stage stays hard, but it is never a wall. A try counts from this wave on. */
export const LESSON = { damage: 0.04, more: 0.01, most: 20, fromWave: 3 } as const;
export function lessonOf(losses = 0): number {
  const n = Math.min(LESSON.most, losses);
  return n * (LESSON.damage + LESSON.more * n);
}

export const starPay = (stage: StageId): number => Math.round(ECONOMY.star * (1 + ECONOMY.perStage * (stage - 1)));

/** Missions, loose gear and what the home screen suggests. `goodChance`: how often a loose piece is Good and not Common. */
export const PROGRESSION = {
  activeMissions: 3,
  missionsPerCrate: 3,
  healthyAbove: 80,
  goodChance: 0.1,
  milestoneRange: 4,
} as const;

/** Cost to reach a level, by the level reached. The first few come fast, the last ones are a goal. */
export const partCost = (to: number): number => Math.round(8 + 4 * (to - 1) + 0.5 * (to - 1) * (to - 1));
/** What each purchase on the road costs. Up to 5 it is Rusty. 6 is the path itself, see `firstPath` and `openPath`. */
export const levelCost = (to: number): number => (to < 6 ? [20, 30, 45, 60][to - 2]! : 60 + 20 * (to - 7) + (to - 7) * (to - 7));
export const weaponCost = (to: number): number => 20 + 10 * (to - 2);
export const RUSTY_MAX = 5, PATH_MAX = 20, WEAPON_MAX = 40, TURRET_MAX = 20;

/** One new system at a time. `rusty` is Rusty's level, `path` any path owned. */
export const FEATURE_UNLOCK: Readonly<Record<Feature, { readonly runs?: number; readonly stage?: StageId; readonly rusty?: number; readonly path?: true; readonly title: string; readonly text: string }>> = {
  crates: { runs: 1, title: 'Crates', text: 'Open them for gear. Three alike make one better' },
  orders: { runs: 2, title: 'Missions', text: 'Three small goals that pay coins. A new one arrives when you finish one' },
  turrets: { runs: 3, title: 'Wall guns', text: 'Buy guns for the city wall. They fire on their own' },
  path: { rusty: 5, title: 'Paths', text: 'Choose what Rusty becomes: missile, laser or blade' },
  weapons: { path: true, title: 'Weapons', text: 'Raise the weapons of your path, and choose how they grow' },
  patrol: { stage: 1, title: 'Patrol', text: 'Your robot gathers coins while you are away' },
  endless: { stage: 3, title: 'Endless', text: 'No final wave. How far can you get?' },
  colour: { stage: 10, title: 'Your colour', text: 'Choose a colour. Every run now starts with a card of it' },
  ascension: { stage: 30, title: 'Ascension', text: 'Ten harder versions of the whole campaign, with better pay' },
};

export interface OrderDef {
  readonly id: string;
  readonly text: string;
  /** Which count of a finished run it adds up. See `countRun` in src/meta/counts.ts. */
  readonly count: string;
  readonly need: number;
  readonly coins: number;
  /** Must be done within one run. */
  readonly oneRun?: boolean;
  readonly weapon?: WeaponId;
  /** Only offered after this stage is won. */
  readonly stage?: StageId;
}
export const ORDERS: readonly OrderDef[] = [
  { id: 'kills-150', text: 'Destroy 150 machines', count: 'kills', need: 150, coins: 25 },
  { id: 'waves-20', text: 'Survive 20 waves', count: 'waves', need: 20, coins: 25 },
  { id: 'elites-3', text: 'Destroy 3 elites', count: 'elites', need: 3, coins: 30 },
  { id: 'missile-damage', text: 'Deal 6,000 damage with Seeker Missiles', count: 'damage:seeker-missiles', need: 6000, coins: 30, weapon: 'seeker-missiles' },
  { id: 'fusion-2', text: 'Make 2 fusions', count: 'fusions', need: 2, coins: 25 },
  { id: 'block-4', text: 'Stop 4 boss attacks', count: 'blocked', need: 4, coins: 35 },
  { id: 'picks-15', text: 'Take 15 cards in one run', count: 'cards', need: 15, coins: 30, oneRun: true },
  { id: 'laser-damage', text: 'Deal 6,000 damage with Lance Laser', count: 'damage:lance-laser', need: 6000, coins: 30, weapon: 'lance-laser' },
  { id: 'win-1', text: 'Win a run', count: 'wins', need: 1, coins: 30 },
  { id: 'rocket-damage', text: 'Deal 5,000 damage with Siege Rocket', count: 'damage:siege-rocket', need: 5000, coins: 30, weapon: 'siege-rocket' },
  { id: 'kills-run', text: 'Destroy 200 machines in one run', count: 'kills', need: 200, coins: 35, oneRun: true },
  { id: 'cryo-damage', text: 'Deal 3,000 damage with Cryo Beam', count: 'damage:cryo-beam', need: 3000, coins: 30, weapon: 'cryo-beam' },
  { id: 'healthy', text: 'Win with the city above 80 health', count: 'healthy', need: 1, coins: 40 },
  { id: 'blade-damage', text: 'Deal 6,000 damage with Buzz Blade', count: 'damage:buzz-blade', need: 6000, coins: 30, weapon: 'buzz-blade' },
  { id: 'rail-damage', text: 'Deal 6,000 damage with Rail Driver', count: 'damage:rail-driver', need: 6000, coins: 35, weapon: 'rail-driver' },
  { id: 'boss-2', text: 'Destroy 2 bosses', count: 'bosses', need: 2, coins: 40, stage: 1 },
  { id: 'fusion-run', text: 'Make 2 fusions in one run', count: 'fusions', need: 2, coins: 40, oneRun: true, stage: 1 },
  { id: 'arc-damage', text: 'Deal 6,000 damage with Arc Coil', count: 'damage:arc-coil', need: 6000, coins: 35, weapon: 'arc-coil' },
  { id: 'block-run', text: 'Stop 4 boss attacks in one run', count: 'blocked', need: 4, coins: 45, oneRun: true, stage: 2 },
  { id: 'kills-600', text: 'Destroy 600 machines', count: 'kills', need: 600, coins: 50, stage: 2 },
  { id: 'gravity-damage', text: 'Deal 3,000 damage with Gravity Charge', count: 'damage:gravity-charge', need: 3000, coins: 35, weapon: 'gravity-charge' },
  { id: 'win-3', text: 'Win 3 runs', count: 'wins', need: 3, coins: 60, stage: 2 },
  { id: 'scorch-damage', text: 'Deal 6,000 damage with Scorch Jet', count: 'damage:scorch-jet', need: 6000, coins: 35, weapon: 'scorch-jet' },
  { id: 'fusion-3-run', text: 'Make all 3 fusions in one run', count: 'fusions', need: 3, coins: 60, oneRun: true, stage: 3 },
  { id: 'endless-20', text: 'Reach wave 20 in Endless', count: 'endlessWave', need: 20, coins: 60, oneRun: true, stage: 3 },
];

export interface AchievementDef { readonly id: string; readonly name: string; readonly text: string; readonly count: string; readonly need: number; readonly coins: number }
const steps = (id: string, count: string, text: (n: string) => string, list: readonly (readonly [string, number, number])[]): AchievementDef[] =>
  list.map(([name, need, coins]) => ({ id: `${id}-${need}`, name, text: text(need.toLocaleString('en-US')), count, need, coins }));
/** One-time goals. Counts come from the save's lifetime counts or its present state. */
export const ACHIEVEMENTS: readonly AchievementDef[] = [
  ...steps('kills', 'kills', (n) => `Destroy ${n} machines`, [['First shift', 100, 20], ['Clean skies', 1000, 40], ['Wrecking yard', 5000, 80], ['Nothing gets through', 20000, 150], ['A sky without end', 100000, 800]]),
  ...steps('bosses', 'bosses', (n) => (n === '1' ? 'Destroy a boss' : `Destroy ${n} bosses`), [['Bigger they are', 1, 40], ['Giant hunter', 10, 80], ['Boss of bosses', 40, 150], ['Trophy hall', 150, 600]]),
  ...steps('stages', 'stages', (n) => (n === '1' ? 'Win a stage' : `Win ${n} stages`), [['City holds', 1, 30], ['On the map', 3, 50], ['Halfway home', 5, 80], ['Last one standing', 10, 200], ['Beyond the wall', 20, 600], ['The machine stops', 30, 1500]]),
  ...steps('blocked', 'blocked', (n) => `Stop ${n} boss attacks`, [['Not today', 5, 30], ['Steady hands', 40, 80], ['Untouchable', 150, 150]]),
  ...steps('fusions', 'fusions', (n) => (n === '1' ? 'Make a fusion' : `Make ${n} fusions`), [['Mixed signals', 1, 20], ['Full spectrum', 25, 60], ['Pure light', 100, 120]]),
  ...steps('elites', 'elites', (n) => `Destroy ${n} elites`, [['Core collector', 10, 30], ['Core hoarder', 80, 100]]),
  ...steps('robots', 'robots', (n) => `Own ${n} robots`, [['Company', 2, 40], ['Garage band', 4, 100], ['Full hangar', 7, 300]]),
  ...steps('pathMax', 'pathMax', (n) => `Raise a path to level ${n}`, [['All grown up', 9, 40], ['Heavy frame', 12, 80], ['The final machine', 20, 400]]),
  ...steps('weaponMax', 'weaponMax', (n) => `Raise a weapon to level ${n}`, [['First trait', 5, 20], ['Well oiled', 10, 40], ['Masterwork', 20, 120], ['One of a kind', 40, 800]]),
  ...steps('partMax', 'partMax', (n) => `Raise a part to level ${n}`, [['Oiled up', 5, 20], ['Overbuilt', 15, 80], ['Heavy duty', 30, 300], ['No room left', 60, 1500]]),
  ...steps('tierMax', 'tierMax', (n) => `Own a piece of ${['', 'Common', 'Good', 'Rare', 'Epic', 'Legendary'][Number(n)]} gear`, [['Shiny', 3, 30], ['Purple reign', 4, 80], ['Museum piece', 5, 300]]),
  ...steps('merges', 'merges', (n) => (n === '1' ? 'Merge gear once' : `Merge gear ${n} times`), [['Three into one', 1, 10], ['Scrapyard chef', 30, 100]]),
  ...steps('endless', 'endless', (n) => `Reach wave ${n} in Endless`, [['Still here', 20, 50], ['Night shift', 35, 100], ['No sunrise', 60, 200]]),
  ...steps('ascension', 'ascension', (n) => `Clear Ascension ${n}`, [['Higher', 1, 100], ['Highest', 10, 500]]),
];

export const robotLevelEffect = (level: number): CardEffect => ({ kind: 'all', effects: [
  { kind: 'stat', stat: 'damage', amount: ECONOMY.robot.damage * (level - 1) },
  { kind: 'flat', flat: 'base-hp', amount: ECONOMY.robot.baseHp * (level - 1) },
] });
export const weaponLevelEffect = (weapon: WeaponId, level: number): CardEffect => ({ kind: 'weapon', weapon, add: { power: ECONOMY.weaponPower * (level - 1) } });
