import { expect, it } from 'vitest';
import { FIELD_W } from '../../contracts';
import { ASCENSION, BOSS, BOSSES, CHAPTERS, TUNING } from '../../data';
import { createBattle, type Battle } from '../core/battle';
import { config, stub } from '../core/fixtures';
import { hash } from '../core/hash';
import { send, step } from '../core/step';
import { hitGrowth } from '../combat/skills';
import { startBoss, tangled } from './boss';

const attacks = BOSSES.flatMap((boss, i) => [...boss.attacks, ...boss.second.attacks].map((attack, index) =>
  ({ stage: i + 1, index, attack, id: attack.id })));

function advance(run: Battle, ticks: number) {
  for (let i = 0; i < ticks; i++) step(run);
}

// Enough health to survive any single attack.
const CITY = 1000;

// Isolate one warning, including the first and last ticks when aim counts.
function warn(id: string, seed = 0, ascension = 0, second = false) {
  const { stage, index } = attacks.find(a => a.id === id)!;
  const run = createBattle({ ...config, stage, seed, ascension, loadout: ['popgun'] }, stub);
  const s = run.state;
  run.empty = run.quiet = true;
  s.hp = s.maxHp = CITY;
  s.weapons[0]!.cooldown = 1e6;
  s.wave = TUNING.waves;
  startBoss(run);
  s.tick = s.waveTick = BOSS.arrival - 1;
  if (second || index >= BOSSES[stage - 1]!.attacks.length) s.enemies.hp[0]! *= 0.4;
  run.bossClock.next = index;
  run.bossClock.sway = seed * BOSS.swayTicks / 20;
  step(run);
  return run;
}

function point(run: Battle, x: number, y: number) {
  send(run, { tick: run.state.tick, seq: 0, kind: 'aim', x, y });
  step(run);
}

it.each(attacks)('Auto-aim stops $id at least half the time across 20 seeds and replays exactly', ({ id }) => {
  function trial(seed: number) {
    const run = warn(id, seed, ASCENSION.length, !!(seed % 2));
    const { boss, aim } = run.state;
    aim.auto = true;
    aim.x = run.combatRng.int(FIELD_W);
    aim.y = TUNING.gun.y - 60;
    const warning = boss!.attack!;
    advance(run, warning.warnTicks);
    return { blocked: run.blocked, hash: hash(run) };
  }
  let stopped = 0;
  for (let seed = 0; seed < 20; seed++) {
    const first = trial(seed);
    expect(trial(seed)).toEqual(first);
    stopped += first.blocked;
  }
  expect(stopped).toBeGreaterThanOrEqual(10);
});

it.each(attacks.filter(a => a.stage >= 7))('applies a missed $id exactly once', ({ id, attack }) => {
  const run = warn(id);
  const { boss } = run.state;
  point(run, 0, TUNING.gun.y - 60);
  advance(run, boss!.attack!.warnTicks - 1);
  expect(boss).toMatchObject({ attack: null, stunned: 0 });
  expect(run.events.filter(e => e.kind === 'boss-attack')).toMatchObject([{ attack: id, stopped: false }]);
  expect(run.state.hp).toBeCloseTo(CITY - (attack.hit.damage ?? 0) * run.rules.bossDamage * hitGrowth(run));
  if (attack.hit.spawn) {
    expect(run.events.filter(e => e.kind === 'spawn' && e.enemy === attack.hit.spawn!.enemy)).toHaveLength(attack.hit.spawn.count);
  }
  expect(tangled(run)).toBe(!!attack.hit.tangleTicks);
});

it('opens one spool per third and cannot fill a future or expired one', () => {
  const run = warn('warp-line');
  const { marks, warnTicks } = run.state.boss!.attack!;
  expect(marks.map(m => m.open)).toEqual([true, false, false]);
  for (let i = 0; i < warnTicks / 3; i++) point(run, marks[1]!.x, marks[1]!.y);
  expect(marks.map(m => m.open)).toEqual([false, true, false]);
  expect(marks[1]!.lit).toBe(0);
  for (let i = 0; i < warnTicks / 3; i++) point(run, marks[0]!.x, marks[0]!.y);
  expect(marks.map(m => m.open)).toEqual([false, false, true]);
  expect(marks[0]!.lit).toBe(0);
  advance(run, warnTicks / 3);
  expect(run.blocked).toBe(0);
});

it('sinks the net and halves both hand and automatic turns for four seconds', () => {
  const run = warn('tangle');
  const { aim, boss } = run.state;
  const { marks, warnTicks } = boss!.attack!;
  const y = marks[0]!.y;
  aim.x = 0;
  advance(run, warnTicks / 2);
  expect(marks[0]!.y - y).toBeCloseTo(195);
  advance(run, warnTicks / 2);
  aim.auto = true;
  aim.y = TUNING.gun.y - 60;
  const { gun, lock } = TUNING;
  function turnBy(auto: boolean) {
    const x = aim.x - gun.x, y = aim.y - gun.y;
    if (auto) step(run);
    else point(run, FIELD_W, 0);
    const dx = aim.x - gun.x, dy = aim.y - gun.y;
    return Math.abs((x * dy - y * dx) / (x * dx + y * dy));
  }
  expect(turnBy(true)).toBeCloseTo(lock.autoTurn / 2, 6);
  expect(turnBy(false)).toBeCloseTo(lock.assistTurn / 2, 6);
  advance(run, 237);
  expect(tangled(run)).toBe(true);
  step(run);
  expect(tangled(run)).toBe(false);
  point(run, 0, 0);
  expect(aim.x).toBe(0);
});

it('halves the damage for a half-filled Pour and extends only the second-phase stun', () => {
  const run = warn('pour');
  const warning = run.state.boss!.attack!, mark = warning.marks[0]!;
  for (let i = 0; i < mark.need / 2; i++) point(run, mark.x, mark.y);
  point(run, 0, TUNING.gun.y - 60);
  advance(run, warning.warnTicks - warning.tick);
  expect(mark.lit).toBe(mark.need / 2);
  expect(run.state.hp).toBeCloseTo(CITY - 12 * hitGrowth(run));
  expect(run.blocked).toBe(0);
  for (const second of [false, true]) {
    const stop = warn('pour', 0, 0, second);
    const boss = stop.state.boss!, crank = boss.attack!.marks[0]!;
    for (let i = 0; i < crank.need; i++) point(stop, crank.x, crank.y);
    expect(stop.state.hp).toBe(CITY);
    expect(boss.stunned).toBe(second ? BOSS.pourStun : BOSS.stun);
    advance(stop, boss.stunned - 1);
    expect(boss.attack).toBeNull();
  }
});

it('moves each bubble at its own speed', () => {
  const run = warn('slag-bubbles');
  const { marks, warnTicks } = run.state.boss!.attack!;
  const { y } = run.state.enemies;
  const start = marks.map(m => m.y - y[0]!);
  advance(run, warnTicks / 3);
  expect(marks.map((m, i) => Math.round(m.y - y[0]! - start[i]!))).toEqual([52, 82, 112]);
});

it('requires the reflection around the moving boss, even when its phase changes', () => {
  const run = warn('echo-shot');
  const { enemies: e, boss } = run.state;
  const mark = boss!.attack!.marks[0]!;
  for (let i = 0; i < mark.need; i++) point(run, mark.x, mark.y);
  expect(mark.lit).toBe(0);
  e.hp[0]! *= 0.4;
  for (let i = 0; i < mark.need; i++) point(run, 2 * e.x[0]! - mark.x, mark.y);
  expect(run.blocked).toBe(1);
  expect(boss!.second).toBe(true);
});

it('ignores a Shutter copy for a full hold, then stops on just the real pane', () => {
  const run = warn('shutter');
  const { real, marks } = run.state.boss!.attack!;
  const fake = marks[(real + 1) % marks.length]!, pane = marks[real]!;
  for (let i = 0; i < fake.need; i++) point(run, fake.x, fake.y);
  expect(fake.lit).toBe(0);
  expect(run.blocked).toBe(0);
  for (let i = 0; i < pane.need; i++) point(run, pane.x, pane.y);
  expect(run.blocked).toBe(1);
  expect(run.state.enemies.count).toBe(1);
});

it.each([false, true])('lets every lamp pass one fixed aim through the gap (second phase %s)', second => {
  const run = warn('procession', 0, 0, second);
  const { marks, warnTicks } = run.state.boss!.attack!;
  point(run, FIELD_W / 2, marks[0]!.y);
  advance(run, warnTicks - 1);
  expect(marks.every(m => m.lit === m.need)).toBe(true);
  expect(run.blocked).toBe(1);
});

it('requires all three simultaneous Crownfall marks to avoid the hardest hit in chapter one', () => {
  const run = warn('crownfall');
  const { marks, warnTicks } = run.state.boss!.attack!;
  expect(marks.map(m => m.open)).toEqual([true, true, true]);
  const damage = attacks.find(a => a.id === 'crownfall')!.attack.hit.damage!;
  for (const { id, attack, stage } of attacks) {
    if (stage <= CHAPTERS[0]!.last && id !== 'crownfall') expect(attack.hit.damage ?? 0).toBeLessThan(damage);
  }
  for (const mark of marks.slice(0, 2)) {
    for (let i = 0; i < mark.need; i++) point(run, mark.x, mark.y);
  }
  advance(run, warnTicks - run.state.boss!.attack!.tick);
  expect(run.state.hp).toBeCloseTo(CITY - damage * hitGrowth(run));
});

it('retains progress on Descent while the player looks away', () => {
  const run = warn('descent');
  const { marks, warnTicks } = run.state.boss!.attack!;
  expect(warnTicks).toBe(360);
  const mark = marks[0]!;
  for (let i = 0; i < 40; i++) point(run, mark.x, mark.y);
  const y = mark.y;
  point(run, 0, TUNING.gun.y - 60);
  advance(run, 150);
  expect(mark.y).toBeGreaterThan(y);
  expect(mark.lit).toBe(40);
  for (let i = 40; i < mark.need; i++) point(run, mark.x, mark.y);
  expect(run.blocked).toBe(1);
});
