import { expect, it } from 'vitest';
import type { RoadId } from '../../contracts';
import { ITEMS, ROADS, STAGES, STRETCHES, TUNING } from '../../data';
import { draft } from '../draft';
import { createBattle, type Battle } from './battle';
import { config } from './fixtures';
import { crossroads, setRules, takeRoad } from './roads';
import { step } from './step';

const battle = (stage = 2, seed = 5) => { const run = createBattle({ ...config, stage, seed }, draft); run.empty = true; return run; };
const choose = (run: Battle, card: string) => { run.commands.push({ tick: run.state.tick, seq: 0, kind: 'pick', card }); step(run); };
const end = (run: Battle) => { run.state.waveTick = TUNING.waveTicks - 1; run.state.threats.length = 0; run.threatPlan = []; if (run.state.boss) { run.state.boss = null; run.state.enemies.count = 0; } step(run); };
const at = (wave: number, id: RoadId, stage = 2) => { const run = battle(stage); run.state.wave = wave - 1; takeRoad(run, id); run.state.wave = wave; return run; };

it('ends every wave in exactly one stop, and offers a calm and a hard road three times', () => {
  const run = battle(), stops: string[] = [];
  while (run.state.wave < TUNING.waves) {
    end(run);
    expect(run.state.phase).toBe('draft');
    const { visitor, offers } = run.state.draft!;
    stops.push(visitor ?? 'cards');
    if (visitor === 'crossroads') expect(offers.map(o => ROADS.find(r => `road-${r.id}` === o)!.hard)).toEqual([false, true]);
    // A visitor who only trades health or coins deals no card. A short cut would end the run sooner.
    choose(run, offers.find(o => o === 'loose-change' || (visitor === 'crossroads' && o !== 'road-short-cut')) ?? offers[0]!);
    expect(run.state.phase).toBe('combat');
  }
  expect(stops.filter(s => s === 'crossroads')).toHaveLength(3);
  expect(stops).toHaveLength(TUNING.waves - 1);
});

it('never offers a road twice, nor what the stage does already', () => {
  for (const [twist, road] of [['rush', 'racetrack'], ['horde', 'storm'], ['elites', 'patrol'], ['bombs', 'minefield'], ['packs', 'nest']] as const) {
    const run = battle(STAGES.find(s => s.twists.length === 1 && s.twists[0] === twist)!.id);
    for (let n = 0; n < 30; n++) expect(crossroads(run)).not.toContain(`road-${road}`);
  }
  const run = battle();
  run.roads.push('quiet', 'storm', 'nest');
  for (let n = 0; n < 30; n++) for (const id of ['quiet', 'storm', 'nest']) expect(crossroads(run)).not.toContain(`road-${id}`);
});

it('changes the waves up to the next crossroads, then pays and is over', () => {
  for (const { from, until } of STRETCHES) {
    const run = at(from, 'storm'), before = run.state.cores;
    expect(run.state.road).toEqual({ id: 'storm', from, until });
    expect(run.rules.horde).toBeCloseTo(1.5);
    run.state.wave = until;
    end(run);
    expect(run.state.road).toBeNull();
    expect(run.rules.horde).toBe(1);
    expect(run.state.cores + Number(run.state.draft!.visitor === null) * run.state.draft!.worth).toBeGreaterThanOrEqual(before + 2);
  }
});

it('leaves out one wave on a short cut, and never a visitor or a small boss', () => {
  for (const { from, skip } of STRETCHES) {
    const run = at(from, 'short-cut');
    run.state.wave = skip - 1;
    end(run);
    while (run.state.phase === 'draft') choose(run, run.state.draft!.offers[0]!);
    expect(run.state.wave).toBe(skip + 1);
    expect(Object.keys(TUNING.visitors).map(Number)).not.toContain(skip);
    expect(STAGES[1]!.waves[skip - 1]!.mini).toBeUndefined();
  }
});

it('adds a small boss in a nest, and keeps the stage twist on the road', () => {
  for (const from of [4, 8, 12]) {
    const run = at(from, 'nest', 12), wave = from === 8 ? 9 : from;
    run.state.wave = wave;
    step(run);
    expect(run.state.boss).toMatchObject({ mini: true });
    expect(run.rules.horde).toBeCloseTo(1.5);
  }
});

it('lets gear change the rules from the first wave on, not only after the first road', () => {
  const feather = ITEMS.find(i => i.kind === 'cosmo-armour')!.focus.effect[6]!;
  const plain = createBattle({ ...config, stage: 26 }, draft), run = createBattle({ ...config, stage: 26, effects: [feather] }, draft);
  expect(run.rules).toEqual({ ...plain.rules, speed: plain.rules.speed * 0.875 });
  setRules(run);
  expect(run.rules.speed).toBeCloseTo(plain.rules.speed * 0.875);
});
