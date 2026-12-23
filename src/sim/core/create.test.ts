import { expect, it } from 'vitest';
import type { SimEvent } from '../../contracts';
import { ECONOMY, THREATS, TUNING } from '../../data';
import { createSimWith } from './create';
import { config, stub } from './fixtures';

const create = createSimWith(stub);

function replay(batch: number, seed: number) {
  const sim = create({ ...config, seed });
  sim.send({ tick: 110, seq: 4, kind: 'auto-aim', enabled: false });
  sim.send({ tick: 70, seq: 3, kind: 'aim', x: 140, y: 150 });
  sim.send({ tick: 70, seq: 2, kind: 'aim', x: 280, y: 150 });
  sim.send({ tick: 0, seq: 1, kind: 'auto-aim', enabled: true });
  const events: SimEvent[] = [];
  const hashes = [];
  let seq = 5;
  while (sim.state.tick < 4800 && !sim.result()) {
    if (sim.state.phase === 'draft') {
      sim.send({ tick: sim.state.tick, seq: seq++, kind: 'skip' });
      sim.step();
    }
    for (let i = 0; i < batch && sim.state.phase === 'combat'; i++) {
      sim.step();
      sim.drainEvents(events);
      if (sim.state.tick % 300 === 0) hashes.push(sim.hash());
    }
  }
  return { hashes, events };
}

it('replays identical hashes and event streams in batches of one, two and four', () => {
  const normal = replay(1, 73);
  expect(normal.hashes.length).toBeGreaterThan(4);
  expect(replay(2, 73)).toEqual(normal);
  expect(replay(4, 73)).toEqual(normal);
  const different = replay(1, 74);
  expect(different.hashes).not.toEqual(normal.hashes);
  expect(different.events).not.toEqual(normal.events);
});

it('starts with one weapon, applies seq order, drains once and rejects stale stamps', () => {
  const sim = create(config);
  expect(sim.state.weapons).toMatchObject([{ weapon: config.loadout[0], rank: 1 }]);
  expect(sim.result()).toBeNull();
  sim.send({ tick: 0, seq: 2, kind: 'aim', x: 90, y: 20 });
  sim.send({ tick: 0, seq: 1, kind: 'aim', x: 45, y: 30 });
  sim.step();
  expect(sim.state.aim).toMatchObject({ x: 90, y: 20 });
  expect(() => sim.send({ tick: 0, seq: 3, kind: 'auto-aim', enabled: false })).toThrow(/past/);
  const events: SimEvent[] = [];
  sim.drainEvents(events);
  expect(events[0]).toMatchObject({ kind: 'wave-start', tick: 0 });
  const n = events.length;
  sim.drainEvents(events);
  expect(events).toHaveLength(n);
});

it('keeps aim and freezes at a wave break until a same-tick draft command', () => {
  const sim = create({ ...config, effects: [{ kind: 'stat', stat: 'damage', amount: 10 }] });
  const end = TUNING.waveTicks;
  sim.send({ tick: end - 4, seq: 0, kind: 'aim', x: 240, y: 75 });
  for (let i = 0; i < end; i++) sim.step();
  expect(sim.state).toMatchObject({ tick: end, phase: 'draft', wave: 1, picksOwed: 2 });
  expect(sim.state.aim).toMatchObject({ x: 240, y: 75 });
  const frozen = sim.hash();
  sim.send({ tick: end, seq: 1, kind: 'aim', x: 250, y: 90 });
  for (let i = 0; i < 4; i++) sim.step();
  expect(sim.hash()).toBe(frozen);
  sim.send({ tick: end, seq: 2, kind: 'skip' }); sim.step();
  expect(sim.state).toMatchObject({ tick: end, phase: 'combat', wave: 2, waveTick: 0 });
  sim.step();
  expect(sim.state.tick).toBe(end + 1);
  expect(sim.state.aim).toMatchObject({ x: 240, y: 75 });
});

it.each([true, false])('runs to a terminal result and stays there (win = %s)', won => {
  const sim = create({ ...config, loadout: ['lance-laser'], effects: [{ kind: 'stat', stat: 'damage', amount: won ? 10000 : -1 }] });
  const events: SimEvent[] = [];
  sim.send({ kind: 'auto-aim', tick: 0, seq: 0, enabled: true });
  for (let i = 0; i < 25000 && !sim.result(); i++) {
    if (sim.state.phase === 'draft') sim.send({ tick: sim.state.tick, seq: i, kind: 'skip' });
    sim.step();
    sim.drainEvents(events);
  }
  expect(sim.result()?.won).toBe(won);
  expect(events.filter(e => e.kind === 'run-end')).toHaveLength(1);
  if (won) {
    const death = events.find(e => e.kind === 'boss-death')!;
    expect(sim.result()?.ticks).toBe(death.tick + 1);
    expect(sim.result()?.bosses).toEqual(['rivetmaw']);
    const couriers = events.filter(e => e.kind === 'threat-pop' && e.threat === 'courier').length;
    expect(sim.result()?.coins).toBeGreaterThanOrEqual(3 * ECONOMY.perElite + ECONOMY.perBoss + couriers * THREATS.courierCoins);
    expect(events.filter(e => e.kind === 'core')).toHaveLength(sim.result()!.elites);
    expect(events.filter(e => e.kind === 'road')).toHaveLength(3);
    expect(events.filter(e => e.kind === 'road-paid')).toHaveLength(3);
    expect(sim.result()?.wavesCleared).toBe(TUNING.waves);
    expect(sim.result()?.damageByWeapon['lance-laser']).toBeGreaterThan(0);
    expect(sim.state.enemies.count).toBe(0);
  } else expect(sim.state.hp).toBe(0);
  const final = sim.hash();
  sim.step();
  expect(sim.hash()).toEqual(final);
});

it('accepts weapons and fusions added in a draft and attributes all hit damage through the final result', () => {
  const mixed = createSimWith({
    ...stub,
    command(run, c) {
      stub.command(run, c);
      const { state } = run;
      if (state.weapons.length > 1) return;
      state.weapons[0]!.rank = 4;
      for (const weapon of config.loadout.slice(1)) {
        state.weapons.push({ weapon, rank: 4, cooldown: 0, ramp: 0, end: null, targets: [] });
      }
      state.fusions.push('magenta', 'yellow', 'cyan');
    },
  });
  // Strong enough to win for certain: this checks the sums, not the balance.
  const sim = mixed({ ...config, effects: [{ kind: 'stat', stat: 'damage', amount: 60 }] });
  const events: SimEvent[] = [];
  sim.send({ kind: 'auto-aim', tick: 0, seq: 0, enabled: true });
  for (let i = 1; i < 25000 && !sim.result(); i++) {
    if (sim.state.phase === 'draft') sim.send({ tick: sim.state.tick, seq: i, kind: 'skip' });
    sim.step();
    sim.drainEvents(events);
  }
  const result = sim.result()!;
  expect(result.won).toBe(true);
  expect(Object.keys(result.damageByWeapon)).toHaveLength(4);
  const amounts = [...Object.values(result.damageByWeapon), result.powerDamage];
  expect(amounts.every(n => n > 0)).toBe(true);
  const hits = events.filter(e => e.kind === 'hit');
  expect(hits.some(e => e.colour === 'magenta')).toBe(true);
  expect(amounts.reduce((sum, n) => sum + n, 0)).toBeCloseTo(hits.reduce((sum, e) => sum + e.amount, 0));
});

it('starts only the main gun and the rank-two third weapon from purchase 19', () => {
  expect(create({ ...config, robotLevel: 18 }).state.weapons).toHaveLength(1);
  for (const robotLevel of [19, 20]) {
    const sim = create({ ...config, robotLevel });
    expect(sim.state.weapons).toMatchObject([
      { weapon: config.loadout[0], rank: 1 }, { weapon: config.loadout[2], rank: 2 },
    ]);
    expect(sim.state.cards).toEqual([]);
  }
});
