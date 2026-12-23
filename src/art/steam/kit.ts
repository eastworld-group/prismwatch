import type { Ramp } from './contract';
import type { Point } from '../../contracts/art';

export const ink = '#241619', outer = 7, inner = 4, fine = 2.5;
// Shared material ramps, from turned edge through the field to the lit edge.
export const [bs, b, bl] = ['#9d4924', '#e69a38', '#ffcf65']; // brass
export const [cs, c, cl] = ['#793329', '#c26331', '#ff9954']; // copper
export const [ls, l, ll] = ['#45212a', '#80402a', '#b96738']; // saddle
export const [is, m, ml] = ['#312633', '#494053', '#817485']; // iron
export const [ts, t, tl] = ['#0b4252', '#087886', '#35c7c2']; // enamel
export const [rs, r, rl] = ['#8c1b31', '#dc3432', '#ff7150']; // vermilion
export const [ws, w, wl] = ['#bf8247', '#ffe3a0', '#fff9d8']; // ivory
export const rim = '#70bace', glass = '#60ece4', hot = '#ff9419', sun = '#fff474';
export const trim = (i: number) => [cs, ml, c, b, b, '#f9ba44', '#ff8728', w][i] ?? b;
export const shell = (i: number) => i >= 3 ? t : i === 2 ? c : i ? m : l;
export const repeat = <T>(arr: readonly T[], fn: (v: T, index: number) => string) => arr.map(fn).join('');
export const round = (v: number) => +v.toFixed(3), rad = (a: number) => a * Math.PI / 180;
export const pt = (x: number, y: number) => ({ x, y });
export const on = (o: Point, a: number, x: number, y: number) => pt(o.x + Math.cos(rad(a)) * x - Math.sin(rad(a)) * y, o.y + Math.sin(rad(a)) * x + Math.cos(rad(a)) * y);
export const dist = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y);
export const angle = (p: Point, q: Point) => Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
export const g = (t: string, s: string, id = '') => `<g${id ? ' id="' + id + '"' : ''}${t ? ' transform="' + t + '"' : ''}>${s}</g>\n`;
export const at = (o: Point, a: number, s: string, id?: string) => g(`translate(${round(o.x)} ${round(o.y)}) rotate(${round(a)})`, s, id);
export const xy = (x: number, y: number, s: string, a = 0) => at(pt(x, y), a, s);
export const along = (p: Point, q: Point, s: string, id?: string) => at(p, angle(p, q) - 90, s, id);
export const paint = (c: string, w: number, l = ink) => `fill="${c}"` + (w ? ` stroke="${l}" stroke-width="${w}"` : "");
export const p = (d: string, c: string, w = outer) => `<path d="${d}" ${paint(c, w)}/>`;
export const f = (d: string, c: string) => p(d, c, 0);
export const e = (x: number, y: number, rx: number, ry: number, c: string, w = inner) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${paint(c, w)}/>`;
export const disc = (x: number, y: number, r: number, c: string, w = inner) => e(x, y, r, r, c, w);
export const box = (x: number, y: number, width: number, height: number, rx: number, c: string, w = inner) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" ${paint(c, w)}/>`;
export const line = (d: string, c = ink, w = fine) => `<path d="${d}" ${paint('none', w, c)}/>`;
export function glowPaint(id: string, tint?: string) {
  return `<defs><radialGradient id="${id}"><stop stop-color="${tint ? '#ffffff' : '#fff68a'}" stop-opacity=".45"/>` +
    `<stop offset=".53" stop-color="${tint ?? '#ffbe28'}" stop-opacity=".27"/>` +
    `<stop offset="1" stop-color="${tint ?? '#ff7400'}" stop-opacity="0"/></radialGradient></defs>`;
}
export const amber = glowPaint('amber');

// The highlight breaks hard on turned metal. The same bevel works on a circular
// bearing and on its oblique projection. Keep the outline on top of the paint.
export const ramps: readonly Ramp[] = [[bs, b, bl], [cs, c, cl], [ls, l, ll], [is, m, ml], [ts, t, tl], [rs, r, rl], [ws, w, wl], [is, ml, '#c5d7de'], [cs, '#f9ba44', w], [bs, '#ff8728', sun], [bs, cs, cl], ['#234973', '#7ccce5', '#e4ffff']];
export const shade = (a: string) => ramps.find(q => q[1] === a)?.[0] ?? is;
export const light = (a: string) => ramps.find(q => q[1] === a)?.[2] ?? ml;
export const facet = (d: string, a: string, shadow: string, lit: string, edge = '', weight = outer) =>
  f(d, a) + f(shadow, shade(a)) + f(lit, light(a)) + (edge ? f(edge, rim) : '') + p(d, 'none', weight);
export function hub(x: number, y: number, rx: number, ry: number, a: string, width = inner) {
  return xy(x, y, e(0, 0, rx, ry, a, 0) + g(`scale(${rx / 20} ${ry / 20})`,
    f('M-14 -14A20 20 0 1 0 19 6Q9 13 0 9Q-16 4 -14 -14Z', shade(a)) +
    f('M-9 -17Q9 -26 19 -5Q7 -13 -9 -10Z', light(a)) +
    f('M-18 -5Q-18 8 -8 13Q-21 9 -18 -5', rim)) +
    e(0, 0, rx, ry, 'none', width));
}
// A band around a vertical cylinder.
export function band(x: number, y: number, width: number, h: number, a: string, weight = inner) {
  const v = width / 2;
  return xy(x, y, box(-v, 0, width, h, 4, a, 0) +
    f(`M${2 - v} 1H${-v * .36}V${h}H${2 - v}Z`, shade(a)) +
    f(`M${v * .28} 0H${v * .74}V${h}H${v * .28}Z`, light(a)) +
    box(-v, 0, width, h, 4, 'none', weight));
}

export const stud = (x: number, y: number, a = b, size = 4) => disc(x, y, size, a, fine) + disc(x + 0.7, y - 1, size * .46, wl, 0);
// Rusty's first repair. A strip of tape holds the brass splice over an empty bolt hole.
export const patch = (x: number, y: number) => xy(x, y,
  p('M-29 -14L22 -17L29 -10V14L-23 17L-29 9Z', b, 4) +
  stud(-19, 1, ml, 5) + disc(19, -2, 5, ink, 0) +
  p('M-3 -25L14 -22L5 19L0 17L-4 22L-13 19Z', w, 3) + line('M-7 7L5 11', ws, 3), -9);
export const tube = (d: string, a: string, n: number) => line(d, ink, n + 5) + line(d, a, n);
export const vents = (x: number, y: number, n: number, pitch: number, span: number) => xy(x, y, repeat(Array.from({ length: n }, (_, i) => i * pitch),
  v => line(`M0 ${v + 2}h${span}`, ws, 4) + line(`M0 ${v}h${span}`, ink, 4)));
// A split diamond, like the ray in the rifle's lens.
export const mark = (x: number, y: number, a: string, scale = 1) => xy(x, y, g(`scale(${scale})`, f('M0 -14L4 -4L14 0L4 4L0 14L-4 4L-14 0L-4 -4Z', a) + disc(0, 0, 2.5, ts, 0)));

// Small, backlit curl leaving a hot seam.
export const vapour = (x: number, y: number, a = 0) => xy(x, y,
  p('M0 0Q-7 -15 -26 -13Q-47 -14 -44 -27C-71 -22 -71 -52 -54 -51Q-45 -65 -30 -49Q-17 -48 -23 -32Q-4 -32 0 0Z', '#acd4dc', 3) +
  f('M-61 -39Q-61 -48 -52 -47Q-43 -59 -33 -46Q-26 -45 -28 -40L-43 -43L-52 -38Z', wl) +
  disc(-69, -61, 5, wl, 2), a);
