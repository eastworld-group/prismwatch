import type { GameAudio } from '../contracts';
import type { Track } from '../contracts/save';

export const rate = 24000;
export type Scene = Parameters<GameAudio['setScene']>[0];

// ---------- The tune ----------
// D minor with a raised seventh and a flat second. Never a bell, never a major seventh: this is a last stand.

/** Semitones above D, and whether the chord is minor. */
const VERSE = [[0, 1], [-4, 0], [5, 1], [7, 0], [0, 1], [3, 0], [1, 0], [7, 0]] as const;
const SIEGE = [[0, 1], [0, 1], [1, 0], [0, 1], [0, 1], [-4, 0], [1, 0], [7, 0]] as const;
/** One theme for the whole game: beat, length, semitones above the D below middle C. The menu mourns it, the battle marches to it, the boss shouts it. */
const THEME: readonly (readonly (readonly [number, number, number])[])[] = [
  [[0, 1.5, 0], [1.5, 0.5, 7], [2, 2, 7]],
  [[0, 1, 8], [1, 0.5, 7], [1.5, 2.5, 3]],
  [[0, 1.5, 5], [1.5, 0.5, 8], [2, 1, 7], [3, 1, 5]],
  [[0, 2, 2], [2, 2, -1]],
  [[0, 1.5, 0], [1.5, 0.5, 3], [2, 2, 7]],
  [[0, 1.5, 10], [1.5, 2.5, 7]],
  [[0, 1, 8], [1, 1, 5], [2, 2, 1]],
  [[0, 1, 7], [1, 1, 5], [2, 1, 2], [3, 1, -1]],
];
/** Every stage plays in its own key, so the city further on also sounds further on. */
const KEYS = [0, -2, 1, -3, 2, -1, 3, -4, -2, 0];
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
/** Saw waves with fewer and fewer overtones, one an octave, so high notes stay clean. */
let saws: Float32Array[] | undefined;
const makeSaws = () => Array.from({ length: 7 }, (_, octave) => {
  const table = new Float32Array(SIZE + 1), top = Math.min(180, Math.floor(10500 / (45 * 2 ** octave)));
  for (let k = 1; k <= top; k++) for (let i = 0; i <= SIZE; i++) table[i] = table[i]! + Math.sin((2 * Math.PI * k * i) / SIZE) / k * 0.6;
  return table;
});
const sawFor = (hz: number) => (saws ??= makeSaws())[Math.max(0, Math.min(6, Math.ceil(Math.log2(hz / 45))))]!;

interface Tone {
  readonly hz: number; readonly at: number; readonly length: number; readonly level: number;
  /** Filter: where it opens to, where it settles, and how fast, in seconds. */
  readonly open: number; readonly rest: number; readonly close: number;
  readonly attack: number; readonly release: number;
  /** Cents between the two voices. */
  readonly spread: number;
  readonly pan?: number; readonly peak?: number;
  /** 0 to 1: how much of the level is left at the end of the note. */
  readonly hold?: number;
}
interface Hit { readonly at: number; readonly level: number; readonly kind: 'kick' | 'snare' | 'tom' | 'tick' | 'clank' | 'boom'; readonly pan?: number }
type Out = readonly [Float32Array, Float32Array];

function tone([left, right]: Out, n: Tone): void {
  const { hz, level, open, rest, close, spread, attack, release, pan = 0, peak = 0.7, hold = 0.75 } = n;
  const table = sawFor(hz), start = Math.round(n.at * rate), body = Math.round(n.length * rate), size = Math.min(left.length - start, body + Math.round(release * 4 * rate));
  const up = 2 ** (spread / 2400), a = (hz * up * SIZE) / rate, b = (hz / up * SIZE) / rate, damp = 2 - 2 * peak * 0.9;
  const l = level * Math.min(1, 1 - pan), r = level * Math.min(1, 1 + pan), fall = Math.exp(-1 / (release * rate)), shut = Math.exp(-32 / (close * rate)), swell = 1 / (attack * rate);
  let p = (start * 7) % SIZE, q = (start * 13 + 700) % SIZE, gain = 1, sweep = 1, a1 = 0, a2 = 0, a3 = 0, l1 = 0, l2 = 0, r1 = 0, r2 = 0;
  for (let i = 0; i < size; i++) {
    if (i % 32 === 0) {
      const cut = Math.min(9500, rest + (open - rest) * sweep), g = Math.tan((Math.PI * cut) / rate);
      sweep *= shut;
      a1 = 1 / (1 + g * (g + damp)); a2 = g * a1; a3 = g * a2;
    }
    const x = table[p | 0]!, y = table[q | 0]!;
    p += a; if (p >= SIZE) p -= SIZE;
    q += b; if (q >= SIZE) q -= SIZE;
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
  snare: [255, 172, 0.02, 0.24, 0.85, 0.75, 0.3], tick: [0, 0, 1, 0.045, 1, 0.98, 0], clank: [0, 0, 1, 0.55, 0.12, 0.6, 0],
} as const;
/** Struck steel: partials that do not belong together. */
const STEEL = [[311, 1], [523, 0.7], [838, 0.55], [1297, 0.3], [1913, 0.16]] as const;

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
    if (kind === 'clank') for (const [hz, share] of STEEL) s += Math.sin(2 * Math.PI * hz * t) * share * 0.42 * Math.exp(-t * (5 + hz / 160));
    else if (from) { phase += (2 * Math.PI * (to + (from - to) * bend)) / rate; bend *= down; s += Math.sin(phase) * (1 - noise * 0.4) * env + (i < 60 ? white * click * (1 - i / 60) : 0); }
    left[start + i] = left[start + i]! + s * l;
    right[start + i] = right[start + i]! + s * r;
  }
}

// ---------- The arrangement ----------

export interface Score { readonly bed: readonly Tone[]; readonly front: readonly Tone[]; readonly hits: readonly Hit[]; /** Seconds. */ readonly length: number }

/** One bar for the chosen soundtrack. The form is 32 bars: ride, theme, break, theme. */
export function write(track: Track, scene: Scene, index: number, danger: number, stage: number): Score {
  const beat = 60 / TEMPO[track][scene], hot = heat(scene, danger), at8 = index % 8, part = Math.floor(index / 8) % 4;
  const [root, minor] = (scene === 'boss' ? SIEGE : VERSE)[at8]!, key = scene === 'menu' ? 0 : KEYS[(stage - 1) % KEYS.length]!;
  const hz = (n: number) => 146.83 * 2 ** ((key + n) / 12), third = minor ? 3 : 4;
  const bed: Tone[] = [], front: Tone[] = [], hits: Hit[] = [];
  const quiet = scene === 'battle' && part === 2, fill = at8 === 7;
  const hit = (kind: Hit['kind'], level: number, ...beats: number[]) => { for (const b of beats) hits.push({ at: b * beat, level, kind, pan: kind === 'tom' ? (b % 2 ? 0.3 : -0.3) : kind === 'clank' ? 0.35 : 0 }); };

  const pad = (level: number, dark: number, low = -12) => {
    for (const [i, n] of [0, 7, 12, 12 + third].entries()) bed.push({ hz: hz(root + n + low), at: 0, length: beat * 4, level: level * (i ? 0.8 : 1), open: dark * 0.6, rest: dark, close: beat * 2, attack: beat * 0.7, release: beat * 0.35, spread: 14 + i * 3, pan: [0, -0.4, 0.4, 0][i]!, peak: 0.2, hold: 0.9 });
  };
  // Doubled an octave up: a phone cannot play the low one, and the ear fills it in.
  const bass = (beats: readonly number[], length: number, level: number, bite: number) => {
    for (const b of beats) for (const [n, share] of [[-12, 0.7], [0, 0.75]] as const) bed.push({ hz: hz(root + n), at: b * beat, length: length * beat, level: level * share * (b % 1 ? 0.8 : 1), open: bite * 1.5, rest: 340, close: 0.09, attack: 0.004, release: 0.035, spread: 9, peak: 0.55, hold: 0.6 });
  };
  /** Horns: the filter opens after the note has begun. */
  const theme = (level: number, bright: number, octave: number, soft: number) => {
    for (const [b, length, n] of THEME[at8]!) front.push({ hz: hz(n + octave), at: b * beat, length: length * beat * 0.92, level, open: bright * 0.45, rest: bright, close: 0.09 + soft, attack: 0.03 + soft, release: 0.09 + soft, spread: 11, pan: -0.12, peak: 0.25, hold: 0.8 });
  };
  const run16 = (level: number, bright: number, pattern: readonly number[]) => pattern.forEach((n, i) => {
    if (n < 0) return;
    bed.push({ hz: hz(root + [0, third, 7, 12][n]!), at: (i * beat) / 4, length: beat * 0.16, level: level * (i % 4 ? 0.75 : 1), open: bright, rest: 260, close: 0.05, attack: 0.004, release: 0.05, spread: 8, pan: i % 2 ? 0.35 : -0.35, peak: 0.45, hold: 0.5 });
  });

  if (scene === 'menu') {
    // The workshop at night: a drone, a far hammer, and the theme, slow and low.
    pad(track === 'neon' ? 0.05 : 0.055, track === 'drone' ? 700 : 950);
    if (track === 'neon') bass([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], 0.3, 0.075, 520);
    else hit('boom', 0.2, 0);
    if (track !== 'neon' && at8 % 2) hit('clank', 0.05, track === 'drone' ? 2.5 : 1.5, 3);
    if (track === 'neon') hit('tick', 0.025, 0.5, 1.5, 2.5, 3.5);
    if (part % 2 || track === 'march') theme(track === 'drone' ? 0.055 : 0.085, 1500, 0, 0.12);
    return { bed, front, hits, length: beat * 4 };
  }

  const boss = scene === 'boss', singing = boss ? part !== 0 || at8 > 3 : part === 1 || part === 3;
  if (track === 'march') {
    // Half-time drums, chugging low strings, horns.
    pad(0.042 + hot * 0.004, 900 + hot * 200);
    bass(boss ? [0, 0.5, 0.75, 1, 1.5, 1.75, 2, 2.5, 2.75, 3, 3.5, 3.75] : hot ? [0, 0.75, 1, 1.5, 2, 2.75, 3, 3.5] : [0, 0.75, 1.5, 2, 2.75, 3.5], 0.2, 0.13, 900 + hot * 260);
    if (singing) { theme(0.09 + hot * 0.012, 1700 + hot * 350, 12, 0); if (hot === 3) theme(0.07, 1100, 0, 0); }
    if (hot > 1 && !quiet) run16(0.045, 1500 + hot * 300, boss ? [0, 0, 2, 0, 3, 0, 2, 0, 0, 0, 2, 0, 3, 2, 1, 2] : [0, -1, 2, 0, -1, 2, 3, -1, 0, -1, 2, 0, 3, -1, 2, 1]);
    hit('boom', 0.26, 0);
    if (!quiet) hit('tom', 0.17, 1.5, 2.75, ...(hot ? [3.5] : []));
    if (hot && !quiet) { hit('snare', 0.2, 2); hit('kick', 0.26, 0.75, 1.5, ...(hot > 1 ? [2.5, 3.25] : [])); }
    if (boss) hit('kick', 0.26, 1, 3);
    if (hot > 1 || boss) hit('tick', 0.05, 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5);
    if (at8 % 4 === 3) hit('clank', 0.09, 2);
    if (fill) hit('tom', 0.2, 3, 3.25, 3.5, 3.75);
  } else if (track === 'neon') {
    // Four on the floor, rolling bass, a hard lead.
    pad(0.042, 1000 + hot * 220);
    bass(hot ? [0.25, 0.5, 0.75, 1.25, 1.5, 1.75, 2.25, 2.5, 2.75, 3.25, 3.5, 3.75] : [0.5, 1, 1.5, 2.5, 3, 3.5], 0.17, 0.14, 1100 + hot * 300);
    if (!quiet) hit('kick', 0.3, 0, 1, 2, 3);
    if (hot && !quiet) hit('snare', 0.17, 1, 3);
    hit('tick', 0.05, 0.5, 1.5, 2.5, 3.5, ...(hot > 1 ? [0.25, 0.75, 1.25, 1.75, 2.25, 2.75, 3.25, 3.75] : []));
    if (hot > 1 || boss || quiet) run16(0.045, quiet ? 900 : 1900, [0, 2, 3, 2, 1, 2, 3, 2, 0, 2, 3, 2, 1, 2, 1, 2]);
    if (singing) theme(0.085 + hot * 0.01, 2100 + hot * 400, 12, 0);
    if (fill && hot) hit('snare', 0.15, 3.25, 3.5, 3.75);
  } else {
    // Hardly there: a drone, a heartbeat and steel in the dark.
    pad(0.062, 640 + hot * 140);
    hit('boom', 0.26, 0, ...(boss ? [2] : []));
    hit('tom', 0.12, 0.5, ...(hot ? [2, 2.5] : []), ...(hot > 1 ? [3.25, 3.5] : []));
    if (at8 % 2) hit('clank', 0.06, 3);
    if (hot > 1) bass([0, 1, 2, 3], 0.4, 0.09, 420 + hot * 110);
    if (boss) hit('tick', 0.05, 0.5, 1, 1.5, 2.5, 3, 3.5);
    if (boss && singing) theme(0.07, 1300, 0, 0.08);
  }
  return { bed, front, hits, length: beat * 4 };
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
