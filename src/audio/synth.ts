import type { GameAudio } from '../contracts';

export const rate = 24000;
export type Scene = Parameters<GameAudio['setScene']>[0];
export const loops = ['lance-laser', 'cryo-beam', 'scorch-jet'] as const;

// Hz, length (ms), level (%), final Hz, breath (0..1), offset and attack (ms).
type Note = [number, number, number, number?, number?, number?, number?];
const chime = (notes: number[], step = 65, length = 340, level = 10, delay = 0) =>
  notes.map((f, i): Note => [f, length, level, f, 0, delay + i * step, 7]);
const blast = (ms: number, level: number): Note[] =>
  [[400, ms, level, 75, .43], [2600, ms * .74, level, 300, 1]];

const scores = {
  popgun: [[315, 104, 12, 142, .18], [1460, 27, 5, 490, .91]],
  thud: [[238, 610, 24, 68], [362, 370, 13, 157, .32, 12], [1910, 420, 15, 176, 1]],
  crack: [[4200, 83, 17, 1480, .9], [2470, 135, 10, 890, .35], [790, 182, 8, 275, .54, 19]],
  'seeker-missiles': [[360, 186, 10, 1360, .53], [1800, 220, 9, 350, 1]],
  'siege-rocket': [[190, 380, 15, 550, .6], ...blast(210, 10)],
  'rail-driver': [[2550, 61, 15, 190, .45], [730, 245, 7, 140], [3900, 180, 10, 450, 1, 29]],
  'arc-coil': [0, 39, 58, 103].map((t, i): Note => [1700, 51, 12, 300 + 230*i, .68, t]),
  'gravity-charge': [[620, 400, 14, 74], [224, 470, 10, 143, .18, 48]],
  hit: [[1250, 32, 4, 520, .52]],
  small: blast(135, 9), medium: blast(285, 13), large: blast(550, 18),
  death: [[650, 124, 8, 178, .26]],
  elite: [[830, 365, 13, 154], ...blast(390, 11), ...chime([587, 880], 60, 360, 8, 120)],
  core: chime([880, 1319, 1175]),
  'base-hit': [[322, 380, 17, 136, .2], [301, 420, 12, 128, 0, 85]],
  barrier: [[1175, 260, 9, 821], [587, 271, 8]],
  break: [[1410, 355, 14, 215, .55], ...chime([1175, 784, 466, 220], 43, 238)],
  barrage: [0, 85, 170, 255, 340].map((t, i): Note => [790+i*230, 320, 19, 130, .63, t]),
  overdrive: [[147, 760, 14, 1175, .08, 0, 220], [220, 790, 10, 1760, 0, 0, 210]],
  swarm: Array.from({length: 12}, (_, i): Note => [273+i*50, 245, 7, 940-i*53, .2, i*39]),
  'deep-freeze': [[3800, 950, 12, 400, 1], ...chime([1760, 1480, 1319, 880, 740], 68, 820, 8)],
  bulwark: [...blast(320, 13), ...chime([220, 330, 440, 660], 49, 700)],
  eclipse: [[880, 840, 14, 165, 0, 0, 125], [165, 950, 13, 880, 0, 0, 360]],
  'wave-start': chime([294, 440, 587], 83, 300, 8),
  'draft-open': chime([440, 659, 988], 48),
  pick: chime([659, 880], 55, 260),
  // Two sweeps converge, then a D add9 bell blooms with a high answering cascade.
  fusion: [[185, 355, 13, 880, .12, 0, 153], [1760, 350, 9, 880, 0, 0, 160],
    ...blast(460, 11).map((n): Note => [n[0], n[1], n[2], n[3], n[4], 252]),
    ...chime([294, 440, 587, 740, 880, 1319], 33, 1340, 9, 245),
    ...chime([1760, 1480, 1319, 1175, 1760], 89, 925, 6, 527)],
  'boss-start': [[220, 970, 17, 145], [330, 890, 13, 217, .15, 133], ...blast(480, 12)],
  'boss-warning': [0, 143, 286].map((t): Note => [740, 132, 18, 988, 0, t]),
  stopped: chime([330, 494, 659, 988], 52, 402, 12),
  breach: [[550, 525, 18, 130, .16], ...blast(600, 14)],
  'boss-death': [...blast(1200, 22), [1480, 980, 16, 82, .38, 151],
    [650, 940, 21, 111, .68, 378], ...chime([294, 587, 880], 105, 1190, 10, 510)],
  win: chime([294, 370, 440, 587, 740, 880, 1175], 101, 861, 11, 225),
  loss: chime([440, 349, 330, 220], 190, 900, 12),
  tap: [[870, 68, 8, 620]], back: [[586, 119, 8, 292]],
  buy: chime([740, 988], 52, 242), refuse: [[246, 169, 9, 168, .23]],
  'level-up': chime([440, 554, 659, 880]), unlock: chime([587, 880, 740, 1175], 88, 620),
  merge: [[370, 230, 9, 740], [1110, 230, 9, 740], ...chime([740, 1109, 1480], 43, 450, 9, 140)],
  crate: [[620, 70, 12, 260, .6], [410, 165, 15, 158, .33, 79], ...chime([587, 880, 1175], 66, 530, 9, 178)],
  evolve: [[147, 710, 13, 587, .2, 0, 110], ...chime([294, 440, 587, 740, 880, 1175], 86, 990, 11, 220)],
  count: [[1319, 46, 5, 1570]],
} satisfies Record<string, Note[]>;

export type Effect = keyof typeof scores | typeof loops[number] | 'whistle';
export const effects = [...Object.keys(scores), ...loops, 'whistle'] as Effect[];

function random(seed: number) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
}

// Mix partials into one buffer per cue or bar. No per-note audio nodes.
const wave = Float32Array.from({length: 16384}, (_, i) => {
  const p = 2 * Math.PI * i / 16384;
  return Math.sin(p) + .22 * Math.sin(2*p);
});

function mix(out: Float32Array, notes: Note[]) {
  let seed = 407;
  for (const [hz, ms, level, end = hz, air = 0, delay = 0, attack = 2] of notes) {
    const start = Math.round(delay * 24);
    const n = Math.min(out.length - start, Math.round(ms * 24));
    let phase = 0, noise = 0;
    for (let i = 0; i < n; i++) {
      const left = 1 - i / n;
      const hzNow = end + (hz - end) * left*left*left;
      phase += 16384 * hzNow / rate;
      const body = wave[phase & 16383]!;
      if (air) {
        seed = Math.imul(seed, 1664525) + 1013904223 | 0;
        noise += Math.min(1, hzNow / 3600) * (seed / 2147483648 - noise);
      }
      const gain = .01 * level * Math.min(1, i / (24 * attack)) * left * left;
      out[start+i] = out[start+i]! + gain * ((1-air)*body + air*noise*1.6);
    }
  }
  return out;
}

export function sound(key: Effect) {
  if (key in scores) {
    const notes = scores[key as keyof typeof scores] as Note[];
    const ms = Math.max(...notes.map(n => n[1] + (n[5] ?? 0)));
    return mix(new Float32Array(Math.ceil(ms * 24)), notes);
  }
  // Whole cycles per second so the loop point has no discontinuity.
  const rand = random(19);
  let wind = 0;
  return Float32Array.from({length: rate}, (_, i) => {
    const t = 2 * Math.PI * i / rate, s = Math.sin;
    wind += .28 * (rand()*2 - 1 - wind);
    switch (key) {
      case 'lance-laser': return .043*s(220*t + .6*s(440*t)) + .014*s(447*t);
      case 'cryo-beam': return .016*(s(880*t) + s(883*t) + .6*s(1319*t))*(.8+.2*s(5*t));
      case 'scorch-jet': return (.12*wind + .02*s(159*t))*(.8+.18*s(9*t));
      default: return .014*s(880*t + .55*s(6*t)) + .004*s(1760*t) + .009*wind;
    }
  });
}

// One bar plus overlapping releases. The motif returns every eight bars
// with different inversions, pickups, rests and drum fills.
export function bar(scene: Scene, index: number, danger: number, seed: number) {
  const boss = scene === 'boss', calm = scene === 'menu';
  const beat = 60000 / (boss ? 136 : calm ? 76 : 108);
  const length = beat * 4;
  const rand = random(seed ^ Math.imul(index + 1, 0x9e3779b1));
  const bridge = index % 32 >= 24;
  const roots = boss ? [0, 1, 0, -2, 0, 5, 1, -5] :
    bridge ? [5, 0, -2, 3, -4, 5, 0, -5] : [0, -4, 3, -2, 0, 5, -4, -2];
  const root = roots[index % 8]!;
  const hz = (n: number) => (boss ? 185 : 146.83) * 2 ** ((root + n) / 12);
  const minor = root === 0 || root === 5;
  const chord = [0, minor ? 3 : 4, 7, minor ? 10 : 11];
  const notes: Note[] = [];
  const heat = boss ? 1 : danger;
  const step = beat / 4;
  for (const n of chord) {
    const f = hz(n + 12);
    notes.push([f, length+570, 3, f*1.002, 0, 0, 365], [f*.998, length+430, 2, f, 0, 0, 470]);
  }
  const inversion = Math.floor(rand()*3);
  for (let i = 0; i < 16; i++) {
    const t = step*i;
    if (i === 2 || i === 9 || (i === 12 && rand() < .55)) {
      const n = chord[(inversion + (i === 9 ? 2 : 0)) % 4]!;
      const f = hz(n + (bridge ? 12 : 24));
      notes.push([f, beat*1.68, 4+rand()*2, undefined, 0, t, 17]);
      if (i < 10) notes.push([f, beat, 1.6, undefined, 0, t+3*step, 25]);
    }
    if (calm) continue;
    if ([0, 6, 10].includes(i) || (i === 14 && rand() < .6)) {
      const f = hz(i === 10 ? 7 : 0);
      notes.push([f, beat*1.18, 9, f, 0, t, 9], [f*2, beat*.72, 4, f*2, .08, t]);
    }
    if (i % 2 === 0) notes.push([hz(19), step*1.6, 3, hz(12), .28, t]);
    if (heat > .23 && rand() < heat * .75) {
      const n = chord[(i + inversion) % 4]!;
      notes.push([hz(n+12), step*2.3, 5*heat, undefined, .06, t, 5]);
    }
    if (heat < .43 || (bridge && index % 8 < 2)) continue;
    if (i % 8 === 0 || (i === 11 && rand() < heat))
      notes.push([289, 211, 14*heat, 62, .08, t]);
    if (i % 8 === 4 || (i >= 14 && index % 4 === 3))
      notes.push([2780, 153, 10*heat, 740, .94, t], [311, 116, 6*heat, 176, .3, t]);
    if (i % 2 || rand() < heat*.5)
      notes.push([4330, 43+rand()*31, 3*heat, 2890, 1, t]);
  }
  return { samples: mix(new Float32Array(Math.ceil((length+600)*24)), notes), seconds: length/1000 };
}
