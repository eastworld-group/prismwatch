import type { Point } from '../../contracts/art';
import { direction } from './rig';

export const ink = '#0b1023', light = '#fff1b5', snow = '#fffdea';
export const n = (v: number) => +v.toFixed(2);
export const many = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join('');
export const at = (x: number, y: number, svg: string, angle = 0, sx = 1, sy = sx) =>
  `<g transform="translate(${n(x)} ${n(y)})${angle ? ` rotate(${n(angle)})` : ''}${sx === 1 && sy === 1 ? '' : ` scale(${n(sx)} ${n(sy)})`}">${svg}</g>`;
export const pos = (o: Point, svg: string, angle = 0, sx = 1, sy = sx) => at(o.x, o.y, svg, angle, sx, sy);
export const along = (u: Point, v: Point, svg: string) => pos(u, svg, direction(u, v));

const paint = (key: string) => key.startsWith('#') ? key : `url(#${key})`;
const opacity = (a = 1) => a === 1 ? '' : ` opacity="${a}"`;
export const p = (c: string, d: string, a?: number) => `<path fill="${paint(c)}"${opacity(a)} d="${d}"/>`;
export const l = (c: string, w: number, d: string, a = 1, dash = '') =>
  `<path fill="none" stroke="${paint(c)}" stroke-width="${w}"${opacity(a)} d="${d}"${dash ? ' ' + dash : ''}/>`;
export const e = (c: string, x: number, y: number, r: number, h = r, a?: number) =>
  h === r ? `<circle fill="${paint(c)}"${opacity(a)} cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>` :
    `<ellipse fill="${paint(c)}"${opacity(a)} cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(h)}"/>`;
export const box = (c: string, x: number, y: number, w: number, h: number, r = 0) =>
  !r ? p(c, `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`) :
    `<rect fill="${paint(c)}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}"/>`;
export const cut = (key: string, d: string, svg: string) =>
  `<clipPath id="${key}"><path d="${d}"/></clipPath><g clip-path="url(#${key})">${svg}</g>`;

const swatches = new Map<string, string>();
const vertical = 'x2="0" y2="1"', ball = 'cx=".32" cy=".18" r=".85"';
function gradient(name: string, values: string, params = '') {
  const tag = params.startsWith('cx') ? 'radialGradient' : 'linearGradient';
  const stops = values.split(' ').map((value, i, list) => {
    const [rgb, x = n(i / (list.length - 1)), alpha] = value.split(':');
    return `<stop offset="${x}" stop-color="#${rgb}"${alpha ? ` stop-opacity="${alpha}"` : ''}/>`;
  });
  swatches.set(name, `<${tag} id="@" ${params}>${stops.join('')}</${tag}>`);
}

// The narrow reflected stripe in the metal is the warm horizon.
for (const [key, values] of Object.entries({
  tin: 'b26940 e3d8a6 809b99 34445a 723731 b06638',
  chrome: 'fa9462 fff6da a2bfd2 496080 131930 90aac1',
  polished: '72aae4 ffffff c2eaff 4668a0 202652 d8ffff',
  brass: 'bb6531 fff2a0 ed963c 85342a 371634 f2983b',
  gold: 'ffab39 fffeda ffc943 a55116 532032 ffe37d',
  fire: 'fff093 ff8e12 f63505 711328 ff5408 fff283',
  pearl: 'ffc24b ffffff fffad5 e9aa44 794397 fffad1',
  leather: 'e69d52 8e3b1f 451825 1b1427 603644',
  coat: 'ffb660 b55023 81331c 401626 201327 683744',
  red: 'ff9048 ff3932 b70c19 6e0624 330e28 a44251',
  rook: 'ffcf75 ff710e df3805 631629 f5923d',
  juno: 'ffc16e ff3646 d80016 450d32 ff3847',
  hive: 'fff6ad ffc70e f19600 7b340c ffd624',
  isla: 'ffffef 96ffff 3aacf6 234a98 bffaff',
  nix: 'ffceb6 e592ff 903bce 340f54 be74fb',
  bram: 'fff490 79ef72 12975b 0f3b40 89ffd6',
  navy: '94565b 395477 1e3256 090f23 495a80',
  hide: 'd78545 59323a 221c2a 151325 52313a',
  wool: 'f5b866 fff0c8 e9c293 a98070 54435c 756280',
  cool: 'efac6c d8bd9b 96807e 544564 312a45 48506c',
  prism: 'ff93bd ffefac 93ffff 8ca4ff efb1ff',
})) {
  gradient(key, values);
  gradient(key + 'Y', values, vertical);
  gradient(key + 'D', values, 'x1=".16" x2=".8" y2="1"');
  gradient(key + 'B', values, ball);
}
gradient('amber', 'ffffff fffcb5 ffd236 ff8600 c33706', ball);
gradient('heart', 'fffaa6 ffb20b ff4d00 960c08 370c1b', 'cx=".5" cy=".68" r=".74"');
gradient('halo', 'ffb934:0:.9 ff7404:.34:.48 ff3f00:1:0', 'cx=".5"');
gradient('shine', 'fffffa:0:1 fff6bc:.25:.72 ffa95e:1:0', 'cx=".5"');
gradient('exhaust', 'ffffec fff575 ff8926:.55:.88 ff3107:1:0', vertical);
gradient('contact', '030615:0:.85 060923:.6:.55 0b1023:1:0', 'cx=".5"');
gradient('visor', '3c314d:0 18223e:.26 07132a:.53 1b141f:.75 7b351e:.94 ff9800:1', vertical);
gradient('edge', 'ed6222 ffb019 fff4a3 ffc129 ff6800');
gradient('shade', '070d24:0:.86 0a0b21:1:0', vertical);
gradient('rim', 'fffed7 ffd16f ff6b15:1:0', vertical);

// Each texture decodes on its own. Only ship the paints this part actually uses.
export function finish(id: string, svg: string) {
  const keys = new Map<string, string>();
  const clips = new Set(Array.from(svg.matchAll(/ id="(\w+)"/g), m => m[1]));
  const paths = svg.replace(/( id="|url\(#)(\w+)/g, (_, prefix: string, key: string) => {
    if (!keys.has(key)) keys.set(key, id + keys.size.toString(36));
    return prefix + keys.get(key);
  });
  let defs = '';
  for (const [key, name] of keys) {
    if (clips.has(key)) continue;
    const gradient = swatches.get(key);
    if (!gradient) throw Error('Unknown paint ' + key);
    defs += gradient.replace('@', name);
  }
  return (defs ? '<defs>' + defs + '</defs>' : '') + paths;
}

export const star = (x: number, y: number, r: number) => at(x, y, p(light, 'M0 -12L3 -4 12 -4 5 2 7 11 0 6 -7 11 -5 2 -12 -4 -3 -4Z'), 0, r / 12);
export const bolt = (x: number, y: number, r = 3) => e('chromeB', x, y, r);
export const glint = (x: number, y: number, s = 1) => at(x, y, e('shine', 0, 0, 21) + p(snow, 'M-24 0L-2 -2 0 -17 2 -2 24 0 2 2 0 17 -2 2Z'), -21, s);
export const jet = (x: number, y: number, w: number, h: number) => at(x, y,
  e('halo', 0, 5, 42, 48) + p('exhaust', 'M-17 0Q-11 38 0 110Q10 32 17 0Z') +
  p(snow, 'M-12 0L0 49 12 0Z') + e('shine', 0, 1, 36, 9), 0, w / 34, h / 110);
export const scuffs = (x: number, y: number, s = 1) => at(x, y,
  p('#6b281d', 'M-22 5L-7 -5 -9 0 3 -7 0 -2 15 -7 3 3 4 0 -7 7 -6 2 -16 7Z M11 4l5 -5 6 3 -8 1 -7 6Z') +
  l('#ffe3a1', 2, 'M-17 8L-7 3 -8 8 2 1 3 5 15 -6M12 7L23 2'), 0, s);
