import type { RenderFrame, SimEvent, Track } from '../contracts';
import { ENEMIES, TUNING } from '../data';
import { perform, rate, room, write, type Scene } from './music';
import { loops, sound, type Effect } from './synth';

const warhead = ENEMIES.findIndex(e => e.id === 'warhead');
const whistleLine = TUNING.baseLine * 2 / 3;

function cue(e: SimEvent, counting: boolean): Effect | undefined {
  switch (e.kind) {
    case 'fire': return e.weapon === 'shield-pylon' ? undefined : e.weapon === 'ray-gun' ? 'gravity-charge' : e.weapon === 'sonic-horn' ? 'courier' : e.weapon;
    case 'arc': return e.rail ? 'rail-driver' : 'arc-coil';
    case 'barrier': return e.broke ? 'break' : 'barrier';
    case 'splash': return e.radius < 55 ? 'small' : e.radius < 90 ? 'medium' : 'large';
    case 'base-hit': return e.enemy === 'warhead' ? 'thud' : 'base-hit';
    case 'death':
      if (e.enemy === 'warhead' && e.y < whistleLine) return 'crack';
      return e.elite ? 'elite' : 'death';
    case 'boss-attack': return e.stopped ? 'stopped' : 'breach';
    case 'boss-second': case 'boss-last': return 'boss-start';
    case 'boss-tap': return 'power-hit';
    case 'boss-combo': return 'power-gold';
    case 'boss-leave': return 'courier';
    case 'boost': return e.on ? 'power-gold' : 'courier';
    case 'bounce': return 'hit';
    case 'foe': return e.foe === 'keg' ? 'medium' : e.foe === 'parasol' ? 'break' : undefined;
    case 'run-end': return e.won ? 'win' : 'loss';
    case 'skill': return e.skill === 'moonrise' ? 'eclipse' : e.skill;
    case 'power-fire': return e.perfect ? 'power-gold' : 'power-shot';
    case 'power-hit': return e.shot === 'ball' || e.shot === 'rocket' || e.kills ? 'power-hit' : undefined;
    case 'threat': return e.threat === 'courier' ? 'courier' : 'threat';
    case 'threat-pop': return e.threat === 'bomb' ? 'bomb' : e.threat === 'courier' ? 'coins' : 'beacon';
    case 'strike': return e.family === 'ice' ? 'beacon' : e.family === 'shock' ? 'power-shot' : 'bomb';
    case 'family': return 'fusion';
    case 'road-paid': return 'coins';
    case 'road': return 'power-ready';
    case 'gamble': return e.won ? 'coins' : 'breach';
    case 'boss-trait':
      if (e.trait === 'countdown') return !e.on ? 'break' : counting ? 'boss-warning' : 'breach';
      if (e.trait === 'plates' || e.trait === 'shell') return e.on ? 'barrier' : 'break';
      if (e.trait === 'descend') return 'thud';
      if (e.trait === 'brood') return 'medium';
      return 'beacon';
    // A bomb that lands is heard as the hit on the city.
    case 'threat-gone': return;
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

/** Time a call may spend on the next bar. The whole bar takes several. */
const SLICE_MS = 4;
const quiet = new Set<Effect>(['hit', 'small', 'death', 'count', 'tap']);
const duck = new Set<Effect>(['fusion', 'boss-warning', 'boss-death']);
const protectedCues = new Set<Effect>([
  ...duck, 'win', 'loss', 'threat', 'courier', 'boss-start', 'stopped', 'breach', 'power-ready',
  'draft-open', 'power-gold', 'beacon', 'pick', 'coins', 'gold', 'core', 'elite', 'buy', 'level-up', 'unlock', 'merge', 'crate', 'evolve',
]);
const held = new Set<Effect>(loops);
const spacing: Partial<Record<Effect, number>> = {
  popgun: .115, 'seeker-missiles': .16, 'siege-rocket': .26, 'buzz-blade': .18,
  'rail-driver': .2, 'arc-coil': .145, 'gravity-charge': .3, barrier: .2,
  'lance-laser': .085, 'cryo-beam': .1, 'scorch-jet': .12,
  whistle: 0, crack: .09, thud: .15, hit: .15, death: .076, small: .085, medium: .12, large: .17,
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
  const echo = ctx.createConvolver(), wet = ctx.createGain();
  wet.gain.value = .34;
  dip.connect(echo).connect(wet).connect(limiter);
  limiter.connect(ctx.destination);
  let next = 0, due = 0, index = 0, stage = 1, danger = 0, cards = 0, recover = 0;
  let scene: Scene | undefined, track: Track | undefined, bar: ReturnType<typeof perform> | undefined;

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
      // Release the slot now, but leave the tail connected until onended.
      fade(oldest, .012);
      active.delete(oldest);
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
    if (!sfxLevel) return;
    const now = ctx.currentTime;
    if (now - (last.get(key) ?? -1) < (spacing[key] ?? .055)) return;
    let occupied = 0;
    for (const v of active) if (v.key === key && ++occupied >= 2) return;
    let data = buffers.get(key);
    if (!data) buffers.set(key, data = buffer(sound(key)));
    const special = duck.has(key);
    const v = voice(key, data, protectedCues.has(key) ? 3 : loop ? 2 : quiet.has(key) ? 0 : 1);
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
    if (key === 'whistle' && !loop) v.src.playbackRate.setTargetAtTime(.5, now, .7);
    v.gain.gain.value = loop ? 0 : 1 + Math.min(.48, (count-1)*.08);
    if (loop) v.gain.gain.setTargetAtTime(1, now, .014);
    v.src.start();
    return v;
  }

  // Follow the two closest warheads by height. Kills can shuffle pool slots every tick.
  const heights = [0, 0];
  function whistles(enemies: RenderFrame['state']['enemies'] | undefined) {
    heights.fill(0);
    if (enemies) for (let i = 0; i < enemies.count; i++) {
      const y = enemies.y[i]!;
      if (enemies.kind[i] !== warhead || y < whistleLine) continue;
      if (y > heights[0]!) { heights[1] = heights[0]!; heights[0] = y; }
      else if (y > heights[1]!) heights[1] = y;
    }
    let playing = 0;
    for (const v of active) {
      if (v.key !== 'whistle' || !v.src.loop || v.priority < 0) continue;
      const y = heights[playing++];
      if (y) tune(v, y);
      else fade(v, .045);
    }
    while (heights[playing]) {
      const v = play('whistle', 1, true);
      if (!v) break;
      tune(v, heights[playing++]!);
    }
  }

  function tune(v: Voice, y: number) {
    const fall = (y - whistleLine) / (TUNING.baseLine - whistleLine);
    v.src.playbackRate.setTargetAtTime(1.35 - .88 * fall, ctx.currentTime, .04);
  }

  function frame({state: s, events, paused}: RenderFrame) {
    ({ stage } = s.config);
    danger = Math.min(1, (s.wave-1)/Math.max(1, TUNING.waves-1) + .72*(1-s.hp/s.maxHp));
    if (!sfxLevel) { cards = s.cards.length; return; }
    batch.clear();
    for (const event of events) {
      const k = cue(event, (s.boss?.trait.count ?? 0) > 0);
      if (k) batch.set(k, (batch.get(k) ?? 0)+1);
    }
    // A second draft can open immediately without a draft-close event.
    if (s.cards.length > cards && !batch.has('fusion')) play('pick');
    cards = s.cards.length;
    const live = !paused && s.phase === 'combat';
    whistles(live ? s.enemies : undefined);
    for (const k of loops) {
      const w = s.weapons.find(w => w.weapon === k && (w.targets.length || w.end));
      let current: Voice | undefined;
      for (const v of active) if (v.key === k && v.src.loop && v.priority >= 0) current = v;
      if (live && (w || batch.has(k))) {
        current ??= play(k, 1, true);
        if (current && k === 'lance-laser')
          current.src.playbackRate.setTargetAtTime(1 + .86*(w?.ramp ?? 0), ctx.currentTime, .036);
      } else if (current) fade(current, .075);
    }
    for (const [k, n] of batch) if (!held.has(k)) play(k, n);
  }

  function stereo([left, right]: readonly [Float32Array, Float32Array], hz: number) {
    const b = ctx.createBuffer(2, left.length, hz);
    b.getChannelData(0).set(left);
    b.getChannelData(1).set(right);
    return b;
  }

  /** The next bar is played into its buffer a little at every call, then queued against audio time. */
  function schedule(name: Scene, wanted: Track) {
    const now = ctx.currentTime;
    if (name !== scene || wanted !== track) {
      for (const v of active) {
        if (v.priority < 0) continue;
        if (v.key === 'music') fade(v, .7);
        else if (name === 'menu' && v.src.loop) fade(v, .09);
      }
      scene = name;
      track = wanted;
      index = 0;
      bar = undefined;
      next = now + .05;
      due = now + .9;
    }
    if (!musicLevel || next > now + 6) return;
    echo.buffer ??= stereo(room(ctx.sampleRate), ctx.sampleRate);
    bar ??= perform(write(wanted, name, index, danger, stage));
    const until = performance.now() + SLICE_MS;
    if (!bar.work(() => now >= due || performance.now() < until) || next > now + .8) return;
    const v = voice('music', stereo(bar.channels, rate), 3);
    next = Math.max(next, now + .03);
    v?.src.start(next);
    next += bar.seconds;
    due = next - .3;
    index++;
    bar = undefined;
  }

  return {
    play, frame, schedule,
    stopLoops() {
      for (const v of active) if (v.src.loop && v.priority >= 0) fade(v, .045);
    },
    get voices() { return active.size; },
    volumes(s: number, m: number) {
      if (s === sfxLevel && m === musicLevel) return;
      sfxLevel = s;
      musicLevel = m;
      if (!m) { bar = undefined; track = undefined; }
      for (const v of active) {
        if (v.priority >= 0 && !(v.key === 'music' ? m : s)) fade(v, .012);
      }
      fx.gain.setTargetAtTime(s, ctx.currentTime, .022);
      music.gain.setTargetAtTime(m, ctx.currentTime, .045);
    },
  };
}
