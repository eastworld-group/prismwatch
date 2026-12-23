import type { CardDef, FamilyId, RoadId, WeaponId } from '../../contracts';
import { WEAPON_FAMILY } from '../../data/words';
import { cardIcon, weaponIcon } from './icons';

/**
 * One small scene for each thing a card can do: grey machines, white shots, and the effect in the family's colour.
 * f family, m machine, k dark, w white. A trailing l is a line.
 */
const p = (cls: string, d: string) => `<path class="${cls}" d="${d}"/>`;
const l = (cls: string, d: string, w = 3) => `<path class="${cls}l" stroke-width="${w}" d="${d}"/>`;
const dot = (cls: string, x: number, y: number, r: number) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
const ring = (cls: string, x: number, y: number, r: number, w = 3) => `<circle class="${cls}l" stroke-width="${w}" cx="${x}" cy="${y}" r="${r}"/>`;
const at = (x: number, y: number, k: number, inner: string, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${inner}</g>`;

/** A machine, 20 wide, its middle at the point. */
const foe = (x: number, y: number, k = 1, cls = 'm') => at(x, y, k, p(cls, 'M-6-9H6L10-3V5L5 9H-5L-10 5V-3Z') + p('k', 'M-6-2H-1.500V2H-6ZM1.500-2H6V2H1.500Z'));
/** A shot flying up. */
const shot = (x: number, y: number, k = 1, cls = 'w', turn = 0) => at(x, y, k, p(cls, 'M0-9 4-2V8H-4V-2Z'), turn);
const FLAME = 'M0-13C2-7 9-4 8 4 7 10 3 12 0 12-4 12-8 9-8 4-8 0-4-2-4-7-2-6-1-4 0-13Z';
const flame = (x: number, y: number, k = 1) => at(x, y, k, p('f', FLAME) + at(0, 4, .5, p('w', FLAME)));
const STAR = 'M0-14 3.500-5.500 11-10 7-3 14 0 7 3 11 10 3.500 5.500 0 14-3.500 5.500-11 10-7 3-14 0-7-3-11-10-3.500-5.500Z';
const boom = (x: number, y: number, k = 1) => at(x, y, k, p('f', STAR) + at(0, 0, .45, p('w', STAR)));
const flake = (x: number, y: number, k = 1, w = 3) => at(x, y, k, l('f', 'M0-12V12M-10.400-6 10.400 6M10.400-6-10.400 6M-4-11 0-7 4-11M-4 11 0 7 4 11', w));
const bolt = (x: number, y: number, k = 1, turn = 0) => at(x, y, k, p('f', 'M3-15-9 3H-2L-4 15 9-3H2Z'), turn);
const mine = (x: number, y: number) => at(x, y, 1, p('f', 'M-3-9H3V-6A7 7 0 1 1-3-6Z') + dot('w', 0, 1, 2.500));
const arrow = (x: number, y: number, turn: number, k = 1, cls = 'f') => at(x, y, k, p(cls, 'M0-10 8 0H3V10H-3V0H-8Z'), turn);
const shield = (x: number, y: number, k = 1, cls = 'f') => at(x, y, k, p(cls, 'M0-14 12-9V1C12 8 6 13 0 16-6 13-12 8-12 1V-9Z'));
const city = p('m', 'M6 60V46H14V40H24V48H40V40H50V46H58V60Z') + p('k', 'M12 51h4v4h-4ZM28 52h8v8h-8ZM48 51h4v4h-4Z');
const card = (x: number, y: number, turn = 0) => at(x, y, 1, p('w', 'M-8-12H8V12H-8Z') + p('f', 'M0-6 5 0 0 6-5 0Z'), turn);
const plus = (x: number, y: number, k = 1, cls = 'f') => at(x, y, k, p(cls, 'M-3-9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z'));
const drone = (x: number, y: number, k = 1) => at(x, y, k, l('m', 'M-11-7-5 0M11-7 5 0', 2.5) + l('f', 'M-16-8H-6M6-8H16', 2.6) + p('m', 'M-7-4H7L10 2 5 8H-5L-10 2Z') + dot('k', 0, 2, 4.600) + dot('f', 0, 2, 3));

const scenes = {
  burn: foe(32, 40, 1.5) + flame(20, 22, 1) + flame(44, 22, 1) + flame(32, 16, 1.3),
  firewall: city + [12, 25, 39, 52].map(x => flame(x, 26, 1.1)).join(''),
  ember: flame(32, 40, 1.4) + flame(13, 18, .6) + flame(32, 11, .6) + flame(51, 18, .6) + l('w', 'M22 28 17 23M32 23V18M42 28 47 23', 2.5),
  spread: foe(14, 44) + foe(50, 44) + foe(32, 18) + flame(14, 28, .9) + flame(50, 28, .9) + l('f', 'M20 24 26 20M44 24 38 20', 3) + flame(32, 6, .6),
  sweep: p('f', 'M32 60 6 8H58Z') + foe(20, 18) + foe(44, 18) + l('w', 'M32 58V12', 3),
  split: l('f', 'M32 60V38L10 8M32 38 32 6M32 38 54 8', 4) + p('w', 'M32 30 40 38 32 46 24 38Z'),
  slow: foe(32, 22, 1.4) + l('f', 'M20 42V54M32 42V58M44 42V54', 3) + flake(52, 12, .7) + flake(11, 12, .7),
  freeze: `<g opacity=".95">${p('f', 'M12 12 26 6H42L54 14 56 42 44 56H20L8 44Z')}</g>` + foe(32, 32, 1.5) + l('w', 'M16 20 22 14M46 48 50 42', 3),
  freezeAll: foe(14, 18) + foe(50, 18) + foe(32, 50) + flake(32, 26, 1.3, 3.5) + flake(12, 44, .7) + flake(52, 44, .7),
  shatter: p('f', 'M8 12 26 6 22 30 6 34ZM36 6 56 14 54 32 34 26ZM10 42 24 38 28 58 14 54ZM36 36 56 42 48 58 36 56Z') + l('w', 'M30 4 26 30 34 36 30 60', 3),
  jump: foe(11, 46) + foe(32, 18) + foe(53, 46) + l('f', 'M12 32 20 28 18 22 24 18M40 18 46 22 44 28 52 32', 3.5),
  bounce: foe(14, 14) + foe(50, 26) + l('f', 'M30 60 14 28 42 36', 4) + shot(30, 56, .8),
  fast: shot(14, 44, 1.1) + shot(32, 32, 1.1) + shot(50, 20, 1.1) + l('f', 'M14 56V62M32 44V56M50 32V48M8 24 14 16M20 16 26 8', 3),
  pulse: ring('f', 32, 32, 26, 3) + ring('f', 32, 32, 17, 4) + dot('w', 32, 32, 7) + foe(8, 32, .7) + foe(56, 32, .7),
  recharge: l('f', 'M32 8A24 24 0 1 1 11 20', 5) + p('f', 'M34 0V17L20 8.500Z') + bolt(32, 32, .9),
  refill: p('m', 'M18 10H46V56H18Z') + p('k', 'M22 14H42V52H22Z') + p('f', 'M22 26H42V52H22Z') + p('m', 'M26 5H38V10H26Z') + arrow(32, 36, 0, .9, 'w'),
  pierce: foe(32, 14) + foe(32, 34) + foe(32, 54) + l('f', 'M32 64V2', 4) + shot(32, 6, .8),
  burst: foe(12, 42) + foe(52, 42) + boom(32, 30, 1.6) + shot(32, 57, .8),
  wider: ring('w', 32, 32, 12, 2.5) + dot('f', 32, 32, 8) + ring('f', 32, 32, 25, 3) + l('w', 'M6 32H15M49 32H58M10 28 6 32 10 36M54 28 58 32 54 36', 3),
  huge: boom(32, 28, 2.1) + foe(10, 54, .7) + foe(32, 58, .7) + foe(54, 54, .7),
  twice: boom(22, 40, 1.25) + boom(44, 22, 1.25) + l('w', 'M28 14 34 8M50 46 44 52', 3),
  hole: dot('f', 32, 32, 20) + dot('k', 32, 32, 13) + arrow(9, 9, 135, .8, 'w') + arrow(55, 9, 225, .8, 'w') + arrow(9, 55, 45, .8, 'w') + arrow(55, 55, 315, .8, 'w'),
  mines: mine(14, 46) + mine(32, 38) + mine(50, 46) + foe(32, 14, 1.1),
  more: shot(14, 34, 1.4) + shot(32, 28, 1.4) + plus(50, 30, 1.2) + l('f', 'M14 50V58M32 44V54', 3),
  triple: at(14, 26, 1, shot(0, 0, 1.4, 'f'), -24) + shot(32, 20, 1.6) + at(50, 26, 1, shot(0, 0, 1.4, 'f'), 24) + l('f', 'M32 38V60M22 46 30 60M42 46 34 60', 3),
  drone: drone(32, 40, 1.7) + shot(32, 12, 1) + l('f', 'M12 26 8 20M52 26 56 20', 3),
  chain: foe(12, 48, 1, 'f') + l('w', 'M18 38C22 14 40 14 46 30', 3) + shot(47, 30, .9, 'w', 160) + foe(50, 50),
  volley: [8, 20, 32, 44, 56].map((x, i) => shot(x, 34 - [0, 9, 13, 9, 0][i]!, 1, 'f')).join('') + l('w', 'M8 48V56M20 40V52M32 36V50M44 40V52M56 48V56', 2.5),
  scatter: boom(32, 40, 1.1) + shot(12, 18, .9, 'w', -45) + shot(32, 10, .9) + shot(52, 18, .9, 'w', 45) + l('f', 'M24 32 17 24M32 28V20M40 32 47 24', 3),
  heavy: at(32, 28, 1, shot(0, 0, 2.8, 'f')) + l('w', 'M14 56H50M20 62H44', 3),
  focus: foe(32, 32, 1.1) + l('f', 'M8 20V8H20M44 8H56V20M56 44V56H44M20 56H8V44', 4.5),
  wideeye: p('f', 'M2 32C14 12 50 12 62 32 50 52 14 52 2 32Z') + dot('k', 32, 32, 13) + dot('w', 32, 32, 6),
  critical: at(32, 32, 2.1, p('f', STAR)) + p('k', 'M25 13H39L36.500 38.500H27.500ZM26.500 41H37.500V51H26.500Z') + p('w', 'M28 16H36L34.300 36H29.700ZM29.300 43.500H34.700V48.500H29.300Z'),
  crack: shield(32, 30, 1.8, 'm') + l('f', 'M34 4 27 20 37 28 28 40 34 58', 5),
  finish: foe(32, 34, 1.7) + l('f', 'M10 10 54 56M54 10 10 56', 6),
  boss: at(32, 34, 1, p('m', 'M-22-20-12-12H12L22-20 26 4 14 22H-14L-26 4Z') + p('k', 'M-16-4-4 2V8H-13ZM16-4 4 2V8H13Z')) + l('f', 'M8 60 56 6', 6),
  repair: city + plus(32, 20, 1.7),
  push: city + arrow(14, 24, 0, 1.1) + arrow(32, 20, 0, 1.3) + arrow(50, 24, 0, 1.1),
  last: city + shield(32, 22, 1.1) + p('w', 'M34 10 26 24H31L29 34 38 20H33Z'),
  life: p('f', 'M32 58 6 32V18L16 8H25L32 16 39 8H48L58 18V32Z') + p('w', 'M28 20H36V28H44V36H36V44H28V36H20V28H28Z'),
  revenge: city + shot(14, 22, 1, 'f', -12) + shot(32, 16, 1.2, 'f') + shot(50, 22, 1, 'f', 12),
  cards: card(18, 34, -14) + card(46, 34, 14) + card(32, 30),
  energy: bolt(32, 32, 1.9),
  skill: ring('f', 32, 32, 25, 4) + boom(32, 32, 1.3),
  pull: foe(10, 14, .9) + foe(54, 14, .9) + arrow(20, 26, 135, .8) + arrow(44, 26, 225, .8) + dot('f', 32, 46, 11) + dot('k', 32, 46, 5),
  coins: dot('f', 23, 39, 17) + ring('w', 23, 39, 11.500, 2) + p('w', 'M21 33H25V45H21Z') + dot('f', 45, 23, 14) + ring('w', 45, 23, 9, 2) + p('w', 'M43.500 18.500H46.500V27.500H43.500Z'),
  weaken: foe(24, 36, 1.6) + flame(14, 14, .9) + flame(32, 12, 1) + l('k', 'M24 22 20 34 28 40 24 50', 3) + arrow(52, 34, 180, 1.5),
  napalm: p('f', 'M2 50C10 42 20 46 32 42 44 46 54 42 62 50 58 60 6 60 2 50Z') + flame(14, 38, 1.1) + flame(32, 32, 1.5) + flame(50, 38, 1.1) + shot(32, 9, .9, 'w', 180),
  rush: shot(32, 32, 1.9) + l('f', 'M14 12V40M22 24V52M42 24V52M50 12V40', 4) + p('f', 'M27 50H37L32 63Z'),
  explode: at(32, 32, 1, p('f', STAR), 12) + at(32, 32, 1.9, p('f', STAR)) + foe(32, 32, 1.3) + l('w', 'M8 10 14 16M56 10 50 16M8 54 14 48M56 54 50 48', 3),
  cloud: p('f', 'M14 46A11 11 0 0 1 14 25 16 16 0 0 1 43 19 13 13 0 0 1 52 46Z') + foe(22, 35, .8) + foe(42, 35, .8) + l('w', 'M16 54V60M32 52V60M48 54V60', 3),
  bigboom: at(32, 32, 2.2, p('f', STAR)) + dot('k', 32, 34, 12) + l('k', 'M32 22 38 13', 4) + dot('w', 28, 30, 3.5),
  opener: [8, 20, 32, 44, 56].map((x) => shot(x, 40, 1, 'f')).join('') + p('w', 'M22 6 44 16 22 26Z') + l('w', 'M22 4V28', 3),
} as const;
type Scene = keyof typeof scenes;

/** From the word on the card, so a word and its picture can never disagree. */
const byWord: Record<string, Scene> = {
  Burn: 'burn', 'Fire wall': 'firewall', Weaken: 'weaken', Napalm: 'napalm', 'More flames': 'spread', Spread: 'spread', Pull: 'pull', Embers: 'ember', 'Fire ring': 'ember', 'Stay hot': 'recharge', Split: 'split', Sweep: 'sweep',
  Slow: 'slow', Freeze: 'freeze', Shatter: 'shatter', 'Freeze all': 'freezeAll', 'Thaw hit': 'shatter', Splinter: 'scatter', 'Cold cloud': 'cloud', Jump: 'jump', 'Long jump': 'jump', 'More beams': 'split', 'Freeze trap': 'freeze',
  Fast: 'fast', Pulse: 'pulse', Recharge: 'recharge', Rush: 'rush', Refill: 'refill', Bounce: 'bounce', 'Twin bolt': 'energy', Pierce: 'pierce', Surge: 'critical',
  Burst: 'burst', Wider: 'wider', Huge: 'huge', Twice: 'twice', 'Black hole': 'hole', 'Big boom': 'bigboom', Explode: 'explode', Mines: 'mines', 'More rockets': 'more', Double: 'more',
  Drone: 'drone', Triple: 'triple', More: 'more', Chain: 'chain', Volley: 'volley', Revenge: 'revenge', Hunt: 'drone', Opener: 'opener', 'Extra shot': 'more', 'Extra blade': 'more', Scatter: 'scatter', 'Extra line': 'triple',
  Heavy: 'heavy', Focus: 'focus', 'Wide eye': 'wideeye', Remember: 'wideeye', Critical: 'critical', Crack: 'crack', Finish: 'finish', 'Boss killer': 'boss',
  Repair: 'repair', 'Push back': 'push', 'Last stand': 'last', Patch: 'repair', 'Second life': 'life', Salvage: 'repair', 'More cards': 'cards', Energy: 'energy', 'Skill up': 'skill',
  Power: 'heavy', 'Card ×2': 'cards', 'Card ×3': 'cards', 'Rare card': 'cards', 'Rare card ×2': 'cards', '60 coins': 'coins',
};
/** A weapon's own icon inside a scene, in the colour of its family. */
const place = (id: WeaponId, x: number, y: number, size: number) => {
  const icon = weaponIcon(id), box = Number(/viewBox="0 0 (\d+)/.exec(icon)?.[1] ?? 32);
  return `<g data-fam="${WEAPON_FAMILY[id]}" transform="translate(${x} ${y}) scale(${size / box})">${icon.replace(/<\/?svg[^>]*>/g, '')}</g>`;
};
const wrap = (inner: string) => `<svg viewBox="0 0 64 64" focusable="false">${inner}</svg>`;

/** The same landmark above the road and in the small HUD chip. */
const landmarks: Record<RoadId, string> = {
  quiet: dot('f', 32, 30, 20) + p('k', 'M5 45 25 23 35 36 44 28 60 45Z') + p('w', 'M18 31 25 23 31 31 25 29Z'),
  'short-cut': p('f', 'M6 52 19 14H45L58 52Z') + p('k', 'M17 52V34L26 25H38L47 34V52Z') + p('w', 'M28 50V40H22L32 30 42 40H36V50Z'),
  supply: p('f', 'M8 21 32 9 56 21V45L32 57 8 45Z') + l('w', 'M8 21 32 33 56 21M32 33V56', 4) + p('k', 'M17 25 42 13 48 16 23 29V39L17 36Z'),
  storm: p('m', 'M6 34V23L17 18 23 9H40L45 19 57 24V34Z') + p('f', 'M30 18H44L34 32H46L22 59 28 40H17Z'),
  nest: foe(32, 22, 1.55, 'f') + foe(15, 46, .95) + foe(49, 46, .95),
  patrol: p('w', 'M10 7 23 16 32 5 41 16 54 7 49 23H15Z') + foe(32, 41, 1.8, 'f'),
  minefield: l('w', 'M37 22 43 12H51', 5) + dot('f', 53, 11, 6) + dot('f', 28, 37, 20) + p('k', 'M25 24H31V40H25ZM25 44H31V50H25Z'),
  racetrack: p('f', 'M5 11H20L36 32 20 53H5L21 32Z') + p('w', 'M29 11H44L60 32 44 53H29L45 32Z'),
};
export const roadIcon = (id: RoadId) => wrap(landmarks[id]);
function roadPicture(id: RoadId) {
  return wrap(p('m', 'M0 40 9 32 21 40H46L53 30 64 40V44H0Z') +
    p('k', 'M25 41H39L61 64H3Z') + l('f', 'M25 42 4 63M39 42 60 63', 2) +
    p('w', 'M31 45H33V49H31ZM30 54H34L35 62H29Z') + at(10, 0, .69, landmarks[id]));
}

export const hasPicture = (card: CardDef) => card.effect.kind === 'road' || 'weapon' in card.effect && card.effect.kind !== 'weapon' || card.word === 'Combo' || card.word === 'Fusion' || card.word in byWord;
/** A new weapon or a rank shows the weapon itself. Everything else shows what it does. */
export function cardPicture(card: CardDef | null): string {
  if (card?.effect.kind === 'road') return roadPicture(card.effect.road);
  if (card?.spare && card.family) return familySign(card.family);
  if (card?.effect.kind === 'build') return weaponIcon(card.effect.weapon);
  if (card?.effect.kind === 'rank') return wrap(place(card.effect.weapon, 0, 8, 46) + p('o', 'M52 6 63 17V25L52 14 41 25V17Z') + p('o', 'M52 22 63 33V41L52 30 41 41V33Z'));
  // Two weapons that now work together.
  if (card?.word === 'Combo' && card.needs?.weapons?.length === 2) return wrap(card.needs.weapons.map((w, i) => place(w, i * 26, i * 26, 38)).join('') + plus(52, 12, 1, 'w'));
  const scene = card && byWord[card.word];
  return scene ? wrap(scenes[scene]) : cardIcon(card);
}

/** The file of the rendered picture, one for each picture and family. */
export function renderName(card: CardDef): string {
  if (card.effect.kind === 'road') return `road-${card.effect.road}`;
  const { effect, family, word, needs } = card, what = effect.kind === 'build' || effect.kind === 'rank' ? `${effect.weapon}${effect.kind === 'rank' ? '-up' : ''}`
    : word === 'Combo' && needs?.weapons?.length === 2 ? needs.weapons.join('-and-') : byWord[word] ?? (effect.kind === 'fusion' ? `fusion-${effect.colour}` : card.id);
  return `${what}-${family ?? 'none'}`;
}

const signs: Record<FamilyId, string> = {
  fire: at(32, 34, 2.1, p('f', FLAME)), ice: flake(32, 32, 2.2, 3), shock: bolt(32, 32, 1.9), blast: at(32, 32, 2.1, p('f', STAR)),
  swarm: shot(14, 38, 1.7, 'f') + shot(32, 26, 1.9, 'f') + shot(50, 38, 1.7, 'f'), force: l('f', 'M8 20V8H20M44 8H56V20M56 44V56H44M20 56H8V44', 6) + at(32, 32, 1, p('f', 'M0-13 13 0 0 13-13 0Z')), city: shield(32, 30, 1.9),
};
export const familySign = (id: FamilyId): string => wrap(signs[id]);
