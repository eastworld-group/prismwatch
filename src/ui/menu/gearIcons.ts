import type { CrateId, PartSlot } from '../../contracts';

/**
 * Icons on a 32 grid, in the materials of ../game/icons.ts: b worn bone, o ochre, s steel, d dark gap, w hot white, e energy.
 * One more here: t is the paint of the gear's tier, from --t.
 */
const svg = (inner: string, box = '0 0 32 32') => `<svg viewBox="${box}" focusable="false">${inner}</svg>`;
const p = (cls: string, d: string) => `<path class="${cls}" d="${d}"/>`;
const line = (cls: string, d: string, w: number) => `<path class="${cls}l" stroke-width="${w}" d="${d}"/>`;
const disc = (cls: string, x: number, y: number, r: number) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
const turn = (deg: number, inner: string) => `<g transform="rotate(${deg} 16 16)">${inner}</g>`;

export const COIN = svg(disc('o', 16, 16, 14) + `<circle class="coin-rim" cx="16" cy="16" r="10.500"/>` + p('w', 'M16 8.500 22.500 20.500H9.500Z') + p('o', 'M16 13 19 18.500H13Z'));
export const MERGE = svg(p('t', 'M4 3H12V11H4ZM20 3H28V11H20ZM12 14H20V6H12Z') + p('b', 'M14.500 16H17.500V20H22L16 26 10 20H14.500Z') + p('e', 'M8 27H24V31H8Z'));
export const PATROL = svg(line('s', 'M3 25C9 14 13 28 18 17S26 9 28 6', 3) + p('b', 'M24 2H31V9Z') + disc('e', 4, 25, 3.5) + disc('b', 14, 21, 2));
export const SIDE_SLOT = svg(line('s', 'M4 10V4H10M22 4H28V10M28 22V28H22M10 28H4V22', 3) + p('e', 'M14 9H18V14H23V18H18V23H14V18H9V14H14Z'));

/** What an empty slot shows, and what stands for the part everywhere else. */
export const PART_ICONS: Readonly<Record<PartSlot, string>> = {
  barrel: svg(turn(45, p('b', 'M12 1H20V22H12Z') + p('t', 'M10.500 1H21.500V6H10.500ZM10.500 16H21.500V20H10.500Z') + p('d', 'M14.500 8H17.500V14H14.500Z') + p('s', 'M9 22H23V31H9Z'))),
  loader: svg(disc('b', 16, 16, 13) + disc('d', 16, 7.5, 3) + disc('d', 23.4, 11.8, 3) + disc('d', 23.4, 20.3, 3) + disc('d', 16, 24.5, 3) + disc('d', 8.6, 20.3, 3) + disc('t', 8.6, 11.8, 3) + disc('s', 16, 16, 3.4)),
  plating: svg(p('b', 'M16 2 28 6V16C28 23 23 27.500 16 30.500 9 27.500 4 23 4 16V6Z') + p('t', 'M16 2 28 6V13H4V6Z') + p('d', 'M4 13H28V15H4Z') + p('d', 'M8 7.500H11V10.500H8ZM21 7.500H24V10.500H21ZM14.500 21H17.500V24H14.500Z')),
  generator: svg(p('s', 'M9 1H13V5H9ZM19 1H23V5H19Z') + p('b', 'M5 5H27V29H5Z') + p('d', 'M8.500 9H23.500V25H8.500Z') + p('t', 'M18 9.500 10.500 18H15L13 24.500 21.500 15.500H17Z') + p('s', 'M7 29H12V31H7ZM20 29H25V31H20Z')),
  optics: svg(p('s', 'M13 1H19V6H13ZM1 13H6V19H1ZM26 13H31V19H26ZM13 26H19V31H13Z') + disc('b', 16, 16, 11.5) + disc('d', 16, 16, 8) + disc('t', 16, 16, 5.4) + p('w', 'M12.500 14A4 4 0 0 1 16 11.500V13.500A2.500 2.500 0 0 0 14.300 14.800Z')),
  toolkit: svg(line('s', 'M11 10V5H21V10', 3) + p('b', 'M2 10H30V28H2Z') + p('t', 'M2 10H30V16H2Z') + p('d', 'M2 16H30V18H2Z') + p('d', 'M13 14H19V21H13Z') + p('e', 'M15 16H17V19H15Z')),
};

const GEAR_ICONS: Readonly<Record<string, string>> = {
  'long-barrel': svg(p('b', 'M11 1H19V20H29V28H15C12.500 28 11 26.500 11 24Z') + p('t', 'M9 1H21V6H9ZM25 18H30V30H25Z') + p('d', 'M13.500 8H15.500V23H13.500Z') + p('s', 'M9 12H21V15H9Z')),
  thumper: svg(p('t', 'M5 2H27V13H5Z') + p('b', 'M8 13H24V17H8Z') + p('d', 'M8 5H11V10H8ZM21 5H24V10H21Z') + p('b', 'M13 17H19V31H13Z') + p('s', 'M13 21H19V23H13ZM13 26H19V28H13Z')),
  'boss-cracker': svg(p('t', 'M3 1 11 5 9 12 14 17H7L2 11Z') + p('t', 'M29 1 21 5 23 12 18 17H25L30 11Z') + p('e', 'M16 3 19 9 16 15 13 9Z') + p('b', 'M9 17H23V23H9Z') + p('s', 'M12 23H20V31H12Z') + p('d', 'M14.500 19H17.500V21H14.500Z')),
  'belt-feed': svg(turn(-28, p('s', 'M1 11H31V22H1Z') + [2.5, 8.5, 14.5, 20.5, 26.5].map((x) => p('b', `M${x} 11H${x + 4}V25H${x}Z`) + p('t', `M${x} 11 ${x + 2} 4 ${x + 4} 11Z`)).join('') + p('d', 'M1 17H31V19H1Z'))),
  'spring-loader': svg(p('b', 'M5 1H27V6H5ZM5 26H27V31H5Z') + line('t', 'M8 8.500 24 11.500 8 14.500 24 17.500 8 20.500 24 23.500', 3.4) + p('d', 'M14 2.500H18V4.500H14ZM14 27.500H18V29.500H14Z')),
  'pet-drone': svg(line('s', 'M10 14 5 8M22 14 27 8', 3) + p('t', 'M0 5H11V8.500H0ZM21 5H32V8.500H21Z') + p('b', 'M9 11H23L27 17 22 25H10L5 17Z') + p('d', 'M10.500 15H21.500V20H10.500Z') + disc('e', 13.5, 17.5, 1.8) + disc('e', 18.5, 17.5, 1.8) + line('s', 'M12 25V30M20 25V30', 2.4)),
  'bank-door': svg(p('s', 'M1 8H5V13H1ZM1 19H5V24H1Z') + disc('b', 17, 16, 14) + disc('d', 17, 16, 11) + disc('t', 17, 16, 9.4) + line('d', 'M17 7V25M8 16H26', 2) + disc('b', 17, 16, 4.6) + disc('d', 17, 16, 2)),
  'spiked-plate': svg(p('t', 'M8 9 4 1 14 7ZM24 9 28 1 18 7ZM5 18 0 13V22ZM27 18 32 13V22ZM12 27 16 32 20 27Z') + p('b', 'M9 6H23L28 13V21L22 28H10L4 21V13Z') + p('d', 'M10 11H13V14H10ZM19 11H22V14H19ZM10 20H13V23H10ZM19 20H22V23H19Z') + p('t', 'M16 12 20 17 16 22 12 17Z')),
  bumper: svg(p('s', 'M7 5H11V13H7ZM21 5H25V13H21Z') + p('b', 'M1 12H31V24L28 27H4L1 24Z') + p('t', 'M1 12H31V16H1Z') + disc('e', 7, 20.5, 2.8) + disc('e', 25, 20.5, 2.8) + p('d', 'M12 18.500H20V20H12ZM12 22H20V23.500H12Z')),
  boiler: svg(p('s', 'M20 0H25V9H20Z') + p('b', 'M6 9C6 5 26 5 26 9V28H6Z') + p('t', 'M6 11H26V14H6ZM6 24H26V28H6Z') + disc('d', 16, 19, 4.4) + line('e', 'M16 19 18.500 16.500', 1.8) + p('s', 'M8 28H12V32H8ZM20 28H24V32H20Z')),
  recycler: svg(line('t', 'M6 14A10.500 10.500 0 0 1 24.500 9.500', 4) + line('t', 'M26 18A10.500 10.500 0 0 1 7.500 22.500', 4) + p('b', 'M29 3V14H18ZM3 29V18H14Z') + p('e', 'M17.500 10.500 12 17H15.500L14 21.500 20 15H16.500Z')),
  'kill-switch': svg(p('b', 'M3 17H29V30H3Z') + p('d', 'M7 21H25V26H7Z') + p('s', 'M7 13H25V17H7Z') + p('t', 'M9 13V8C9 2 23 2 23 8V13Z') + p('w', 'M12 8C12 6 14 5 15 5V7C14 7 13.500 8 13.500 10H12Z') + p('e', 'M9 22.500H12V24.500H9Z')),
  'opera-glasses': svg(p('s', 'M13 10H19V16H13Z') + p('b', 'M4 6H12L14 20H2ZM20 6H28L30 20H18Z') + p('t', 'M3.500 4H12.500V9H3.500ZM19.500 4H28.500V9H19.500Z') + disc('d', 8, 21, 6.5) + disc('d', 24, 21, 6.5) + disc('e', 8, 21, 4) + disc('e', 24, 21, 4)),
  'welding-mask': svg(p('b', 'M6 2H26L29 10V20L21 31H11L3 20V10Z') + p('t', 'M6 2H26L28 7.500H4Z') + p('d', 'M6 10H26V18H6Z') + p('e', 'M8.500 12H23.500V16H8.500Z') + p('s', 'M13 22H19V23.500H13ZM13 25.500H19V27H13Z')),
  'sticky-lens': svg(line('s', 'M22 21 29 29', 5) + disc('t', 14, 13, 12) + disc('d', 14, 13, 9) + disc('e', 14, 13, 6.6) + p('w', 'M9.500 11A5 5 0 0 1 14 8V10.500A2.500 2.500 0 0 0 12 12Z') + p('t', 'M4 19H8V26A2 2 0 0 1 4 26ZM11 23H15V29.500A2 2 0 0 1 11 29.500Z')),
  'weld-kit': svg(p('e', 'M3 1 11 5 14 13 6 9Z') + p('w', 'M6 4 10 7 11.500 11 8 8.500Z') + turn(-45, p('s', 'M13.500 6H18.500V14H13.500Z') + p('b', 'M11.500 13H20.500V30H11.500Z') + p('t', 'M11.500 17H20.500V22H11.500Z')) + line('s', 'M25 25C31 28 29 31 22 30', 2.4)),
  'lucky-wrench': svg(p('b', 'M21 2A8 8 0 0 0 14 12.500L3.500 23 8.500 28 19 17.500A8 8 0 0 0 29.500 10.500L25 13.500 20 12 18.500 7Z') + `<g transform="translate(23 24)">${disc('t', -3, -3, 3.4) + disc('t', 3, -3, 3.4) + disc('t', -3, 3, 3.4) + disc('t', 3, 3, 3.4) + disc('w', 0, 0, 1.6)}</g>`),
  'last-bolt': svg(p('t', 'M9 1H23L27 7 23 13H9L5 7Z') + p('b', 'M11.500 13H20.500V27L16 32 11.500 27Z') + p('d', 'M11.500 16 20.500 14V16L11.500 18ZM11.500 20.500 20.500 18.500V20.500L11.500 22.500ZM11.500 25 20.500 23V25L11.500 27Z') + p('w', 'M10 3H15L12.500 7H8Z')),
};
export const gearIcon = (family: string): string => GEAR_ICONS[family] ?? PART_ICONS.toolkit;

/** The lid is a group of its own, so it can fly off. */
const crate = (paint: string, band: string, mark: string) => svg(
  `<g class="crate-box"><path fill="#0c1c21" d="M8 44H112V98L104 106H16L8 98Z"/><path fill="${paint}" d="M12 48H108V96L102 102H18L12 96Z"/><path fill="#0c1c21" opacity=".28" d="M12 84H108V96L102 102H18L12 96Z"/>`
  + `<path fill="${band}" d="M22 48H36V102H22ZM84 48H98V102H84Z"/><path fill="#0c1c21" d="M27 58H31V62H27ZM27 88H31V92H27ZM89 58H93V62H89ZM89 88H93V92H89Z"/><path fill="#0c1c21" d="M44 60H76V92H44Z"/>${mark}</g>`
  + `<g class="crate-lid"><path fill="#0c1c21" d="M10 22 18 14H102L110 22V48H4V30Z"/><path fill="${band}" d="M13 24 20 18H100L107 24V44H8V31Z"/><path fill="#fff6de" opacity=".35" d="M20 18H100L103 21H17Z"/><path fill="${paint}" d="M36 18H84V44H36Z"/><path fill="#0c1c21" d="M50 34H70V56H50Z"/><path class="e" d="M55 39H65V51H55Z"/></g>`, '0 0 120 112');
export const CRATE_ART: Readonly<Record<CrateId, string>> = {
  salvage: crate('#6d8388', '#d5c8a3', '<path fill="#8fa5a9" d="M49 84 58 75A8 8 0 0 1 68 65L64 70 66 74 71 73 73 69A8 8 0 0 1 63 80L54 89Z"/>'),
  prime: crate('#5b4a8f', '#e4b672', '<path fill="#b98bff" d="M60 63 73 76 60 89 47 76Z"/><path fill="#efe2ff" d="M60 63 66.500 76 60 89 53.500 76Z"/>'),
};
