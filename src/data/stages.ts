import type { BossId, EnemyId, StageDef } from '../contracts';
import { BOSSES } from './bosses';
import { ENEMIES, FOES } from './enemies';

export const WAVE = { initial: 10, increment: 4, elitePoints: 12, eliteEvery: 5, endlessGrowth: 1.13 } as const;
export const waveBudget = (wave: number) => WAVE.initial + WAVE.increment * wave;

type Foe = Exclude<EnemyId, BossId>;
type Mix = Partial<Record<Foe, number>>;

// Two opening threats, two reinforcements and a late counter. Buy odd costs in pairs
// so the last few points can always be spent on warheads.
function district(id: number, name: string, look: StageDef['look'], boss: BossId,
  [a, b, c, d, e]: [Foe, Foe, Foe, Foe, Foe], escort: Mix = {}): StageDef {
  const waves: StageDef['waves'][number][] = [];
  function wave(first: Foe, second?: Foe, third?: Foe, elite?: Foe, mini?: BossId) {
    let left = waveBudget(waves.length + 1) - (elite ? WAVE.elitePoints : 0);
    const enemies: Mix = {};
    // Something is always falling on the city.
    spend('warhead', 0.22);
    function spend(foe: Foe, share: number) {
      const cost = ENEMIES.find(def => def.id === foe)!.points;
      const pack = cost % 2 ? FOES.pack : 1;
      const n = Math.floor(left * share / (cost * pack)) * pack;
      if (n) enemies[foe] = (enemies[foe] ?? 0) + n;
      left -= n * cost;
    }
    spend(first, second ? 0.6 : 1);
    if (second) spend(second, third ? 0.55 : 1);
    if (third) spend(third, 1);
    if (left) spend('warhead', 1);
    waves.push({ enemies, elite: elite && { enemy: elite, points: WAVE.elitePoints }, mini });
  }
  wave(a);
  wave(b, a);
  wave(a, b);
  wave(c, b);
  wave(b, a, undefined, c);
  wave(c, a, b);
  wave(d, a);
  wave(b, d, c, undefined, BOSSES[id - 2]!.id);
  wave(c, d);
  wave(a, c, undefined, d);
  wave(e, b);
  wave(e, c, a);
  wave(d, e, b);
  wave(c, e, d);
  waves.push({ boss, enemies: escort });
  return { id, name, look, waves };
}

/** Each non-boss wave spends 10 + 4 x wave points. src/data/data.test.ts checks the sums. */
export const STAGES: readonly StageDef[] = [
  {
    id: 1, name: 'Last City', look: 'night',
    waves: [
      { enemies: { warhead: 7 } },
      { enemies: { warhead: 9 } },
      { enemies: { warhead: 7, dart: 8 } },
      { enemies: { warhead: 7, scout: 6 } },
      { enemies: { warhead: 9 }, elite: { enemy: 'hulk', points: 12 } },
      { enemies: { scout: 8, dart: 10, warhead: 4 } },
      { enemies: { dart: 26, hulk: 2 } },
      { enemies: { warhead: 9, scout: 6, hulk: 2 }, mini: 'rivetmaw' },
      { enemies: { scout: 8, swarmer: 12, hulk: 3 } },
      { enemies: { warhead: 10, swarmer: 6, hulk: 2 }, elite: { enemy: 'hulk', points: 12 } },
      { enemies: { scout: 12, warhead: 6, hulk: 3 } },
      { enemies: { dart: 20, swarmer: 14, hulk: 4 } },
      { enemies: { warhead: 13, hulk: 6 } },
      { enemies: { scout: 12, swarmer: 18, hulk: 4 } },
      { enemies: {}, boss: 'rivetmaw' },
    ],
  },
  district(2, 'Threadmill Quay', 'dusk', 'spindle-nest', ['swarmer', 'scout', 'splitter', 'hulk', 'weaver']),
  district(3, 'Copper Flue', 'furnace', 'kilnback', ['scout', 'hulk', 'warden', 'splitter', 'mender']),
  district(4, 'Forklight Bridge', 'storm', 'splitjaw', ['weaver', 'swarmer', 'splitter', 'warden', 'bomber']),
  district(5, 'Glacier Exchange', 'ice', 'hail-cabinet', ['hulk', 'mender', 'warden', 'bomber', 'weaver']),
  district(6, 'Veto Spire', 'void', 'siege-parliament', ['warden', 'weaver', 'bomber', 'hulk', 'mender']),
  district(7, 'Silkline Junction', 'toxic', 'shuttlewight', ['splitter', 'swarmer', 'weaver', 'mender', 'warden'], { swarmer: 8, splitter: 2 }),
  district(8, 'Cinder Basin', 'ash', 'ladlejack', ['hulk', 'warden', 'mender', 'bomber', 'splitter'], { hulk: 2, bomber: 1 }),
  district(9, 'Mirror Cut', 'mirror', 'twinpane', ['weaver', 'bomber', 'splitter', 'swarmer', 'hulk'], { weaver: 4, warden: 1 }),
  district(10, 'Crownfall', 'crown', 'hollow-crown', ['warden', 'mender', 'hulk', 'weaver', 'bomber'], { warden: 2, mender: 1, weaver: 2 }),
];
