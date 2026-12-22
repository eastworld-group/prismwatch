import { COLOUR_SHAPE, type CardDef, type Colour, type FusionColour, type HookId, type StatId, type WeaponId } from '../../contracts';

/**
 * Icons on a 32 grid, in the robot's materials: b is worn bone, s is steel, d is a dark gap,
 * and e is energy, the only saturated part. Its colour comes from --c.
 */
const svg = (inner: string, box = 32) => `<svg viewBox="0 0 ${box} ${box}" focusable="false">${inner}</svg>`;
const p = (cls: string, d: string) => `<path class="${cls}" d="${d}"/>`;
const line = (cls: string, d: string, w: number) => `<path class="${cls}l" stroke-width="${w}" d="${d}"/>`;
const at = (x: number, y: number, k: number, inner: string, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${inner}</g>`;

/** Points up, its middle at 0,0, 20 tall. */
const MISSILE = p('e', 'M0-11 3.4-4.6H-3.4Z') + p('b', 'M-3.4-3.8H3.4V4.4H-3.4Z') + p('d', 'M-3.4-.6H3.4V1H-3.4Z') + p('s', 'M-3.4 1.6-6.4 6V8.4L-3 6.4H3L6.4 8.4V6L3.4 1.6V5.2H-3.4Z');
const BLAST = p('e', 'M0-11 2.6-4.6 8.4-8 5-2.4 11 0 5 2.4 8.4 8 2.6 4.6 0 11-2.6 4.6-8.4 8-5 2.4-11 0-5-2.4-8.4-8-2.6-4.6Z');
const BRACKETS = line('s', 'M4 11V4h7M21 4h7v7M28 21v7h-7M11 28H4v-7', 2.8);
const RING = p('s', 'M11 3H21L29 11V21L21 29H11L3 21V11ZM12.3 6.4 6.4 12.3V19.7L12.3 25.6H19.7L25.6 19.7V12.3L19.7 6.4Z');
const SHIELD = 'M16 3 27 7V16C27 22.5 22.5 27 16 29.5 9.500 27 5 22.500 5 16V7Z';

const SHAPES: Record<Colour, string> = {
  red: '<path d="M8 1.500 15.200 14.200H.800Z"/>',
  green: '<path d="M2 2H14V14H2Z"/>',
  blue: '<circle cx="8" cy="8" r="6.800"/>',
};
/** Colour is always paired with its shape. */
export const shapeSvg = (colour: Colour): string => `<svg class="pw-shape" data-colour="${colour}" data-shape="${COLOUR_SHAPE[colour]}" viewBox="0 0 16 16" focusable="false">${SHAPES[colour]}</svg>`;

const core = (colour: Colour) => svg(RING + `<g class="e" transform="translate(9.500 9.200) scale(.82)">${SHAPES[colour]}</g>`);

const WEAPON_ICONS: Record<WeaponId, string> = {
  'seeker-missiles': svg(at(7, 18, .86, MISSILE, -10) + at(25, 18, .86, MISSILE, 10) + at(16, 14, 1.080, MISSILE)),
  'lance-laser': svg(line('e', 'M16 18V2', 4) + p('w', 'M15 2h2V18h-2Z') + p('b', 'M9 15h4v6h6v-6h4V26H9Z') + p('s', 'M6 24H26V30H6Z') + p('d', 'M11 26h10v2H11Z')),
  'siege-rocket': svg(at(16, 16, 1.45, MISSILE, 45)),
  'scorch-jet': svg(p('e', 'M16 1C18 7 25 9 24 16 23.500 20 20 21 16 21 12 21 8.500 20 8 16 7.500 12 12 11 11 6 14 7 15 5 16 1Z') + p('w', 'M16 11C17 14 19.500 14.500 19 17.500 18.500 19.500 13.500 19.500 13 17.500 12.500 15 15.500 14 16 11Z') + p('b', 'M9 20H23L21 25H11Z') + p('s', 'M12 25H20V31H12Z')),
  'rail-driver': svg(p('b', 'M7 5H12V29H7ZM20 5h5V29H20Z') + p('d', 'M7 11h5v2H7ZM20 11h5v2H20ZM7 19h5v2H7ZM20 19h5v2H20Z') + p('e', 'M16 1 18.600 7V24H13.400V7Z')),
  'arc-coil': svg(p('e', 'M19 1 9 13H15L12 21 24 9H17.500Z') + p('b', 'M8 20H24V23.500H8Z') + p('s', 'M10 23.500H22V27H10ZM6 27H26V31H6Z')),
  'cryo-beam': svg(line('e', 'M16 2V22M7.300 7 24.700 17M24.700 7 7.300 17M12.500 3.500 16 6.500 19.500 3.500M12.500 20.500 16 17.500 19.500 20.500', 2.6) + p('b', 'M9 23H23L21 27H11Z') + p('s', 'M7 27H25V31H7Z')),
  'gravity-charge': svg('<circle class="e" cx="16" cy="16" r="5"/>' + line('s', 'M16 5A11 11 0 0 1 27 16M16 27A11 11 0 0 1 5 16', 3) + p('b', 'M21 3 27 9 20 11ZM11 29 5 23 12 21Z')),
  'shield-pylon': svg(line('e', 'M4 20A12 12 0 0 1 28 20', 3.4) + p('b', 'M13 14H19L21 26H11Z') + p('d', 'M14.500 17h3v5h-3Z') + p('s', 'M7 26H25V30H7Z')),
};

const STAT_ICONS: Partial<Record<StatId, string>> = {
  damage: svg(RING + p('e', 'M16 8 21.500 16 16 24 10.500 16Z') + p('w', 'M16 12.500 18.300 16 16 19.500 13.700 16Z')),
  'damage-red': core('red'),
  'damage-green': core('green'),
  'damage-blue': core('blue'),
  'fire-rate': svg(at(10.500, 17, 1.100, MISSILE) + line('e', 'M19 13 24 8 29 13M19 20 24 15 29 20M19 27 24 22 29 27', 3)),
  'focus-bonus': svg(BRACKETS + p('e', 'M16 8 24 16 16 24 8 16Z') + p('w', 'M16 13 19 16 16 19 13 16Z')),
  'focus-capacity': svg(p('s', 'M12 2H20V5H25V30H7V5H12Z') + p('d', 'M10 8H22V27H10Z') + p('e', 'M11.500 9.500H20.500V13.500H11.500ZM11.500 15.200H20.500V19.200H11.500ZM11.500 21H20.500V25.500H11.500Z')),
  energy: svg(p('s', 'M13.500 2H18.500L19.300 6 22.600 7.400 26 5.200 28.800 8.500 26.500 12 27.500 15 31 16.500 30 21 26 21.500 23.500 24.500 24 28.500 19.500 30 17 27H14L11.500 30 7.500 28.300 8 24.200 5.800 21.500 2 21 1.200 16.500 5 14.500 6 11.400 4 8 7.200 4.800 10.700 7Z') + p('d', 'M16 8 24 16 16 24 8 16Z') + p('e', 'M18 9.500 11.500 17H15.500L14 22.500 20.500 15H16.500Z')),
  'splash-radius': svg(at(16, 16, .72, BLAST) + line('s', 'M10 3.500 3.500 3.500 3.500 10M22 3.500H28.500V10M28.500 22V28.500H22M10 28.500H3.500V22', 2.8)),
};

const HOOK_ICONS: Partial<Record<HookId, string>> = {
  'extra-missiles': svg(at(8, 18, 1, MISSILE) + at(19, 18, 1, MISSILE) + p('e', 'M25 2h3.500V6H32V9.500H28.500V13H25V9.500H21.500V6H25Z')),
  'cluster-warheads': svg(at(16, 11, .85, BLAST) + at(6.500, 25, .5, BLAST) + at(25.500, 25, .5, BLAST) + p('b', 'M14.500 21h3v3h-3ZM14.500 26h3v3h-3Z')),
  'free-missile': svg(at(16, 16, 1.050, MISSILE) + line('s', 'M8 6A13 13 0 0 0 8 26M24 26A13 13 0 0 0 24 6', 2.8) + p('b', 'M4.500 5 11.500 3.500 10 10ZM27.500 27 20.500 28.500 22 22Z')),
  'laser-split': svg(line('e', 'M16 20 7 3M16 20 25 3', 3.4) + p('b', 'M16 13 23 20 16 27 9 20Z') + p('s', 'M13 26H19V31H13Z')),
  shatter: svg(p('e', 'M14 2 6 11 10 14 7 19 14 29 13 20 16 16 12.500 11Z') + p('b', 'M18 2 26 12 23 15 25 20 18 30 17 21 20 16 16.500 10Z')),
  'tenth-shot': svg(at(21.500, 16, 1.350, MISSILE) + p('b', 'M1 10 4.500 8V23H1.500V12L1 12.300ZM6.500 8H13V23H6.500ZM9 10.800V20.200H10.500V10.800Z')),
  repulse: svg(line('e', 'M5 17A12.500 12.500 0 0 1 27 17', 3.2) + line('b', 'M9 23A8.500 8.500 0 0 1 23 23', 3.2) + p('s', 'M10 26H22V30H10Z') + p('e', 'M16 0 20.500 6H11.500Z')),
  'lock-blast': svg(BRACKETS + at(16, 16, .8, BLAST)),
  execute: svg(p('b', 'M8 4H24L28 10V19L23 23V28H9V23L4 19V10Z') + p('d', 'M9 11 14 14V18H9ZM23 11 18 14V18H23ZM12 24h2v4h-2ZM18 24h2v4h-2Z') + line('e', 'M3 29 29 3', 3.4)),
  'last-stand': svg(p('s', SHIELD) + p('d', 'M16 6.300 24 9.200V16C24 20.700 21 24 16 26.300 11 24 8 20.700 8 16V9.200Z') + p('e', 'M18.500 7 10.500 17.500H15L13.500 25 21.500 14H17Z')),
  'armour-break': svg(p('b', 'M14 3.700 5 7V16C5 22 9 26.500 14 28.700L12.500 21 16 17 12 12Z') + p('s', 'M18 3.700 27 7V16C27 22 23 26.500 17 29L16.200 21.500 20 17 16 11.500Z') + line('e', 'M16 1 14.200 11.500 18 17 14.500 21.300 15.500 31', 1.800)),
  repair: svg(p('b', 'M21 3A8 8 0 0 0 14 13.500L3.500 24 8 28.500 18.500 18A8 8 0 0 0 29 11L24.500 14 19.500 12.500 18.500 7.500Z') + p('e', 'M23 19h4v3.500h3.500v4H27V30H23V26.500H19.500v-4H23Z')),
};

const fusionIcon = (a: Colour, b: Colour) => svg(`<g class="mix" data-colour="${a}" transform="translate(1 8.500) scale(1.12)">${SHAPES[a]}</g><g class="mix" data-colour="${b}" transform="translate(13 8.500) scale(1.12)">${SHAPES[b]}</g>` + p('w', 'M16 10 18.800 17 16 24 13.200 17Z') + line('s', 'M8 4H24M8 29.500H24', 2.4));
export const FUSION_ICONS: Record<FusionColour, string> = { yellow: fusionIcon('red', 'green'), cyan: fusionIcon('green', 'blue'), magenta: fusionIcon('red', 'blue') };

const UNKNOWN = svg(RING);
export const weaponIcon = (id: WeaponId): string => WEAPON_ICONS[id] ?? UNKNOWN;

export function cardIcon(card: CardDef | null): string {
  const e = card?.effect;
  if (!e) return UNKNOWN;
  if (e.kind === 'build' || e.kind === 'rank') return weaponIcon(e.weapon);
  if (e.kind === 'fusion') return FUSION_ICONS[e.colour];
  if (e.kind === 'weapon') return weaponIcon(e.weapon);
  return (e.kind === 'stat' ? STAT_ICONS[e.stat] : e.kind === 'behaviour' ? HOOK_ICONS[e.hook] : null) ?? UNKNOWN;
}

export const ICONS = {
  pause: svg(p('b', 'M8 6H13.500V26H8ZM18.500 6H24V26H18.500Z')),
  energy: svg(p('e', 'M19 1 6 18H14L11 31 26 13H17.500Z')),
  held: svg(p('s', SHIELD) + p('d', 'M16 6.300 24 9.200V16C24 20.700 21 24 16 26.300 11 24 8 20.700 8 16V9.200Z') + p('e', 'M10.500 15.500 13 13 15.300 15.300 20 10 22.500 12.500 15.300 20.500Z')),
  fallen: HOOK_ICONS['armour-break'],
  lock: svg(BRACKETS + p('e', 'M16 10.500 21.500 16 16 21.500 10.500 16Z')),
  warn: svg(p('e', 'M16 3 30 28H2Z') + p('d', 'M14.300 11H17.700L17.100 20H14.900ZM14.400 22H17.600V25H14.400Z')),
  reroll: svg(line('b', 'M6 18A10 10 0 1 0 9.500 8', 3.4) + p('b', 'M13.500 2.500 12 12.500 4 6.500Z')),
  ban: svg(line('b', 'M7 7 25 25M25 7 7 25', 4)),
  skip: svg(p('b', 'M13 5h6v8h8v6H19v8H13V19H5V13h8Z')),
} as const;
