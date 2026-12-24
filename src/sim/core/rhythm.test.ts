import { expect, it } from 'vitest';
import { FIELD_W, type WaveShape } from '../../contracts';
import { CHAPTERS, ENDLESS_RHYTHM, ENEMIES, FOES, RHYTHM, STAGES, TUNING } from '../../data';
import { createBattle } from './battle';
import { config, stub } from './fixtures';
import { scheduleWave } from './spawning';

const SHAPES: readonly WaveShape[] = ['steady', 'rain', 'wall', 'convoy', 'pincer', 'silence'];

function planned(stage: number, wave: number, seed = 81) {
  const run = createBattle({ ...config, stage, seed }, stub);
  // Without the twists, which change the number of machines.
  Object.assign(run.rules, { horde: 1, hordeHp: 1, elites: false });
  run.plan.length = 0;
  run.state.wave = wave;
  run.state.tick = (wave - 1) * TUNING.waveTicks;
  scheduleWave(run);
  return run.plan.map(entry => ({ ...entry, tick: entry.tick - run.state.tick }));
}
/** All waves of the campaign with this shape that have enough machines to show it. */
const like = (shape: WaveShape) => STAGES.flatMap(({ id, waves }) => waves.slice(0, -1).flatMap((w, i) => w.shape === shape && i > 3 ? [planned(id, i + 1)] : []));

it('changes neither the machines nor the points of a wave, and all of them come in time and on the field', () => {
  for (const { id, waves } of STAGES) for (const [i, wave] of waves.entries()) for (const seed of [1, 2]) {
    const plan = planned(id, i + 1, seed), name = `stage ${id}, wave ${i + 1}, ${wave.shape}`;
    for (const [kind, def] of ENEMIES.entries()) expect(plan.filter(s => s.kind === kind && !s.elite).length, name).toBe(wave.enemies[def.id as keyof typeof wave.enemies] ?? 0);
    expect(plan.filter(s => s.elite).map(s => s.points)).toEqual(wave.elite ? [wave.elite.points] : []);
    if (!wave.boss) expect(plan.reduce((sum, s) => sum + s.points, 0), name).toBe(16 + 4 * (i + 1));
    plan.forEach((s, j) => {
      expect(s.tick).toBeGreaterThanOrEqual(plan[j - 1]?.tick ?? 0);
      expect(s.tick, name).toBeLessThan(TUNING.spawnTicks);
      expect(s.x, name).toBeGreaterThanOrEqual(FOES.margin);
      expect(s.x, name).toBeLessThanOrEqual(FIELD_W - FOES.margin);
    });
    expect(planned(id, i + 1, seed)).toEqual(plan);
  }
});

it('gives each shape a face of its own', () => {
  const { rain, wall, pincer, silence, convoy } = RHYTHM;
  for (const plan of like('rain')) {
    const starts = plan.filter(s => (s.points <= rain.light || ENEMIES[s.kind]!.id === 'meteor') && !s.elite).map(s => s.tick * rain.showers / TUNING.spawnTicks);
    expect(starts.every(at => (at - Math.floor(at)) * TUNING.spawnTicks / rain.showers <= rain.lasts + 1)).toBe(true);
  }
  for (const plan of like('wall')) {
    const ticks = new Set(plan.map(s => s.tick)), first = plan.filter(s => !s.tick);
    expect(ticks.size).toBeLessThanOrEqual(Math.ceil(plan.length / wall.row));
    expect(Math.max(...first.map(s => s.x)) - Math.min(...first.map(s => s.x))).toBeGreaterThan(FIELD_W / 2);
  }
  for (const plan of like('convoy')) {
    const most = Math.max(...plan.map(s => s.points));
    expect(plan[0]!.points).toBe(most);
    const close = plan.filter(s => s.tick <= convoy.delay * 2 && s.tick > 0);
    for (const s of close) expect(Math.abs(s.x - plan[0]!.x)).toBeLessThanOrEqual(convoy.spread + 2 * 30);
  }
  for (const plan of like('pincer')) {
    expect(plan.every(s => s.x <= FOES.margin + pincer.edge + 60 || s.x >= FIELD_W - FOES.margin - pincer.edge - 60)).toBe(true);
    expect(plan[0]!.x).toBeLessThan(FIELD_W / 2);
    expect(plan.some(s => s.x > FIELD_W / 2)).toBe(true);
  }
  for (const plan of like('silence')) {
    expect(plan[0]!.tick).toBe(silence.wait);
    expect(plan.at(-1)!.tick).toBeLessThan(silence.wait + silence.lasts);
  }
  for (const shape of SHAPES) expect(like(shape).length, shape).toBeGreaterThan(20);
});

it('orders the shapes of a stage: calm at the start and after a small boss, silence before the last one, never the same twice', () => {
  const orders = STAGES.map(({ id, waves }) => {
    const shapes = waves.map(w => w.shape!);
    expect(shapes[0]).toBe('steady');
    if (id <= 3) expect(shapes.slice(0, 3)).toEqual(['steady', 'steady', 'steady']);
    shapes.forEach((shape, i) => { if (i > (id <= 3 ? 2 : 0)) expect(shape, `stage ${id}, wave ${i + 1}`).not.toBe(shapes[i - 1]); });
    waves.forEach((w, i) => { if (w.mini) expect([shapes[i + 1], shapes[i] === 'silence']).toEqual(['steady', false]); });
    expect(shapes.slice(-2)).toEqual(['silence', 'steady']);
    return shapes;
  });
  // One stage in each world is built around one shape.
  for (const { first, last, name } of CHAPTERS) {
    const most = orders.slice(first - 1, last).map(shapes => Math.max(...SHAPES.slice(1).map(s => shapes.filter(x => x === s).length)));
    expect(most.filter(n => n >= 5), name).toHaveLength(1);
  }
  expect(ENDLESS_RHYTHM).toHaveLength(TUNING.waves);
});
