import { worlds, theme, routes, form } from './worlds';
import type { GameAudio } from '../contracts';
import type { Track } from '../contracts/save';

export const rate = 24000;
export type Scene = Parameters<GameAudio['setScene']>[0];

// ---------- The tune ----------
const TEMPO: Readonly<Record<Track, Readonly<Record<Scene, number>>>> = {
  march: { menu: 72, battle: 104, boss: 138 },
  neon: { menu: 80, battle: 118, boss: 142 },
  drone: { menu: 60, battle: 84, boss: 112 },
};
export const beatsPerMinute = (track: Track, scene: Scene) => TEMPO[track][scene];
/** 0 calm, 3 everything. A step adds players instead of volume. */
export const heat = (scene: Scene, danger: number) => scene === 'boss' ? 3 : scene === 'menu' ? 0 : danger < 0.12 ? 0 : danger < 0.35 ? 1 : danger < 0.65 ? 2 : 3;

// ---------- The players ----------

const SIZE = 2048;
// Harmonic amplitudes. One table per colour, shared across all bars.
const colours = {
  upright: [1,.48,.23,.12,.09,.04], reed: [1,.06,.46,.04,.19,.02,.07],
  mute: [.62,.78,.46,.32,.21,.14,.07], bass: [1,.73,.44,.29,.14],
  air: [1,.19,.07], wire: [1,0,.08,0,0,.15], radio: [1,.04],
  glass: [1,.12,0,.18], growl: [.68,.8,.05,.36,.08,.2],
};
type Colour = keyof typeof colours;
const waves = new Map<Colour, Float32Array>();
function waveFor(colour: Colour) {
  const cached = waves.get(colour);
  if (cached) return cached;
  const wave = Float32Array.from({length: SIZE}, (_, i) =>
    colours[colour].reduce((sum, gain, k) => sum + gain * Math.sin(2*Math.PI*(k+1)*i/SIZE), 0) * .68);
  waves.set(colour, wave);
  return wave;
}

interface Tone {
  readonly colour: Colour; readonly bend: number; readonly hz: number; readonly at: number; readonly length: number; readonly level: number;
  /** Filter: where it opens to, where it settles, and how fast, in seconds. */
  readonly open: number; readonly rest: number; readonly close: number;
  readonly attack: number; readonly release: number;
  /** Cents between the two voices. */
  readonly spread: number;
  readonly pan?: number; readonly peak?: number;
  /** 0 to 1: how much of the level is left at the end of the note. */
  readonly hold?: number;
}
interface Hit { readonly at: number; readonly level: number; readonly kind: 'kick' | 'snare' | 'tom' | 'tick' | 'brush' | 'boom'; readonly pan?: number }
type Out = readonly [Float32Array, Float32Array];

function tone([left, right]: Out, n: Tone): void {
  const { hz, level, open, rest, close, spread, attack, release, pan = 0, peak = 0.7, hold = 0.75 } = n;
  const table = waveFor(n.colour), start = Math.round(n.at * rate), body = Math.round(n.length * rate), size = Math.min(left.length - start, body + Math.round(release * 4 * rate));
  const up = 2 ** (spread / 2400), a = (hz * up * SIZE) / rate, b = (hz / up * SIZE) / rate, damp = 2 - 2 * peak * 0.9;
  const l = level * Math.min(1, 1 - pan), r = level * Math.min(1, 1 + pan), fall = Math.exp(-1 / (release * rate)), shut = Math.exp(-32 / (close * rate)), swell = 1 / (attack * rate);
  let speed = 1, p = 0, q = 31, gain = 1, sweep = 1, a1 = 0, a2 = 0, a3 = 0, l1 = 0, l2 = 0, r1 = 0, r2 = 0;
  for (let i = 0; i < size; i++) {
    if (i % 32 === 0) {
      const cut = Math.min(9500, rest + (open - rest) * sweep), g = Math.tan((Math.PI * cut) / rate);
      const progress = Math.min(1, i/body);
      speed = 1 + n.bend * progress + (n.colour === 'radio' ? .009 * progress * Math.sin(31*i/rate) : 0);
      sweep *= shut;
      a1 = 1 / (1 + g * (g + damp)); a2 = g * a1; a3 = g * a2;
    }
    const x = table[p | 0]!, y = table[q | 0]!;
    p += a*speed; if (p >= SIZE) p -= SIZE;
    q += b*speed; if (q >= SIZE) q -= SIZE;
    // Each side hears one voice more than the other.
    const u = x * 0.7 + y * 0.3, v = x * 0.3 + y * 0.7;
    let v3 = u - l2, v1 = a1 * l1 + a2 * v3, v2 = l2 + a2 * l1 + a3 * v3; l1 = 2 * v1 - l1; l2 = 2 * v2 - l2; const yl = v2;
    v3 = v - r2; v1 = a1 * r1 + a2 * v3; v2 = r2 + a2 * r1 + a3 * v3; r1 = 2 * v1 - r1; r2 = 2 * v2 - r2;
    if (i > body) gain *= fall;
    const env = gain * Math.min(1, i * swell) * (1 - (1 - hold) * Math.min(1, i / body));
    left[start + i] = left[start + i]! + yl * env * l;
    right[start + i] = right[start + i]! + v2 * env * r;
  }
}

const DRUMS = {
  // from Hz, to Hz, how fast it drops, length, noise, noise colour, click
  kick: [340, 58, 0.03, 0.28, 0.08, 0.5, 0.6], boom: [240, 48, 0.07, 0.95, 0.12, 0.2, 0.4], tom: [205, 88, 0.05, 0.42, 0.14, 0.2, 0.3],
  snare: [255, 172, 0.02, 0.24, 0.85, 0.75, 0.3], tick: [0, 0, 1, 0.045, 1, 0.98, 0], brush: [0, 0, 1, .39, .93, .42, 0],
} as const;
function strike([left, right]: Out, { at, level, kind, pan = 0 }: Hit): void {
  const [from, to, drop, length, noise, colour, click] = DRUMS[kind], start = Math.round(at * rate), size = Math.min(left.length - start, Math.round(length * rate));
  const down = Math.exp(-1 / (drop * rate)), l = level * Math.min(1, 1 - pan), r = level * Math.min(1, 1 + pan);
  let phase = 0, bend = 1, seed = 7919 + start, air = 0;
  for (let i = 0; i < size; i++) {
    const left1 = 1 - i / size, env = left1 * left1 * left1, t = i / rate;
    seed = Math.imul(seed, 1664525) + 1013904223 | 0;
    const white = seed / 2147483648;
    air += colour * (white - air);
    let s = noise * (kind === 'tick' ? white - air * 0.6 : air) * env;
    if (kind === 'brush') s *= Math.min(1, t*28);
    else if (from) { phase += (2 * Math.PI * (to + (from - to) * bend)) / rate; bend *= down; s += Math.sin(phase) * (1 - noise * 0.4) * env + (i < 60 ? white * click * (1 - i / 60) : 0); }
    left[start + i] = left[start + i]! + s * l;
    right[start + i] = right[start + i]! + s * r;
  }
}

// ---------- The arrangement ----------

export interface Score { readonly bed: readonly Tone[]; readonly front: readonly Tone[]; readonly hits: readonly Hit[]; /** Seconds. */ readonly length: number }

export function write(track: Track, scene: Scene, index: number, danger: number, stage: number): Score {
  const id = Math.min(9, Math.max(0, Math.floor((stage-1)/5))) || 0;
  const world = worlds[id]!, space = id >= 5 && id <= 7, hole = id === 9;
  const boss = scene === 'boss', menu = scene === 'menu', hot = heat(scene, danger);
  const beat = 60 / beatsPerMinute(track, scene) * (hole ? 1.32 : 1);
  const bar = index % 8, phrase = Math.floor(index/8) % form.length;
  const [route, entry, cadence] = form[phrase]!;
  const root = boss && bar%2 === 0 ? 0 : routes[route]![bar]!;
  const key = world.key + ([0,-2,1,-1,2][(stage-1)%5] ?? 0);
  const hz = (d: number) => 146.83 * 2 ** ((key + world.mode[(d%7+7)%7]!)/12 + Math.floor(d/7));
  const bed: Tone[] = [], front: Tone[] = [], hits: Hit[] = [];
  const score = { bed, front, hits, length: beat*4 };
  // Let the previous tails decay into air at the end of each section.
  const stop = bar === 7 ? cadence : bar === 3 && phrase%3 === 1 ? 2 : 4;
  if (!stop) return score;
  const level = menu ? .81 : 1;
  function play(out: Tone[], colour: Colour, d: number, at: number, duration: number, gain: number, pan = 0) {
    if (at >= stop) return;
    const struck = colour === 'upright' || colour === 'glass' || colour === 'wire' || colour === 'bass';
    const airy = colour === 'air' || colour === 'radio';
    const bright = (menu ? 1550 : 1950 + 200*hot) * (track === 'neon' ? 1.24 : track === 'drone' ? .72 : 1);
    out.push({ colour, hz: hz(d), at: beat*at, length: beat*Math.min(stop-at,duration),
      level: gain*level, pan, spread: airy ? 2 : colour === 'upright' ? 8 : 5,
      open: struck ? bright*1.6 : bright*.45, rest: struck ? 670 : bright, close: struck ? .072 : .13,
      attack: struck ? .004 : airy ? .075 : .028, release: airy ? .2 : struck ? .075 : .095,
      hold: struck ? .19 : .79, peak: .28, bend: hole ? -.093 : id === 7 ? (pan > 0 ? -.06 : .046) : 0 });
  }
  function hit(kind: Hit['kind'], gain: number, ...times: number[]) {
    for (const at of times) if (at < stop) hits.push({ at: at*beat, kind, level: gain*level, pan: kind === 'brush' ? .32 : 0 });
  }

  const solo = id === 0 && (menu || !hot);
  const thin = phrase%4 === 2 && bar < 3;
  const walking = !thin && (track !== 'drone' || bar%4 === 2);
  for (const [at, d] of world.bass) {
    if (!walking && at > .5) continue;
    // Change the turnaround under the reply, keeping the local pulse.
    const turn = at >= 2 && bar%4 === 2;
    const note = root + (turn ? [d, -1, 2, -3][route]! : d) - 7;
    const length = walking ? (space ? .95 : .66) : 2.6;
    play(bed, solo ? 'upright' : 'bass', note, at, length, .109);
    play(bed, solo ? 'upright' : 'bass', note+7, at, length*.83, .064);
  }
  if (!solo && !thin) {
    if (track === 'drone') play(bed, 'air', root, 0, 3.5, .046, -.36);
    else if (!space) {
      for (const at of id === 2 || track === 'neon' ? [.66,2.66] : [1.66]) {
        play(bed, 'upright', root+2, at, .62, .065, .36);
        play(bed, id === 2 ? 'reed' : 'upright', root+6, at, .5, .044, .46);
      }
    }
    if (!space || hot > 1) hit('brush', .083, 1, 3);
    if (!menu) {
      hit(track === 'drone' ? 'boom' : 'kick', .128, 0, ...(track === 'neon' ? [1,2,3] : [2]));
      if (hot) hit('tom', .091, 1.66, ...(hot > 1 ? [2.75] : []));
      if (hot > 1) hit('tick', .033, .66,1.66,2.66,3.66);
      if (bar%4 === 2 && hot) hit('brush', .066, 3.4);
      if (hot === 3) {
        hit('snare', .093, 2);
        hit('kick', .09, .75,3.5);
      }
    }
  }
  if (boss) {
    // A pedal under the changing harmony, answered a scale step above.
    play(bed, 'growl', -7, 0, 1.36, .054);
    play(bed, 'growl', bar%2 ? 1 : 0, 2.5, .55, .058);
  }
  const part = bar-entry;
  const answer = part === 4 || part === -1 || (part === 6 && route%2 === 0);
  const line = answer ? world.answer : theme[part];
  if (line) {
    const side = space ? (bar%2 ? .68 : -.68) : -.16;
    const shift = (answer ? root : 0) + ((menu && id !== 6) || track === 'drone' ? 0 : 7);
    const colour = phrase%4 === 1 && id === 2 ? 'reed' : world.lead;
    // Leave the opening fifth intact. Vary the second half of the
    // statement through inversion, a delayed entrance and a held ending.
    for (const [i,[onset,degree]] of line.entries()) {
      const vary = !answer && part >= 2;
      if (vary && route === 3 && i === line.length-1) break;
      const d = vary && route === 1 ? 6-degree : degree;
      const at = vary && route === 2 && !i ? onset+.44 : onset;
      const length = ((vary && route === 3 && i === line.length-2 ? 3.86 : line[i+1]?.[0] ?? 3.86)-at) * (boss ? .68 : .93);
      play(front, colour, shift+d, at, length, .112, side);
      if (space) play(front, id === 6 ? 'wire' : 'air', shift+d, at+.39, length, .043, -side);
      if (hot === 3 && !space) play(front, id === 2 ? 'reed' : 'mute', shift+d-7, at, length*.75, .041, .28);
    }
  }
  return score;
}

/** Seconds a bar may ring on into the next. */
const TAIL = 1.2;

/**
 * Turns a bar into sound a few notes at a time, so no frame of the battle has to wait for it.
 * `work` returns true once everything is played.
 */
export function perform({ bed, front, hits, length }: Score) {
  const size = Math.ceil((length + TAIL) * rate), low: Out = [new Float32Array(size), new Float32Array(size)];
  let at = 0;
  const steps = bed.length + 1 + front.length + hits.length;
  /** The strings step back for every kick, so the drums cut through without being louder. */
  function duck() {
    for (const { at: when, kind } of hits) {
      if (kind !== 'kick' && kind !== 'boom') continue;
      const start = Math.round(when * rate), n = Math.min(size - start, Math.round(0.2 * rate));
      for (let i = 0; i < n; i++) { const g = 0.5 + 0.5 * (i / n); low[0][start + i]! *= g; low[1][start + i]! *= g; }
    }
  }
  return {
    channels: low, seconds: length,
    work(more: () => boolean): boolean {
      while (at < steps) {
        if (at < bed.length) tone(low, bed[at]!);
        else if (at === bed.length) duck();
        else if (at <= bed.length + front.length) tone(low, front[at - bed.length - 1]!);
        else strike(low, hits[at - bed.length - 1 - front.length]!);
        at++;
        if (at < steps && !more()) return false;
      }
      return true;
    },
  };
}

/** The room: two seconds of dark echo, different on each side. */
export function room(sampleRate: number, seconds = 1.7): readonly [Float32Array, Float32Array] {
  let seed = 4021;
  const side = () => {
    let air = 0;
    return Float32Array.from({ length: Math.round(seconds * sampleRate) }, (_, i) => {
      const t = i / sampleRate;
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      // Darker as it dies away.
      air += Math.min(1, (0.42 - 0.17 * t) * 24000 / sampleRate) * (seed / 2147483648 - air);
      return air * Math.exp(-t * 3.6) * Math.min(1, t / 0.012);
    });
  };
  return [side(), side()];
}
