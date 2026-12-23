import { expect, test } from 'vitest';
import type { RenderFrame } from '../contracts';
import { ENEMIES, TUNING } from '../data';
import { mixer } from './mixer';
import { bar, effects, rate, sound, type Scene } from './synth';

function fake() {
  function node() {
    return {
      disconnected: false,
      connect(other: unknown) { return other; },
      disconnect() { this.disconnected = true; },
    };
  }
  const param = () => ({
    value: 1, cancelScheduledValues() {},
    setTargetAtTime(v: number) { this.value = v; },
  });
  const source = () => ({
    ...node(), onended: null as null | (() => void), playbackRate: param(), buffer: {duration: 0},
    start() {}, stopped: false, stop() { this.stopped = true; },
  });
  const sources: ReturnType<typeof source>[] = [];
  const ctx = {
    currentTime: 0, createWaveShaper: node,
    createGain: () => ({...node(), gain: param()}),
    createBuffer: (_: number, n: number) => ({duration: n/rate, getChannelData: () => new Float32Array(n)}),
    createBufferSource() { const s = source(); sources.push(s); return s; },
  };
  return { ctx, sources, mix: mixer(ctx as unknown as BaseAudioContext) };
}

test('x4 groups bursts across frames and follows one continuous laser until pause', () => {
  const {ctx, sources, mix} = fake();
  const w = {weapon: 'lance-laser', targets: [7], ramp: 0};
  const f = {
    state: {config: {seed: 4}, weapons: [w], phase: 'combat', cards: [], wave: 1, hp: 5, maxHp: 5},
    events: Array(500).fill({kind: 'hit'}),
  } as unknown as RenderFrame;
  mix.frame(f);
  w.ramp = 1;
  for (let i = 1; i < 6; i++) {
    ctx.currentTime = i*.009;
    mix.frame(f);
  }
  expect(sources).toHaveLength(2);
  expect(sources[0]!.playbackRate.value).toBeGreaterThan(1.5);
  mix.frame({...f, paused: true});
  expect(sources[0]!.stopped).toBe(true);
});

test('only the two closest warheads whistle in the last third, dropping in pitch until removed or paused', () => {
  const {mix, sources} = fake();
  const kind = ENEMIES.findIndex(e => e.id === 'warhead'), line = TUNING.baseLine;
  const enemies = {count: 4, kind: [kind, kind, kind, ENEMIES.findIndex(e => e.id === 'dart')], y: [line*.66, 0, 0, line*.99]};
  const f = {state: {config: {}, weapons: [], phase: 'combat', cards: [], enemies, wave: 1, hp: 5, maxHp: 5}, events: []} as unknown as RenderFrame;
  mix.frame(f);
  expect(sources).toHaveLength(0);
  enemies.y = [.68, .8, .7, .99].map(y => y*line);
  mix.frame(f);
  const pitch = sources[0]!.playbackRate.value;
  enemies.y[1] = line*.95;
  mix.frame(f);
  expect(sources).toHaveLength(2);
  expect(sources[0]!.playbackRate.value).toBeLessThan(pitch);
  enemies.count = 1;
  mix.frame(f);
  expect(sources.map(s => s.stopped)).toEqual([false, true]);
  enemies.count = 4;
  mix.frame(f);
  expect(sources).toHaveLength(2);
  mix.frame({...f, paused: true});
  expect(sources.every(s => s.stopped)).toBe(true);
});

test('popgun, high intercept, low kill and city impact have distinct cues', () => {
  const {mix, sources} = fake();
  mix.frame({
    state: {config: {}, weapons: [], phase: 'combat', cards: [], wave: 1, hp: 5, maxHp: 5},
    events: [{kind: 'fire', weapon: 'popgun'}, {kind: 'death', enemy: 'warhead', y: 0},
      {kind: 'death', enemy: 'warhead', y: TUNING.baseLine - 1}, {kind: 'base-hit', enemy: 'warhead'}],
  } as unknown as RenderFrame);
  expect(sources.map(s => s.buffer.duration)).toEqual((['popgun', 'crack', 'death', 'thud'] as const).map(k => sound(k).length/rate));
});

test('music shares the cap, oldest quiet voice goes first and ended voices detach', () => {
  const {mix, sources} = fake();
  mix.schedule('boss');
  mix.play('fusion');
  mix.play('hit');
  mix.play('tap');
  for (const k of effects.filter(k => !['hit','tap','fusion'].includes(k)).slice(0,25)) mix.play(k);
  expect(sources).toHaveLength(29);
  expect(mix.voices).toBe(28);
  expect(sources.filter(s => s.stopped)).toEqual([sources[2]]);
  for (const s of sources) s.onended?.();
  expect(mix.voices).toBe(0);
  expect(sources.every(s => s.disconnected)).toBe(true);
});

function check(name: string, samples: Float32Array) {
  let peak = 0, energy = 0;
  for (const x of samples) {
    peak = Math.max(peak, Math.abs(x));
    energy += x*x;
  }
  expect(peak, name).toBeLessThan(.98);
  expect(Math.sqrt(energy/samples.length), name).toBeGreaterThan(.001);
}

test('raw effects and one minute of overlapping bars per scene are finite and audible', () => {
  for (const k of effects) check(k, sound(k));
  for (const s of ['menu', 'battle', 'boss'] as Scene[]) {
    const out = new Float32Array(rate*60);
    for (let t = 0, i = 0; t < 60; i++) {
      const {samples, seconds} = bar(s, i, t/60, 73);
      const start = Math.round(t*rate);
      for (let j = 0; j < samples.length && start+j < out.length; j++)
        out[start+j] = out[start+j]! + samples[j]!;
      t += seconds;
    }
    check(s, out);
  }
});
