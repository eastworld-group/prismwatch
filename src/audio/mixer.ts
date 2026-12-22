import type { RenderFrame, SimEvent } from '../contracts';
import { bar, loops, rate, sound, type Effect, type Scene } from './synth';

function cue(e: SimEvent): Effect | undefined {
  switch (e.kind) {
    case 'fire': return e.weapon === 'shield-pylon' ? undefined : e.weapon;
    case 'arc': return e.rail ? 'rail-driver' : 'arc-coil';
    case 'barrier': return e.broke ? 'break' : 'barrier';
    case 'splash': return e.radius < 55 ? 'small' : e.radius < 90 ? 'medium' : 'large';
    case 'death': return e.elite ? 'elite' : 'death';
    case 'boss-attack': return e.stopped ? 'stopped' : 'breach';
    case 'boss-second': return 'boss-start';
    case 'run-end': return e.won ? 'win' : 'loss';
    case 'skill': return e.skill;
    case 'focus': return e.state;
    case 'spawn': case 'draft-close': return;
    default: return e.kind;
  }
}

interface Voice {
  key: Effect | 'music';
  src: AudioBufferSourceNode;
  gain: GainNode;
  priority: number;
  clean(): void;
}

const quiet = new Set<Effect>(['hit', 'small', 'death', 'count', 'tap', 'ready']);
const duck = new Set<Effect>(['fusion', 'boss-warning', 'boss-death']);
const held = new Set<Effect>(loops);
const spacing: Partial<Record<Effect, number>> = {
  hit: .15, death: .076, small: .085, medium: .12, large: .17,
};

export function mixer(ctx: BaseAudioContext, sfxLevel = 1, musicLevel = 1) {
  const active = new Set<Voice>();
  const buffers = new Map<Effect, AudioBuffer>();
  const last = new Map<Effect, number>();
  const batch = new Map<Effect, number>();
  const fx = ctx.createGain(), music = ctx.createGain(), dip = ctx.createGain();
  fx.gain.value = sfxLevel;
  music.gain.value = musicLevel;
  const limiter = ctx.createWaveShaper();
  limiter.curve = Float32Array.from({length: 2049}, (_, i) => .96*Math.tanh((i-1024)/850));
  fx.connect(limiter);
  music.connect(dip).connect(limiter);
  limiter.connect(ctx.destination);
  let next = 0, index = 0, seed = 37, danger = 0, cards = 0, recover = 0;
  let lastBar = -1;
  let scene: Scene | undefined;

  function buffer(data: Float32Array) {
    const b = ctx.createBuffer(1, data.length, rate);
    b.getChannelData(0).set(data);
    return b;
  }

  function voice(key: Voice['key'], data: AudioBuffer, priority: number) {
    if (active.size >= 28) {
      // Set iteration is in start order. Protect cues and loops from incidental hits.
      let oldest: Voice | undefined;
      for (const v of active) if (!oldest || v.priority < oldest.priority) oldest = v;
      if (!oldest || priority < oldest.priority) return;
      oldest.src.stop();
      oldest.clean();
    }
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = data;
    src.connect(gain).connect(key === 'music' ? music : fx);
    const v: Voice = { key, src, gain, priority, clean() {
      src.onended = null;
      src.disconnect();
      gain.disconnect();
      active.delete(v);
    }};
    src.onended = v.clean;
    active.add(v);
    return v;
  }

  function fade(v: Voice, time: number) {
    const now = ctx.currentTime;
    v.priority = -1;
    v.gain.gain.cancelScheduledValues(now);
    v.gain.gain.setTargetAtTime(0, now, time/6);
    v.src.stop(now + time);
  }

  function play(key: Effect, count = 1, loop = false) {
    const now = ctx.currentTime;
    if (now - (last.get(key) ?? -1) < (spacing[key] ?? .055)) return;
    let data = buffers.get(key);
    if (!data) buffers.set(key, data = buffer(sound(key)));
    const special = duck.has(key);
    const v = voice(key, data, special || loop || key === 'win' || key === 'loss' ? 2 : quiet.has(key) ? 0 : 1);
    if (!v) return;
    last.set(key, now);
    if (special) {
      recover = Math.max(recover, now + data.duration*.75);
      dip.gain.cancelScheduledValues(now);
      dip.gain.setTargetAtTime(.24, now, .025);
      dip.gain.setTargetAtTime(1, recover, .17);
    }
    v.src.loop = loop;
    v.src.playbackRate.value = special || loop ? 1 : .977 + Math.random()*.046;
    v.gain.gain.value = loop ? 0 : 1 + Math.min(.48, (count-1)*.08);
    if (loop) v.gain.gain.setTargetAtTime(1, now, .014);
    v.src.start();
    return v;
  }

  function frame({state: s, events, paused}: RenderFrame) {
    seed = s.config.seed;
    danger = Math.min(1, (s.wave-1)/14 + .72*(1-s.hp/s.maxHp));
    batch.clear();
    for (const event of events) {
      const k = cue(event);
      if (k) batch.set(k, (batch.get(k) ?? 0)+1);
    }
    // A second draft can open immediately without a draft-close event.
    if (s.cards.length > cards && !batch.has('fusion')) play('pick');
    cards = s.cards.length;
    const live = !paused && s.phase === 'combat';
    for (const k of loops) {
      const w = s.weapons.find(w => w.weapon === k && w.targets.length);
      let current: Voice | undefined;
      for (const v of active) if (v.key === k && v.src.loop && v.priority >= 0) current = v;
      if (live && (k === 'hum' ? s.focus.active : w || batch.has(k))) {
        current ??= play(k, 1, true);
        if (current && k === 'lance-laser')
          current.src.playbackRate.setTargetAtTime(1 + .86*(w?.ramp ?? 0), ctx.currentTime, .036);
      } else if (current) fade(current, .075);
    }
    for (const [k, n] of batch) if (!held.has(k)) play(k, n);
  }

  // Queue whole bars against audio time, including their release into the next bar.
  function schedule(name: Scene) {
    const now = ctx.currentTime;
    if (now - lastBar < .05) return;
    if (name !== scene) {
      for (const v of active) {
        if (v.priority < 0) continue;
        if (v.key === 'music') fade(v, .56);
        else if (name === 'menu' && v.src.loop) fade(v, .09);
      }
      scene = name;
      next = now + .035;
    }
    if (next >= now + .85) return;
    const { samples, seconds } = bar(name, index++, danger, seed);
    const v = voice('music', buffer(samples), 3);
    next = Math.max(next, ctx.currentTime);
    if (v) {
      if (next - now < .05) {
        v.gain.gain.value = 0;
        v.gain.gain.setTargetAtTime(1, next, .085);
      }
      v.src.start(next);
    }
    lastBar = now;
    next += seconds;
  }

  return {
    play, frame, schedule,
    get voices() { return active.size; },
    volumes(s: number, m: number) {
      fx.gain.setTargetAtTime(s, ctx.currentTime, .022);
      music.gain.setTargetAtTime(m, ctx.currentTime, .045);
    },
  };
}
