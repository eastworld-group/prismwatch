import type { CardEffect } from '../contracts/content';
import type { RobotId, StageId, WeaponId } from '../contracts/ids';
import type { Feature } from '../contracts/meta';

/** Prices, pay and unlocks. No timers, no purchases, nothing lost by losing. */
export const ECONOMY = {
  /** Every finished run pays this, win or lose. */
  base: 40,
  perWave: 4,
  win: 25,
  firstWin: 60,
  perBlocked: 3,
  /** Each stage after the first pays this much more. */
  perStage: 0.12,
  perAscension: 0.15,
  /** Endless pays per wave only up to here, so waiting is never the best plan. */
  endlessWaves: 60,
  /** Extra damage on the newest stage for each loss in a row there, until it is won. */
  comeback: 0.1,
  comebackMax: 10,
  robot: { damage: 0.03, baseHp: 4 },
  weaponPower: 0.04,
  robotCost: { first: 40, step: 5 },
  weaponCost: { first: 20, step: 10 },
  slots: 5,
  modules: { firstRun: 5, everyRuns: 2, slotsAt: [1, 3, 6] },
} as const;

/** Cost to reach a level, by the level reached. The first few come fast, the last ones are a goal. */
export const robotCost = (to: number): number => ECONOMY.robotCost.first + ECONOMY.robotCost.step * (to - 2) * to;
export const weaponCost = (to: number): number => ECONOMY.weaponCost.first + ECONOMY.weaponCost.step * (to - 2);
export const ROBOT_MAX = 10, WEAPON_MAX = 20;

/** The stage whose first win gives it. 0 is owned from the start. */
export const ROBOT_UNLOCK: Readonly<Record<RobotId, StageId>> = { rook: 0, juno: 2, bram: 3, hive: 4, isla: 6, nix: 10 };
export const WEAPON_UNLOCK: Readonly<Record<WeaponId, StageId>> = {
  'seeker-missiles': 0, 'lance-laser': 0, 'siege-rocket': 0, 'cryo-beam': 0,
  'rail-driver': 1, 'gravity-charge': 2, 'arc-coil': 3, 'shield-pylon': 4, 'scorch-jet': 5,
};
/** One new system at a time. */
export const FEATURE_UNLOCK: Readonly<Record<Feature, { readonly runs?: number; readonly stage?: StageId; readonly title: string; readonly text: string }>> = {
  upgrades: { runs: 1, title: 'Workshop', text: 'Spend Scrap to make your robot and weapons stronger for good' },
  orders: { runs: 2, title: 'Orders', text: 'Three small goals that pay Scrap. A new one arrives when you finish one' },
  loadout: { stage: 1, title: 'Loadout', text: 'Choose which weapons can appear in a run' },
  base: { stage: 2, title: 'Base upgrades', text: 'Five branches that make every run easier' },
  modules: { runs: 5, title: 'Modules', text: 'Pick one of three, and equip what fits your build' },
  mastery: { runs: 9, title: 'Mastery', text: 'Robots and weapons earn marks for the waves they survive' },
  endless: { stage: 3, title: 'Endless', text: 'No final wave. How far can you get?' },
  ascension: { stage: 10, title: 'Ascension', text: 'Ten harder versions of the whole campaign, with better pay' },
};

/** Waves survived for each mark, and what the mark pays. */
export const MASTERY = [{ waves: 30, scrap: 40, name: 'Bronze' }, { waves: 90, scrap: 80, name: 'Silver' }, { waves: 180, scrap: 150, name: 'Gold' }] as const;

export interface OrderDef {
  readonly id: string;
  readonly text: string;
  /** Which count of a finished run it adds up. See `countRun` in src/meta/counts.ts. */
  readonly count: string;
  readonly need: number;
  readonly scrap: number;
  /** Must be done within one run. */
  readonly oneRun?: boolean;
  readonly weapon?: WeaponId;
  /** Only offered after this stage is won. */
  readonly stage?: StageId;
}
export const ORDERS: readonly OrderDef[] = [
  { id: 'kills-150', text: 'Destroy 150 machines', count: 'kills', need: 150, scrap: 25 },
  { id: 'waves-20', text: 'Survive 20 waves', count: 'waves', need: 20, scrap: 25 },
  { id: 'elites-3', text: 'Destroy 3 elites', count: 'elites', need: 3, scrap: 30 },
  { id: 'missile-damage', text: 'Deal 6,000 damage with Seeker Missiles', count: 'damage:seeker-missiles', need: 6000, scrap: 30, weapon: 'seeker-missiles' },
  { id: 'fusion-2', text: 'Make 2 fusions', count: 'fusions', need: 2, scrap: 25 },
  { id: 'block-4', text: 'Stop 4 boss attacks with Target Lock', count: 'blocked', need: 4, scrap: 35 },
  { id: 'picks-15', text: 'Take 15 cards in one run', count: 'cards', need: 15, scrap: 30, oneRun: true },
  { id: 'laser-damage', text: 'Deal 6,000 damage with Lance Laser', count: 'damage:lance-laser', need: 6000, scrap: 30, weapon: 'lance-laser' },
  { id: 'win-1', text: 'Win a run', count: 'wins', need: 1, scrap: 30 },
  { id: 'rocket-damage', text: 'Deal 5,000 damage with Siege Rocket', count: 'damage:siege-rocket', need: 5000, scrap: 30, weapon: 'siege-rocket' },
  { id: 'kills-run', text: 'Destroy 200 machines in one run', count: 'kills', need: 200, scrap: 35, oneRun: true },
  { id: 'cryo-damage', text: 'Deal 3,000 damage with Cryo Beam', count: 'damage:cryo-beam', need: 3000, scrap: 30, weapon: 'cryo-beam' },
  { id: 'healthy', text: 'Win with the base above 80 health', count: 'healthy', need: 1, scrap: 40 },
  { id: 'rail-damage', text: 'Deal 6,000 damage with Rail Driver', count: 'damage:rail-driver', need: 6000, scrap: 35, weapon: 'rail-driver' },
  { id: 'boss-2', text: 'Destroy 2 bosses', count: 'bosses', need: 2, scrap: 40, stage: 1 },
  { id: 'fusion-run', text: 'Make 2 fusions in one run', count: 'fusions', need: 2, scrap: 40, oneRun: true, stage: 1 },
  { id: 'arc-damage', text: 'Deal 6,000 damage with Arc Coil', count: 'damage:arc-coil', need: 6000, scrap: 35, weapon: 'arc-coil' },
  { id: 'block-run', text: 'Stop 4 boss attacks in one run', count: 'blocked', need: 4, scrap: 45, oneRun: true, stage: 2 },
  { id: 'kills-600', text: 'Destroy 600 machines', count: 'kills', need: 600, scrap: 50, stage: 2 },
  { id: 'gravity-damage', text: 'Deal 3,000 damage with Gravity Charge', count: 'damage:gravity-charge', need: 3000, scrap: 35, weapon: 'gravity-charge' },
  { id: 'win-3', text: 'Win 3 runs', count: 'wins', need: 3, scrap: 60, stage: 2 },
  { id: 'scorch-damage', text: 'Deal 6,000 damage with Scorch Jet', count: 'damage:scorch-jet', need: 6000, scrap: 35, weapon: 'scorch-jet' },
  { id: 'fusion-3-run', text: 'Make all 3 fusions in one run', count: 'fusions', need: 3, scrap: 60, oneRun: true, stage: 3 },
  { id: 'endless-20', text: 'Reach wave 20 in Endless', count: 'endlessWave', need: 20, scrap: 60, oneRun: true, stage: 3 },
];

export interface AchievementDef { readonly id: string; readonly name: string; readonly text: string; readonly count: string; readonly need: number; readonly scrap: number }
const steps = (id: string, count: string, text: (n: string) => string, list: readonly (readonly [string, number, number])[]): AchievementDef[] =>
  list.map(([name, need, scrap]) => ({ id: `${id}-${need}`, name, text: text(need.toLocaleString('en-US')), count, need, scrap }));
/** One-time goals. Counts come from the save's lifetime counts or its present state. */
export const ACHIEVEMENTS: readonly AchievementDef[] = [
  ...steps('kills', 'kills', (n) => `Destroy ${n} machines`, [['First shift', 100, 20], ['Clean skies', 1000, 40], ['Wrecking yard', 5000, 80], ['Nothing gets through', 20000, 150]]),
  ...steps('bosses', 'bosses', (n) => (n === '1' ? 'Destroy a boss' : `Destroy ${n} bosses`), [['Bigger they are', 1, 40], ['Giant hunter', 10, 80], ['Boss of bosses', 40, 150]]),
  ...steps('stages', 'stages', (n) => (n === '1' ? 'Win a stage' : `Win ${n} stages`), [['City holds', 1, 30], ['On the map', 3, 50], ['Halfway home', 5, 80], ['Last one standing', 10, 200]]),
  ...steps('blocked', 'blocked', (n) => `Stop ${n} boss attacks`, [['Not today', 5, 30], ['Steady hands', 40, 80], ['Untouchable', 150, 150]]),
  ...steps('fusions', 'fusions', (n) => (n === '1' ? 'Make a fusion' : `Make ${n} fusions`), [['Mixed signals', 1, 20], ['Full spectrum', 25, 60], ['Pure light', 100, 120]]),
  ...steps('elites', 'elites', (n) => `Destroy ${n} elites`, [['Core collector', 10, 30], ['Core hoarder', 80, 100]]),
  ...steps('robots', 'robots', (n) => `Own ${n} robots`, [['New friend', 2, 40], ['Garage band', 4, 80], ['Full hangar', 6, 200]]),
  ...steps('robotMax', 'robotMax', (n) => `Raise a robot to level ${n}`, [['New plating', 4, 30], ['Heavy frame', 7, 60], ['Final form', 10, 120]]),
  ...steps('weaponMax', 'weaponMax', (n) => `Raise a weapon to level ${n}`, [['First trait', 5, 20], ['Well oiled', 10, 40], ['Masterwork', 20, 120]]),
  ...steps('nodes', 'nodes', (n) => `Own ${n} base upgrades`, [['Reinforced', 8, 30], ['Fortress', 40, 200]]),
  ...steps('modules', 'modules', (n) => `Find ${n} modules`, [['Tinkerer', 6, 40], ['Complete set', 24, 200]]),
  ...steps('endless', 'endless', (n) => `Reach wave ${n} in Endless`, [['Still here', 20, 50], ['Night shift', 35, 100], ['No sunrise', 60, 200]]),
  ...steps('ascension', 'ascension', (n) => `Clear Ascension ${n}`, [['Higher', 1, 100], ['Highest', 10, 500]]),
];

export const robotLevelEffect = (level: number): CardEffect => ({ kind: 'all', effects: [
  { kind: 'stat', stat: 'damage', amount: ECONOMY.robot.damage * (level - 1) },
  { kind: 'flat', flat: 'base-hp', amount: ECONOMY.robot.baseHp * (level - 1) },
] });
export const weaponLevelEffect = (weapon: WeaponId, level: number): CardEffect => ({ kind: 'weapon', weapon, add: { power: ECONOMY.weaponPower * (level - 1) } });
