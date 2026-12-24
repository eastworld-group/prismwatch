import type { BossId, EnemyId, FoundryBossId, SkyBossId, WastesBossId } from '../../contracts/ids';
import type { EnemyShape } from './drawEnemies';

/**
 * STAND-INS, to be deleted. The bosses from stage 31 on and the newest machines have no drawing of their own yet,
 * so each borrows an old one. Take an entry out as soon as its picture exists.
 */
type Drawn = Exclude<BossId, SkyBossId>;
export const STAND_IN_BOSS: Readonly<Record<SkyBossId, Drawn>> = {
  'night-ferry': 'slag-barge', 'gravel-gert': 'kilnback', 'crater-jack': 'coil-serpent', 'hard-cash': 'frostvault', 'miss-cutoff': 'dead-channel',
  'last-call': 'white-engine', inkwell: 'thousand-eyes', 'mr-sunday': 'red-crucible', 'captain-kipper': 'dredger', 'roaring-forty': 'belt-hydra',
  'madame-encore': 'storm-organ', limelight: 'prism-idol', 'dead-letter': 'shuttlewight', 'lady-lumen': 'podmother', 'high-tea': 'cinderbell',
  'queen-selene': 'the-press', 'the-visitors': 'scrap-surgeon', 'sir-squall': 'twinpane', 'the-landlord': 'core-keeper', 'old-noon': 'first-machine',
};
export const STAND_IN_FOE: Readonly<Partial<Record<EnemyId, EnemyShape>>> = {
  sandbag: 'splitter', 'jumper-plug': 'lodestone', 'brake-star': 'skipper', flashbulb: 'blinker', pip: 'scout', 'hatch-pod': 'splitter', triplets: 'swarmer', echo: 'weaver',
  // Only bodies that do nothing of their own, so that no fuse burns on a drum.
  drummer: 'splitter', 'nest-egg': 'scout', shutter: 'hulk', 'spring-box': 'scout', ragpicker: 'splitter', pinwheel: 'weaver', crawler: 'swarmer', 'soap-blower': 'splitter',
  meteor: 'warhead',
};
export const drawnAs = (id: BossId): Drawn => id in STAND_IN_BOSS ? STAND_IN_BOSS[id as SkyBossId] : id as Drawn;
export type LateId = WastesBossId | FoundryBossId;
