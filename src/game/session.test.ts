import { describe, expect, it } from 'vitest';
import type { BossState, GameUi, GameView, RunConfig, RunResult, SimState, Speed } from '../contracts';
import { createFakeSim } from '../dev/fakeSim';
import { Session } from './session';

const config: RunConfig = { seed: 7, stage: 1, robot: 'rook', loadout: ['seeker-missiles', 'lance-laser'], effects: [], endless: false, robotLevel: 1, ascension: 0 };

function play(speed: Speed) {
  const results: RunResult[] = [];
  const session = new Session({ createSim: createFakeSim, newRun: () => config, settings: () => ({ speed, autoAim: false }), onResult: (r) => results.push(r), onLeave() {} });
  const view: GameView = { onFrame: null, onAim: null, aimSpeed: 1, fps: 60, ready: Promise.resolve(), reset() {}, destroy() {}, prepare: () => Promise.resolve() };
  const ui: GameUi = { update() {}, reset() {}, destroy() {} };
  session.attach(view, ui);
  return { session, view, results, frames: (n: number) => { for (let i = 0; i < n; i++) view.onFrame!(1 / 60); } };
}

describe('Session', () => {
  it('sends an aim as one command, and the speed stays while the player aims', () => {
    const { session, view, frames } = play(4);
    frames(10);
    view.onAim!(200.4, 200);
    frames(10);
    expect(session.state.tick).toBe(80);
    expect(session.state.aim).toMatchObject({ x: 200, y: 200 });
    expect(session.replay().commands).toEqual([{ kind: 'aim', x: 200, y: 200, tick: 40, seq: 0 }]);
  });

  it('drops to x1 only while a boss warns', () => {
    const { session, frames } = play(4), state = session.state as SimState;
    const boss: BossState = { boss: 'rivetmaw', id: 1, second: false, stunned: 0, attack: { id: 'cannon', tick: 0, warnTicks: 120, marks: [] } };
    state.boss = boss;
    frames(10);
    expect(state.tick).toBe(10);
    boss.attack = null;
    frames(10);
    expect(state.tick).toBe(50);
  });

  it('ends the frame on the tick a boss begins to warn', () => {
    const { session, view, frames } = play(4), state = session.state as SimState;
    const boss: BossState = { boss: 'rivetmaw', id: 1, second: false, stunned: 0, attack: null };
    // The fake sim has no boss of its own, so the warning starts when the second tick is counted.
    let tick = state.tick;
    Object.defineProperty(state, 'tick', { get: () => tick, set: (n: number) => { tick = n; if (n === 2) boss.attack = { id: 'cannon', tick: 0, warnTicks: 120, marks: [] }; } });
    state.boss = boss;
    view.onFrame!(1 / 30);
    expect(tick).toBe(2);
    frames(1);
    expect(tick).toBe(3);
  });

  it('stops at a draft in the middle of an x4 frame, takes no aim there, and keeps the old one', () => {
    const { session, view, frames } = play(4);
    view.onAim!(200, 200);
    frames(185);
    expect(session.state.phase).toBe('draft');
    const at = session.state.tick;
    view.onAim!(400, 200);
    frames(20);
    expect(session.state.tick).toBe(at);
    session.actions.send({ kind: 'pick', card: 'tenth-shot' });
    expect(session.state.phase).toBe('combat');
    expect(session.state.aim.x).toBe(200);
  });

  it('does not move while paused, and stamps commands so they can be replayed', () => {
    const { session, frames } = play(2);
    frames(5);
    session.actions.setPaused(true);
    frames(50);
    expect(session.state.tick).toBe(10);
    session.actions.setPaused(false);
    session.actions.send({ kind: 'auto-aim', enabled: true });
    expect(session.replay().commands).toEqual([{ kind: 'auto-aim', enabled: true, tick: 10, seq: 0 }]);
  });

  it('reads speed and Auto-aim again for every run, so a change in the menu counts', () => {
    let settings: { speed: Speed; autoAim: boolean } = { speed: 1, autoAim: false };
    const session = new Session({ createSim: createFakeSim, newRun: () => config, settings: () => settings, onResult() {}, onLeave() {} });
    settings = { speed: 4, autoAim: true };
    session.actions.restart();
    expect(session.replay().commands).toEqual([{ kind: 'auto-aim', enabled: true, tick: 0, seq: 0 }]);
  });
});
