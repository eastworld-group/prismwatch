import type { SetId } from '../../contracts/ids';
import { at, box, e, glint, ink, l, many, p, snow, light } from './materials';

const steel = 'chrome', joint = 'brass', bevel = '#d5eeff';
const hot = 'amber';
function finish(tier: number, set: SetId) {
  return {
    panel: set + 'Y', tier, edge: tier === 7 ? 'prism' : bevel,
    lamp: tier > 5 ? hot : '#18334b', extended: tier === 7
  };
}
type Finish = ReturnType<typeof finish>;

// The jack drives the outer panel from below. The inspection cover doubles as
// a fairing over the cylinder head. Draw last to hide each spar's cut end.
function hinge({ panel, edge, lamp, extended }: Finish) {
  return p(ink, 'M-36 -26H18L97 -12 91 17 18 20 1 46H-24Z') +
    p(steel, 'M-36 -26H18L97 -12 81 -5 8 -11 -27 -7Z') +
    l('#f1daa6', 9, 'M0 37L88 6') + l(steel, 17, 'M0 37L52 19') +
    p(extended ? 'pearl' : steel, 'M-37 -26H9L-4 -19H-36Z M26 12L82 3 73 11 29 19Z') +
    p(panel, 'M20 -16L78 -9 71 7 20 17Z') + p(edge, 'M28 -12L72 -8 69 -4 29 -6Z') +
    p(ink, 'M37 -2H61L58 5H37Z') + p(lamp, 'M39 -1H56V3H39Z') + e(bevel, 30, 3, 3) + e(bevel, 69, 0, 3) +
    e(ink, 0, 0, 33) + e(joint, 0, 0, 28) + e(ink, 0, 0, 21) + e(panel, 0, 0, 16) +
    e(extended ? edge : lamp, 0, 0, 10) + e(lamp, 0, 0, 6) + e(joint, 86, 5, 9) + e(ink, 86, 5, 4);
}

function bomber({ panel, edge, lamp, extended, tier }: Finish, second: boolean) {
  if (second) {
    const deck = p(ink, 'M0 0H180L204 31 192 42H0Z') + p(steel, 'M0 0H180L204 31H0Z') +
      p(panel, 'M4 5H176L191 25H4Z') + box(edge, 4, 5, 155, 8);
    const bomb = p(steel, 'M-11 0H11L17 41 0 72 -17 41Z') + p(panel, 'M-17 41H17L0 72Z') + box(lamp, -8, 16, 16, 11);
    return p(steel, 'M-6 -14L44 -87H71V66H29L-6 12Z') +
      l('#86a5ba', 12, 'M86 -60V36M206 -60V36') + l(joint, 4, 'M86 -60L206 36M206 -60L86 36') +
      many(extended ? 4 : 3, i => at(93 + i * 41, 50, bomb)) + at(44, -87, deck) + at(44, 29, deck) +
      (extended ? p(edge, 'M212 -85H269V-51H232Z M211 30H269V66H231Z') : '');
  }
  const rocket = (tier >= 6 ? p('exhaust', 'M-17 83H17L0 152Z') + p(snow, 'M-10 83H10L0 118Z') : '') +
    p(steel, 'M-21 -92H21V-8H-21Z') +
    p(steel, 'M-26 -67H26V71L14 91H-14L-26 71Z') +
    p(panel, 'M-26 -44H26V39H-26Z') +
    p(steel, 'M-42 93V59L0 11 42 59V93L0 69Z') +
    box(joint, -26, 35, 52, 9) + box(lamp, -9, 6, 18, 21) + p(light, 'M-19 -12L-12 -15 -14 35Z');
  return (tier >= 5 ? at(192, 0, rocket, -8, 1.14, 1) : '') +
    p(ink, 'M-5 0L215 -103 263 -110 258 -25 39 35Z') +
    p(steel, 'M0 -18L215 -110 264 -117 258 -42 31 23Z') +
    p(panel, 'M24 -16L210 -98 239 -98 226 -44 47 5Z') +
    p(edge, 'M0 -18L215 -110 264 -117 262 -107 211 -99 0 -7Z') +
    l(ink, 6, 'M112 -51L121 -5M184 -85L192 -22') +
    p(steel, 'M81 13L140 -4 125 18 86 25Z') +
    p('navy', 'M88 -4L157 -24 150 -7 93 7Z') + p(lamp, 'M131 -51L173 -70 172 -57 132 -39Z') +
    p(extended ? 'pearl' : steel, 'M88 -41L195 -92 192 -84 93 -35Z') +
    (extended ? p(steel, 'M215 -33L249 -156H282L272 -39Z') + p(panel, 'M249 -51L262 -140H277L264 -51Z') + p(edge, 'M249 -156H282L280 -137H245Z') + e(lamp, 262, -129, 7) : '');
}

function launch({ panel, edge, lamp, extended }: Finish, second: boolean) {
  const hex = 'M-30 -17L0 -34 30 -17V17L0 34 -30 17Z';
  const tube = l(ink, 21, hex) + l(panel, 14, hex) + l(edge, 5, hex) + p(lamp, 'M-22 -12L0 -26 21 -12 0 -17Z');
  if (second) {
    const drone = p(steel, 'M-36 -4L-10 -12 0 -28 10 -12 36 -4 16 7 8 25 -8 25 -16 7Z') +
      e(ink, 0, 0, 12) + e(lamp, 0, 0, 7);
    return box(steel, 0, -14, 85, 28) +
      many(extended ? 7 : 6, i => at(i > 2 ? (i % 2 ? 201 : 123) : 86 + i * 76, i > 4 ? 64 : i > 2 ? -64 : 0,
        tube + ([0, 2, 3].includes(i) ? drone : ''), 0, 1.21));
  }
  const frame = l(steel, 14, 'M0 0L62 -27H243L277 0 243 27H62Z') +
    many(extended ? 4 : 3, i => at(80 + i * 50, 0, tube, 0, .72)) +
    p(panel, 'M225 -28H250L278 0 250 28H225L246 0Z') + e(lamp, 250, 0, 8);
  return at(0, 0, frame, -21) + at(0, 0, frame, 23, .86, 1);
}

function racer({ panel, edge, lamp, extended, tier }: Finish, second: boolean) {
  const burner = tier >= 6 ? p('exhaust', 'M0 0H46L28 70 21 38 12 59Z') + p(snow, 'M8 0H38L23 31Z') : '';
  const intake = p(ink, 'M63 -12H123L103 9H68Z') + l(steel, 5, 'M78 -10V7M95 -10V7');
  if (second) {
    const blade = at(145, 14, burner, -18) + p(ink, 'M0 -8L229 -30 264 -59 251 4 213 18 30 33Z') +
      p(panel, 'M0 -11L229 -33 264 -59 251 -5 213 12 30 27Z') +
      p(edge, 'M0 -11L229 -33 225 -24 0 -1Z') + intake +
      p(steel, 'M142 2L211 -13 196 12 138 19Z') + box(lamp, 146, 10, 43, 8);
    return [-1, 0, 1].map(i => at(0, 0, blade, i * 27 + 5, extended ? (i === 0 ? 1.06 : .88) : .79, 1)).join('');
  }
  return at(143, 71, burner, 7) + at(180, 81, burner, 7) + p(ink, 'M0 -24L63 -44 247 48 272 112 38 42 9 28Z') +
    p(steel, 'M0 -24L63 -44 247 48 271 101 38 33 9 28Z') +
    p(panel, 'M49 -34L241 57 249 89 55 22Z') +
    p(edge, 'M0 -24L63 -44 247 48 246 57 61 -32Z') + at(22, -5, intake, 21) +
    (extended ? p(panel, 'M224 77L285 0 271 117Z') + p(edge, 'M224 77L285 0 263 50Z') : '') +
    at(133, 52, box(steel, 0, 0, 86, 24) + box(lamp, 6, 18, 74, 9) + box(joint, 34, 0, 9, 23), 19);
}

function radiator({ panel, edge, lamp, extended }: Finish, second: boolean) {
  const tube = box(steel, 0, -21, 220, 42) + box(ink, 5, -17, 206, 34) + box(panel, 8, -12, 202, 24) +
    box(edge, 17, -10, 185, 6) + box(joint, 110, -21, 10, 42) + box(lamp, 197, -19, 12, 38) +
    p(snow, 'M203 -21L229 -19 223 -10 240 -5 220 3 232 19 211 19Z');
  if (second) return p(ink, 'M0 20L50 -32H243L269 82H60Z') +
    many(extended ? 5 : 4, i => at(63 + 47 * i, 66, tube, -90, [.52, .75, .93, .68, .43][i]!)) +
    p(steel, 'M38 44H273L265 90H68Z') + box(panel, 77, 53, 178, 25) + many(5, i => box(lamp, 96 + i * 27, 56, 16, 18));
  return many(extended ? 5 : 4, i => at(0, 0,
    p(steel, 'M0 -5L97 -19V19L0 5Z') + at(52, 0, tube),
    -39 + 20 * i, 1 - .16 * Math.abs(i - 2), .94));
}

function rotors({ panel, edge, lamp, extended }: Finish, second: boolean) {
  const rim = 'M-92 0A92 92 0 1 1 92 0A92 92 0 1 1 -92 0';
  const ring = l(ink, 24, rim) + l(panel, 18, rim) + l(edge, 6, rim) +
    many(3, i => at(0, 0, p(panel, second ? 'M-9 6Q-84 -68 37 -78Q-22 -53 21 -9L0 7Z' : 'M-9 6Q-65 -55 26 -81Q-4 -44 16 -10L0 7Z') +
      p(steel, 'M-9 6Q-65 -55 26 -81Q-35 -40 0 10Z'), i * 120)) +
    (extended ? l('pearl', 9, 'M-88 -27A92 92 0 0 1 45 -80M87 30A92 92 0 0 1 -43 81') : '') + e(joint, 0, 0, 22) + e(ink, 0, 0, 16) + e(lamp, 0, 0, 9);
  if (second) return box(steel, 0, -12, 165, 24) + at(164, 0, ring +
    (extended ? many(3, i => at(0, 0, p('pearl', 'M-39 -84L-17 -110 24 -93 0 -85Z'), i * 120)) : ''), 0, extended ? 1.15 : 1);
  return l(ink, 31, 'M0 0H84L196 -58M84 0L173 89') + l(steel, 18, 'M0 0H84L196 -58M84 0L173 89') +
    at(196, -58, ring, 0, .78) + at(173, 89, ring, 50, extended ? .67 : .52);
}

function foundry({ panel, edge, lamp, extended }: Finish, second: boolean) {
  if (second) return box(steel, 0, -18, 237, 36) + many(extended ? 3 : 2, i => at(62 + 68 * i, -82 + i * 29,
    p(steel, 'M0 0H63V204L34 223 0 202Z') + box(panel, 6, 8, 51, 175) +
    box(ink, 12, 49, 39, 70) + box(lamp, 17, 55, 29, 56) + l(steel, 6, 'M11 83H51M31 51V116') +
    box(joint, 0, 157, 63, 12) + box(edge, 4, 4, 55, 6) +
    l(joint, 9, 'M4 151V29H60V151') + p(ink, 'M13 184H50V198H13Z')));
  return p(ink, 'M0 -15L132 -84V-123A123 123 0 0 1 132 123V84L0 15Z') +
    many(9, i => at(132, 0, p(extended ? 'pearl' : steel, extended ? 'M111 -24L154 -18 113 19Z' : 'M111 -22L138 -16 113 19Z'), i * 19 - 76)) +
    p(panel, 'M128 -113A113 113 0 0 1 128 113Z') +
    l(edge, 8, 'M133 -103A103 103 0 0 1 133 103') +
    p(steel, 'M12 -17L158 -48 192 0 158 48 12 17Z') +
    l(joint, 14, 'M45 -15L141 -58V58L45 15') + e(ink, 141, 0, 41) + e(panel, 141, 0, 32) + e(lamp, 141, 0, 18) +
    many(5, i => at(132, 0, e(joint, 80, 0, 7), i * 33 - 66));
}

// Folded at Steel: park the first section against the pack, without ordnance.
function foldedPanel(set: SetId, g: Finish) {
  const stub = box(steel, 0, -24, 136, 48, 8) + box(g.panel, 20, -19, 109, 38, 4);
  switch (set) {
    case 'rook': return stub + box(steel, 97, -43, 69, 87, 7) + box(ink, 105, -34, 52, 68) + box(g.panel, 114, -25, 34, 50) + box(bevel, 150, -34, 7, 68);
    case 'hive': return stub + at(151, 0, l(g.panel, 17, 'M-27 -20L0 -35 27 -20V20L0 35 -27 20Z'));
    case 'juno': return stub + p(g.panel, 'M76 -18L183 -58 148 13 94 24Z');
    case 'isla': return stub + many(4, i => box(steel, 73 + i * 27, -38, 14, 76, 4) + box(g.panel, 75 + i * 27, -29, 8, 57));
    case 'nix': return stub + l(g.panel, 18, 'M115 0A39 39 0 1 1 193 0A39 39 0 1 1 115 0');
    case 'bram': return stub + p(steel, 'M112 -31L148 -46 145 -19 173 -9 151 11 161 38 112 26Z');
  }
}

const machines = { rook: bomber, hive: launch, juno: racer, isla: radiator, nix: rotors, bram: foundry };
export const wingBleed = (form: number) => [0, 24, 36, 45][form - 4] ?? 0;

// Each housing has a different clearance above the pack. Set the yaw and
// sweep of the near spar, then locate the final glint in local panel units.
function projection(set: SetId, second: boolean): { width: number; sweep: number; tip: [number, number]; } {
  switch (set) {
    case 'rook': return { width: 1.13, sweep: second ? 1 : .86, tip: second ? [238, -85] : [256, -151] };
    case 'hive': return { width: second ? 1.09 : 1.13, sweep: 1, tip: second ? [229, -92] : [231, -116] };
    case 'juno': return { width: 1.06, sweep: second ? 1.07 : 1.22, tip: second ? [267, -17] : [257, 37] };
    case 'isla': return { width: 1.09, sweep: 1, tip: second ? [155, -138] : [219, -14] };
    case 'nix': return { width: 1.04, sweep: .82, tip: second ? [148, -114] : [198, -128] };
    case 'bram': return { width: second ? 1.06 : 1.04, sweep: second ? 1 : .82, tip: second ? [187, -44] : [230, -64] };
  }
}

// Both hinges sit on the same yoke, under the two shoulder caps. Project the
// swept near wing up past the helmet and foreshorten the far one under the gun.
export function wings(set: SetId, tier: number, build: 0 | 1) {
  const g = finish(tier, set);
  const section = tier === 4 ? foldedPanel(set, g) : machines[set](g, build === 1);
  const reach = tier === 4 ? .82 : tier === 5 ? .70 : tier === 6 ? .86 : 1;
  const span = 106;
  const farY = set === 'isla' ? 91 : 79;
  const spar = `M${-span} 61L-48 68H45L${span} ${farY}`;
  const { width, sweep, tip } = projection(set, build === 1);
  const folded = tier === 4;
  const round = set === 'nix' || set === 'bram' && !build;
  const left = folded ? [-1.06, -1.43, -.24, .76] : round ? [-width, -sweep, -.62, 1] : [-width, -sweep, -.24, .86];
  const right = folded ? [1.04, -.16, .04, .79] : set === 'juno' && !build ? [1.08, -.45, .11, .96] : [1.09, -.14, .04, .74];
  const sectionArt = at(0, 0, section, 0, reach);
  const wing = sectionArt + hinge(g) + (g.extended ? glint(...tip, .55) : '');
  const project = (matrix: number[], x: number, y: number, shade: number) =>
    `<g transform="matrix(${matrix.join(' ')} ${x} ${y})" opacity="${shade}">${wing}</g>`;
  return l(ink, 56, spar) + l(steel, 43, spar) + l(g.panel, 25, spar) +
    project(left, -span, 61, .94) + project(right, span, farY, .82);
}
