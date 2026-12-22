import { describe, expect, it } from 'vitest';
import type { GameUi, GameView, RunConfig, RunResult, Speed } from '../contracts';
import { createFakeSim } from '../dev/fakeSim';
import { Session } from './session';

const config: RunConfig = { seed: 7, stage: 1, robot: 'rook', loadout: ['seeker-missiles', 'lance-laser'], effects: [], endless: false, robotLevel: 1, ascension: 0 };

function play(speed: Speed) {
  const results: RunResult[] = [];
  const session = new Session({ createSim: createFakeSim, newRun: () => config, settings: () => ({ speed, autoLock: false }), onResult: (r) => results.push(r), onLeave() {} });
  const view = { onFrame: null, onAim: null, fps: 60, ready: Promise.resolve(), reset() {}, destroy() {}, prepare: () => Promise.resolve() } as GameView;
  const ui: GameUi = { update() {}, reset() {}, destroy() {} };
  session.attach(view, ui);
  return { session, view, results, frames: (n: number) => { for (let i = 0; i < n; i++) view.onFrame!(1 / 60); } };
}

describe('Session', () => {
  it('drops to x1 while a finger holds the beam', () => {
    const { session, view, frames } = play(4);
    frames(10);
    expect(session.state.tick).toBe(40);
    view.onAim!('start', 200, 200);
    frames(1);
    const at = session.state.tick;
    frames(10);
    expect(session.state.tick - at).toBe(10);
    view.onAim!('end', 200, 200);
    frames(2);
    const free = session.state.tick;
    frames(10);
    expect(session.state.tick - free).toBe(40);
  });

  it('stops at a draft in the middle of an x4 frame, and a held finger must press again after it', () => {
    const { session, view, frames } = play(4);
    frames(145);
    view.onAim!('start', 200, 200);
    frames(40);
    expect(session.state.phase).toBe('draft');
    const at = session.state.tick;
    frames(20);
    expect(session.state.tick).toBe(at);
    session.actions.send({ kind: 'pick', card: 'tenth-shot' });
    expect(session.state.phase).toBe('combat');
    view.onAim!('move', 220, 200);
    frames(3);
    expect(session.state.focus.active).toBe(false);
  });

  it('does not move while paused, and stamps commands so they can be replayed', () => {
    const { session, frames } = play(2);
    frames(5);
    session.actions.setPaused(true);
    frames(50);
    expect(session.state.tick).toBe(10);
    session.actions.setPaused(false);
    session.actions.send({ kind: 'auto-focus', enabled: true });
    expect(session.replay().commands).toEqual([{ kind: 'auto-focus', enabled: true, tick: 10, seq: 0 }]);
  });

  it('reads speed and Auto-Lock again for every run, so a change in the menu counts', () => {
    let settings: { speed: Speed; autoLock: boolean } = { speed: 1, autoLock: false };
    const session = new Session({ createSim: createFakeSim, newRun: () => config, settings: () => settings, onResult() {}, onLeave() {} });
    settings = { speed: 4, autoLock: true };
    session.actions.restart();
    expect(session.replay().commands).toEqual([{ kind: 'auto-focus', enabled: true, tick: 0, seq: 0 }]);
  });
});
