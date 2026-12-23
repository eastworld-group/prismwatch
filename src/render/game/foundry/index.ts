import type { FoundryBossId, WastesBossId } from '../../../contracts/ids';
import type { BossArt } from './kit';
import { saltStrider } from './salt-strider';
import { podmother } from './podmother';
import { dredger } from './dredger';
import { prismIdol } from './prism-idol';
import { deadChannel } from './dead-channel';
import { cinderbell } from './cinderbell';
import { frostvault } from './frostvault';
import { stormOrgan } from './storm-organ';
import { scrapSurgeon } from './scrap-surgeon';
import { ironRegent } from './iron-regent';
import { slagBarge } from './slag-barge';
import { thePress } from './the-press';
import { coilSerpent } from './coil-serpent';
import { thousandEyes } from './thousand-eyes';
import { whiteEngine } from './white-engine';
import { assemblerNine } from './assembler-nine';
import { redCrucible } from './red-crucible';
import { beltHydra } from './belt-hydra';
import { coreKeeper } from './core-keeper';
import { firstMachine } from './first-machine';

/** Every boss of the second and third chapter. */
export const FOUNDRY: Readonly<Record<WastesBossId | FoundryBossId, BossArt>> = {
  'salt-strider': saltStrider,
  podmother,
  dredger,
  'prism-idol': prismIdol,
  'dead-channel': deadChannel,
  cinderbell,
  frostvault,
  'storm-organ': stormOrgan,
  'scrap-surgeon': scrapSurgeon,
  'iron-regent': ironRegent,
  'slag-barge': slagBarge,
  'the-press': thePress,
  'coil-serpent': coilSerpent,
  'thousand-eyes': thousandEyes,
  'white-engine': whiteEngine,
  'assembler-nine': assemblerNine,
  'red-crucible': redCrucible,
  'belt-hydra': beltHydra,
  'core-keeper': coreKeeper,
  'first-machine': firstMachine,
};
