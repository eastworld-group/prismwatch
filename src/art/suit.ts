import type { CharacterArt, PartName, Point } from '../contracts/art';
import type { Form } from '../contracts/view';
import type { SetId } from '../contracts/ids';
import { BONE, DAWN, disc, flat, INK, line, mass, plate, prism, STEEL, type Energy, type Tier } from './kit';

export const part = (art: CharacterArt, name: PartName) => art.parts.find(p => p.name === name)!;
export const place = (svg: string, from: Point, to: Point, scale = 1) =>
  scale === 1 && from.x === to.x && from.y === to.y ? svg :
    `<g transform="translate(${to.x} ${to.y}) scale(${scale}) translate(${-from.x} ${-from.y})">${svg}</g>`;

// The roof of the visor, the centre of the breastplate and the belt hook.
const fit = {
  rook: { face: [105, 73, .69], chest: [99, 124, 1.03], hook: [74, 161] },
  juno: { face: [104, 78, .7], chest: [101, 116, .86], hook: [79, 146] },
  nix:  { face: [100, 77, .61], chest: [100, 113, .87], hook: [83, 145] },
  hive: { face: [100, 72, .62], chest: [100, 111, .83], hook: [82, 149] },
  isla: { face: [100, 77, .61], chest: [100, 114, .82], hook: [80, 143] },
  bram: { face: [101, 78, .72], chest: [100, 115, .94], hook: [72, 161] },
} as const;

export function lamps(form: Form, big: boolean) {
  const eye = (x: number) => disc(x, 0, 14.5, INK) + disc(x, 0, 12, form < 3 ? '#d66a27' : '#ff8924')
    + disc(x, 0, 10.1, form < 5 ? '#ffd366' : '#ffe881') + disc(x, 0, 8, '#fffbd7')
    + disc(x + 1, 0, 6.1, INK) + disc(x - 1, -3, 2.6, '#fff') + disc(x + 4, 2, 1.2, '#fff');
  const slope = [-7, -2, 4, 9, 10, 11, 12][form - 1]!;
  const brow = form === 1 ? '-30 -10 -10 -17 -7 -12 -28 -5' :
    `-28 ${-14 - slope * .6} -5 -13 -4 -7 -27 ${-8 - slope * .6}`;
  const lid = big ? flat(`-30 -11 -24 -15 -1 -9 -1 ${form >= 4 ? 3 : 0}`, '#091824') : plate(brow, BONE, 2);
  return `<g data-detail="lamps">${eye(-15)}${eye(15)}${lid}<g transform="scale(-1 1)">${lid}</g></g>`;
}

export function visor(set: SetId, form: Form) {
  const [x, y, scale] = fit[set].face;
  return `<g transform="translate(${x} ${y}) scale(${scale})">${lamps(form, true)}</g>`;
}

export function breast(set: SetId, svg: string) {
  const [x, y, scale] = fit[set].chest;
  return place(svg, { x: 100, y: 161 }, { x, y }, scale);
}

export function keepsake(set: SetId, form: Form) {
  const [x, y] = fit[set].hook;
  const shape = '-9 0 5 0 6 5 11 2 14 7 6 19 -5 19 -10 13';
  return `<g data-detail="patch" transform="translate(${x} ${y}) rotate(10)">
    ${line('0 -5 0 4', INK, 6)}${line('0 -5 0 4', BONE.hi, 3)}
    ${mass(shape, form >= 5 ? DAWN.mid : INK, '#c93f37')}
    ${flat('-9 0 6 0 6 4 -9 4', form >= 5 ? DAWN.mid : BONE.rim)}
    ${flat('-6 7 2 6 3 15 -5 16', '#81272c')}${line('-7 11 -3 11|1 10 5 10|-3 5 -2 9|-2 13 -1 17', BONE.rim, 1.6)}</g>`;
}

export const light: Record<SetId, Energy> = {
  rook: { deep: '#925939', main: '#ffb14a', core: '#fff4c9' },
  juno: { deep: '#ac2428', main: '#ff6426', core: '#fff9b2' },
  nix: { deep: '#52127b', main: '#f050ff', core: '#ffeaff' },
  hive: { deep: '#185638', main: '#94ec32', core: '#f2ffc8' },
  isla: { deep: '#155798', main: '#41cfff', core: '#efffff' },
  bram: { deep: '#146657', main: '#3affcf', core: '#eafff8' },
};
const casings = {
  rook: '-20 -13 -14 -19 14 -19 20 -13 20 12 0 22 -20 12',
  juno: '-26 -19 -9 -15 0 -19 9 -15 26 -19 16 5 0 24 -16 5',
  nix: '0 -22 10 -13 26 -17 18 0 23 12 9 14 0 23 -9 14 -23 12 -18 0 -26 -17 -10 -13',
  hive: '0 -23 20 -12 20 12 0 23 -20 12 -20 -12',
  isla: '0 -24 20 -3 0 25 -20 -3',
  bram: '-23 -9 -18 -17 18 -17 23 -9 23 9 18 17 -18 17 -23 9',
};
export function reactor(set: SetId, look: Tier, form: Form) {
  const e = light[set];
  const shell = plate(casings[set], look === 4 ? DAWN : look ? BONE : STEEL, 4)
    + (look ? flat('-19 -4 0 -17 19 -4 16 9 0 18 -16 9', INK) : '');
  return `<g transform="translate(100 161)">${shell}${disc(0, 0, 14, e.deep, INK, 3)}
    ${look >= 2 ? disc(0, 0, 15, 'none', e.main, 3) : ''}
    ${look >= 3 ? flat('-24 0 -7 -5 0 -22 7 -5 24 0 7 5 0 22 -7 5', e.main) : ''}
    <g opacity="${.65 + form * .05}">${flat('-11 4 -10 -6 -5 -2 0 -13 5 -3 10 -7 11 4 5 10 -5 10', e.main)}
    ${flat('-7 6 -3 -1 0 3 5 -5 6 6 0 11', e.core)}</g>${look === 4 ? prism(0, 0, 8, e) : ''}</g>`;
}
