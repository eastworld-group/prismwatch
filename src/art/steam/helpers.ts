import type { CharacterArt, Mood, Point } from '../../contracts/art';
import type { SetId } from '../../contracts/ids';
import type { HeroRank } from '../../contracts/view';
import { SET_DEFS } from '../../data/items';
import { STAND_IN } from '../standIn';
import type { Ramp } from './contract';
import {
  b, band, box, c, cl, cs, disc, e, f, g, glowPaint, hub, ink, is, l, light as highlight, line, m, ml,
  on, p, pt, r, repeat, rim, rl, round, rs, stud, tube, w, wl, xy,
} from './kit';

interface Finish {
  rank: HeroRank;
  shell: Ramp;
  trim: string;
  light: string;
}

interface Machine {
  idea: string;
  axle: Point;
  wings: string;
  body: string;
  joint: Point;
  face: Point;
}

const paint: Record<SetId, Ramp> = {
  rook: ['#a03722', '#f36c1c', '#ffb538'],
  hive: ['#b95514', '#ffa718', '#fff074'],
  juno: ['#0b4252', '#087886', '#35c7c2'],
  isla: ['#285980', '#7ccce5', '#e4ffff'],
  nix: ['#422362', '#7642ad', '#c791ff'],
  bram: ['#123c39', '#207956', '#75d993'],
  cosmo: ['#6b7674', '#b9c2c0', '#f2f6ee'],
};
const lamps: Record<SetId, string> = {
  rook: '#ffac22', hive: '#ffdf39', juno: '#51ffe6', isla: '#76eeff', nix: '#eb9cff', bram: '#acff71', cosmo: '#7dffc4',
};

// Bank the hull towards the sky. The gun follows its bearing but stays vertical.
const centre = pt(100, 145);
const bank = -8;
const banked = (svg: string) => g(`rotate(${bank} ${centre.x} ${centre.y})`, svg);
function bearing(point: Point) {
  const pos = on(centre, bank, point.x - centre.x, point.y - centre.y);
  return pt(round(pos.x), round(pos.y));
}

const scale = (n: number, svg: string) => g('scale(' + n + ')', svg);
const plate = (d: string, [dark, base, light]: Ramp, shade: string, shine: string, edge = 6) =>
  f(d, base) + f(shade, dark) + f(shine, light) + p(d, 'none', edge);
const red: Ramp = [rs, r, rl];
const tin = '#b8ced7';

// Each visor is a complete opaque insert. The outlines taper on the far side.
const visors = {
  rook: 'M-55 0Q-55 -30 -23 -30L29 -27C62 -26 61 25 29 27L-22 31Q-55 32 -55 0Z',
  hive: 'M-54 -13L-38 -30H34L52 -16V14L37 27L-35 31L-54 14Z',
  isla: 'M-54 1C-54 -41 51 -44 51 -1Q51 28 26 28L-24 30Q-54 30 -54 1Z',
  nix: 'M-53 -4Q-54 -30 -30 -30L31 -25Q49 -23 48 0Q48 27 25 27L-27 30Q-52 30 -53 -4Z',
  bram: 'M-54 -12Q-54 -29 -36 -29H34Q52 -29 52 -11V10Q52 26 36 27L-35 30Q-54 30 -54 13Z',
};

// The lid cuts into the lit glass. A high lower lid gives Rook a proud
// squint, while Hive and Nix each lift one lid higher than the other.
function lamp(set: keyof typeof visors, mood: Mood, tint: string, far: boolean) {
  const lit = (d: string) => line(d, tint, 12) + line(d, wl, 6);
  if (mood === 'blink') return lit('M-14 2Q0 9 14 2');
  if (mood === 'happy') return lit('M-15 8Q0 -20 15 8');
  if (mood === 'worried') {
    return g(`scale(${far ? -1 : 1} 1)`,
      f('M-17 2Q0 -3 13 -16C23 1 13 18 0 18Q-15 18 -17 2Z', tint) +
      f('M-12 6Q1 2 11 -7C15 13 -6 20 -12 6Z', wl));
  }
  const lids = {
    rook: 'M-22 13Q0 7 22 13V23H-22Z',
    hive: far ? 'M-22 -22H22V-12L-22 -18Z' : '',
    isla: 'M-22 -22H22V-10Q0 -20 -22 -10Z',
    nix: far ? 'M-22 -22H22V-5L-22 -13Z' : 'M-22 9Q0 15 22 10V23H-22Z',
    bram: 'M-22 -22H22V-11H-22Z',
  };
  return disc(0, 0, 21, tint, 0) +
    f('M-17 1Q-4 -8 17 -5C20 21 -15 26 -17 1Z', wl) +
    e(6, -11, 6, 4, '#fff', 0) + (lids[set] ? f(lids[set], is) : '');
}

function cameraGlass(mood: Mood, { light, rank }: Finish) {
  const glass = e(0, 0, 43, 46, is, 5) +
    line('M-39 6Q-34 38 -5 41', rank === 5 ? light : rim, 3) +
    e(1, 0, 35, 38, paint.juno[0], 0);
  switch (mood) {
    case 'blink': return glass + line('M-22 1Q0 11 23 1', light, 15) + line('M-22 1Q0 11 23 1', wl, 7);
    case 'happy': return glass +
      f('M-27 19A31 34 0 1 1 27 19Q0 3 -27 19Z', '#056476') +
      f('M0 -35L9 -16L31 -9L10 -3L0 13L-9 -3L-30 -9L-9 -16Z', light) +
      f('M0 -30L7 -14L25 -9L7 -5L0 10L-6 -5L-24 -9L-6 -14Z', '#fff') +
      f('M-30 25Q0 -2 30 25Q0 12 -30 25Z', light) +
      disc(-19, -22, 3, wl, 0) + disc(19, 2, 4, wl, 0);
    case 'worried': return glass +
      f('M-26 0Q2 -8 19 -24C37 9 10 36 -14 22Q-26 15 -26 0Z', light) +
      f('M-20 6Q5 0 16 -13C25 12 -5 30 -20 6Z', '#c6fff7') +
      line('M-28 -9Q-6 -14 4 -27', light, 5);
    case 'calm': return glass + e(2, -1, 31, 34, light, 0) +
      f('M-26 -1Q-3 10 29 -9A28 31 0 0 1 -26 -1Z', '#c6fff7') +
      f('M-25 -7Q-17 -32 6 -30L-2 -19Z', wl) +
      f('M15 -27L18 -17L27 -14L18 -11L15 -1L12 -11L3 -14L12 -17Z', '#fff') +
      disc(-12, 15, 4, '#fff', 0);
  }
}

function expression(set: Drawn, mood: Mood, finish: Finish) {
  if (set === 'juno') return cameraGlass(mood, finish);
  return p(visors[set], is, 5) + line('M-33 25L-15 25', ml, 3) +
    xy(-24, set === 'hive' ? -2 : 0, lamp(set, mood, finish.light, false)) +
    xy(25, set === 'hive' ? 2 : -1, g('scale(.81 .93)', lamp(set, mood, finish.light, true)));
}

const button = (x: number, y: number) => hub(x, y, 11, 11, r) + disc(x + 3, y - 4, 3, wl, 0);
const bow = (x: number, y: number, angle: number) => xy(x, y,
  plate('M0 -4Q-27 -24 -24 -5L-23 9Q-19 18 0 6Q23 22 24 10V-8Q23 -19 0 -4Z', red,
    'M-22 4L-7 1L0 6L-21 12ZM6 5L23 3V12Z', 'M-20 -10L-7 -5L-20 -4ZM11 -5L21 -10V-4Z', 4) +
  box(-7, -7, 14, 16, 5, r, 3), angle);

// The aperture is at local (0, 0). The bearing covers the foot of the barrel
// in every pose, so its whole assembly can swing without a second arm layer.
function turret(set: Drawn, finish: Finish, joint: Point, muzzle: Point) {
  const { rank, trim, light, shell } = finish;
  const reach = joint.y - muzzle.y;
  const diameter = { rook: 33, hive: 22, juno: 12, isla: 21, nix: 16, bram: 24 }[set]
    + (rank === 1 ? -3 : rank >= 4 ? 5 : 0);
  const collar = diameter + (rank === 5 ? 15 : 8);
  const tank = rank >= 4 ? box(-15, 16, 30, reach - 25, 12, shell[0], 5) +
    box(-11, 19, 22, reach - 32, 9, light, 0) +
    line('M5 23V34', wl, 5) + line('M-8 31L7 22', '#fff', 2.5) : '';
  const tip = () => {
    switch (set) {
      case 'rook': return band(0, 0, collar, 15, trim, 5);
      case 'hive': return band(0, 0, collar, 10, trim, 5) +
        p('M-10 2Q-9 -7 0 -11Q9 -7 10 2Z', shell[2], 3);
      case 'juno': return disc(0, 1, rank >= 3 ? 10 : 8, light, 4) + disc(3, -2, 3, wl, 0);
      case 'isla': return hub(0, 8, collar / 2, 15, trim, 5) + disc(0, 5, 10, light, 3) + disc(3, 2, 4, wl, 0);
      case 'nix': return band(0, 0, collar + 10, 9, trim, 5) + (rank < 3 ? band(0, 12, collar, 7, trim) : '');
      case 'bram': return band(0, 0, diameter - 8, 14, ml) + band(0, 9, collar, 11, trim, 5);
    }
  };
  const inset = set === 'bram' ? 12 : 0;
  const fins = rank === 5 ? repeat([-1, 1], side => g('scale(' + side + ' 1)',
    p('M11 14L24 23L28 41L10 32Z', shell[1], 4) + line('M17 22L22 32', light, 3))) : '';
  return xy(muzzle.x, muzzle.y, fins +
    band(0, inset, diameter, reach - inset, rank === 1 ? ml : l, 5) +
    tank + (rank >= 3 ? band(0, rank >= 4 ? reach - 21 : 21, collar + 6, 8, trim) : '') +
    tip() + e(0, 0, diameter * .31, 3, rank >= 4 ? wl : light, 0)) +
    hub(joint.x, joint.y, 16, 16, trim, 5) + disc(joint.x, joint.y, 7, rank === 5 ? light : m, 3) +
    xy(joint.x, joint.y, line('M-3 2L3 -2', rank === 5 ? wl : ml, 3));
}

function rook({ rank, shell, trim, light }: Finish): Machine {
  const jet = tube('M0 0L36 -27', m, 12) +
    plate('M12 -8L-30 -58Q-35 -60 -30 -35L-14 16L2 24Z', shell,
      'M-27 -32L-6 -4L-9 15L-15 13Z', 'M-30 -52L0 -16L-10 -18Z', 5) +
    band(0, -19, 28, 37, trim, 5) + band(0, 14, 34, 14, m, 5) +
    line('M-12 19H-4', tin, 3) + e(0, 28, 13, 4, rank === 5 ? light : ink, 3);
  const stack = band(0, 0, 24, 46, m, 5) + band(0, -4, 35, 13, trim, 5) +
    e(0, -3, 14, 4, rank === 5 ? light : ink, 3);
  return {
    idea: 'A round kettle steers with two tail jets and carries a mortar on its lid.',
    axle: pt(100, 163), joint: pt(101, 83), face: pt(122, 144),
    wings: (rank >= 4 ? xy(66, 202, scale(.8, jet), 21) +
      xy(157, 189, g('scale(-.62 .7)', jet), 8) : '') +
      xy(180, 164, g('scale(-.66 .76)', jet), -9) +
      xy(33, 179, scale(rank === 1 ? .72 : 1, jet), 16),
    body: xy(60, rank >= 3 ? 55 : 69, stack, -15) +
      (rank >= 3 ? xy(147, 71, scale(.76, stack), 21) : '') +
      plate('M60 102C24 127 27 182 66 202C104 224 177 208 180 164Q184 126 152 100Z', shell,
        'M44 123Q39 194 150 188L171 182Q144 222 73 205Q21 183 44 123Z',
        'M89 109L151 102Q173 118 175 139L151 123Z') +
      line('M43 161Q45 181 63 192', rim, 4) +
      (rank >= 3 ? tube('M66 191Q117 215 161 184', trim, 6) : '') +
      plate('M49 105Q85 49 147 86L163 103Q117 117 49 105Z', shell,
        'M51 104Q66 81 90 80L78 106Z', 'M113 80Q143 81 154 100L138 101Z') +
      tube('M48 105Q114 117 164 102', trim, 9) + line('M122 108L151 104', highlight(trim), 3) +
      line('M133 88L141 92', wl, 4) +
      hub(53, 146, 15, 22, trim, 5) + e(54, 146, 7, 13, m, 3) +
      line('M52 151L56 141', tin, 3) + bow(122, 198, -4) +
      (rank === 5 ? line('M66 170L76 179', light, 5) : ''),
  };
}

function hive({ rank, shell, trim, light }: Finish): Machine {
  const blade = tube('M50 0L85 16', m, 9) +
    plate('M69 7L12 11Q-5 10 0 -6L7 -13L44 -11Z', shell,
      'M1 1L56 1L69 7L10 10Z', 'M1 -6L8 -12L43 -10L50 -4Z', 5) +
    line('M18 -9L15 7', rank === 5 ? light : trim, 6);
  const rotor = xy(rank === 1 ? 24 : 9, 89, scale(rank === 1 ? .75 : 1, blade), 14) +
    xy(192, 75, g('scale(-.68 .75)', blade), -20);
  const aerial = tube('M72 64L91 100', trim, 8) +
    xy(55, 46, tube('M-25 0A25 19 0 1 1 25 0A25 19 0 1 1 -25 0',
      rank === 5 ? light : rank < 3 ? tin : trim, 7), -30) + button(32, 44);
  const foot = rank >= 3 ? band(108, 205, 67, 13, trim, 5) + band(108, 218, 36, 11, trim) :
    band(108, 187, 39, 30, trim, 5);
  return {
    idea: 'Flat rotor paddles lift a six-sided signal lantern under its loop aerial.',
    axle: pt(100, 96), joint: pt(107, 83), face: pt(121, 144),
    wings: (rank >= 4 ? xy(3, 42, scale(.97, rotor)) : '') + rotor,
    body: aerial + foot + e(108, rank >= 3 ? 227 : 218, 14, 6, light, 4) +
      plate('M82 82Q100 76 121 81L171 110Q177 113 177 123V169Q177 177 169 183L125 207Q111 216 88 210L41 183Q36 180 36 172V124Q36 115 44 110Z',
        shell, 'M37 116L64 120V176L124 208Q111 216 88 210L37 181Z',
        'M120 82L171 111L148 120L95 94Z') +
      line('M37 119H63L120 83M63 119V176L39 178', ink, 4) +
      box(43, 129, 14, 37, 7, light, 4) + line('M50 135V148', wl, 4) +
      box(92, 179, 12, 12, 6, light, 4) + box(113, 180, 14, 19, 7, light, 4) +
      box(136, 178, 11, 11, 5, light, 4) +
      (rank >= 3 ? tube('M38 119H63L120 84L173 115', trim, 7) : '') +
      line('M130 90L157 106', rank >= 3 ? highlight(trim) : wl, 3) +
      line('M44 171H54', rim, 3),
  };
}

function juno({ rank, shell, trim, light }: Finish): Machine {
  // Both rows of fins sweep aft, with the far pair visible above the near one.
  const fin = plate('M76 7L10 -18Q-5 -23 1 -7L13 15Q18 25 31 26L76 30Z', shell,
    'M2 -8L25 10L73 20L75 30L19 23Z', 'M5 -16L68 5L29 -2Z', 5) +
    line('M9 -8L23 9L58 15', rank === 5 ? light : trim, 6) +
    line('M15 -12L39 -3', wl, 3);
  return {
    idea: 'A curious camera peers through a single great lens between low swept racing fins.',
    axle: pt(100, 150), joint: pt(104, 82), face: pt(138, 144),
    wings: (rank >= 4 ? xy(13, 179, scale(.85, fin), 8) +
      xy(31, 121, scale(.69, fin), -4) : '') +
      xy(27, 99, scale(.76, fin), -6) +
      xy(rank === 1 ? 21 : 6, 144, scale(rank === 1 ? .8 : 1, fin), 5),
    body: (rank >= 3 ? band(98, 180, 56, 33, trim, 5) + band(98, 209, 36, 15, m) +
      line('M85 214H98', tin, 3) + e(98, 223, 15, 4, rank === 5 ? light : ink, 2) : '') +
      plate('M48 123Q47 93 81 83L125 78Q159 77 168 110L165 174Q158 205 121 207L80 203Q50 200 48 173Z',
        shell, 'M49 116Q50 102 80 98L83 170Q101 197 148 193Q137 212 71 200L49 185Z',
        'M64 99Q74 84 129 80L153 98L98 112Z') +
      line('M49 128L81 125M49 173L84 177', ink, 5) +
      line('M55 142V156', rim, 4) +
      (rank >= 3 ? tube('M60 186Q74 206 119 204Q150 204 158 180', trim, 8) : '') +
      button(71, 102) + stud(65, 142, trim, 4) +
      e(120, 145, 45, 54, m, 6) + line('M86 123Q75 143 87 166', ml, 4) +
      hub(138, 144, 50, 55, trim, 6) + line('M147 95Q161 98 169 108', wl, 4),
  };
}

function isla({ rank, shell, trim, light }: Finish): Machine {
  const float = hub(0, 0, 21, 25, shell[1], 5) +
    band(0, -7, 43, 14, trim, 4) + line('M-11 -12Q-3 -23 5 -19', shell[2], 4) +
    (rank === 5 ? line('M-9 0H10', light, 6) : '');
  const hoop = xy(100, 177,
    tube('M-83 0A83 43 0 1 1 83 0A83 43 0 1 1 -83 0', trim, 9) +
    line('M5 43Q45 43 66 26', highlight(trim), 3) +
    xy(-73, 0, float, -12) + xy(79, -1, scale(.68, float), 8), -9);
  return {
    idea: 'A pocket diving bell carries a snowstorm under glass and bobs on a hoop of floats.',
    axle: pt(100, 177), joint: pt(107, 80), face: pt(120, 145),
    wings: (rank >= 4 ? xy(9, -24, scale(.92, hoop)) : '') +
      (rank === 1 ? xy(15, 23, scale(.85, hoop)) : hoop),
    body: (rank >= 3 ? tube('M52 120L44 86M160 114L165 94', trim, 10) +
      hub(44, 86, 12, 12, trim) + hub(165, 94, 9, 9, trim) : '') +
      plate('M38 171C33 43 177 39 175 170L155 190H58Z', ['#183555', '#28668b', '#5cc7ee'],
        'M41 145Q47 97 84 86Q57 123 73 178L40 171Z',
        'M85 82Q155 59 171 142Q149 97 85 82Z') +
      line('M132 90Q145 97 151 108', '#eaffff', 6) +
      line('M52 120Q58 102 72 95', rim, 4) +
      f('M55 131Q70 110 109 108Q135 106 126 98Q145 106 117 112Q70 115 55 131Z', light) +
      repeat([[74, 105], [93, 100], [150, 118], [65, 114], [117, 101]] as const, ([x, y]) => disc(x, y, 3, wl, 0)) +
      f('M82 87L85 94L92 96L85 99L82 106L79 99L72 96L79 94Z', '#fff') +
      hub(52, 149, 16, 22, trim, 5) + e(53, 149, 8, 12, is, 3) +
      line('M49 146H57M49 153H57', tin, 3) +
      plate('M40 170H173Q172 215 106 216Q42 214 40 170Z', shell,
        'M42 173Q74 209 138 208Q65 233 42 173Z', 'M130 179L165 177L156 198L124 205Z') +
      tube('M39 172Q110 189 174 171', trim, 12) +
      line('M115 178Q142 178 166 171', highlight(trim), 4) +
      tube('M63 194Q106 215 159 190', r, 11) +
      line('M99 201Q121 202 150 191', rl, 3) +
      plate('M73 195Q48 210 13 194L32 217Q63 231 87 202Z', red,
        'M24 203L46 214L78 207L55 222L33 216Z', 'M47 205L75 198L63 207Z', 4),
  };
}

function nix({ rank, shell, trim, light }: Finish): Machine {
  // A wide paddle on the near end and a foreshortened one behind the ball.
  const paddle = plate('M-110 -5Q-99 -46 -31 -45L-52 -28Q-86 -21 -94 3Z', shell,
    'M-107 -6L-92 -18L-58 -30Q-85 -13 -94 3Z', 'M-90 -28L-42 -42L-54 -34Z', 5) +
    (rank >= 3 ? hub(-101, 2, 11, 11, rank === 5 ? w : b) : '') +
    (rank === 5 ? disc(-101, 2, 6, light, 0) : '');
  const rotor = (angle: number) => xy(105, 144,
    tube('M-103 0A98 43 0 1 1 93 0A98 43 0 1 1 -103 0', rank < 3 ? tin : trim, 12) +
    paddle + xy(19, 8, scale(.72, paddle), 180), angle);
  return {
    idea: 'A ball balanced on a top spins inside a slanting gyroscope.',
    axle: pt(105, 144), joint: pt(107, 84), face: pt(120, 142),
    wings: (rank >= 4 ? rotor(38) : '') +
      (rank === 1 ? xy(11, 14, scale(.90, rotor(-34))) : rotor(-34)),
    body: p('M83 191H131L111 229Q106 236 101 229Z', trim, 5) +
      band(107, 193, 58, 15, m, 5) + (rank >= 3 ? band(107, 206, 42, 9, trim) : '') +
      disc(107, 144, 65, shell[1], 6) +
      f('M49 117Q53 183 163 175A64 64 0 0 1 49 117Z', shell[0]) +
      f('M84 87Q126 71 159 111L131 106Z', shell[2]) +
      line('M50 155Q54 180 75 192', rim, 4) + line('M125 91L140 98', wl, 4) +
      (rank >= 3 ? line('M56 164Q72 188 104 196M133 195L146 187', trim, 6) : '') +
      hub(54, 141, 13, 20, trim, 5) + e(54, 141, 6, 10, m, 3) + line('M52 137L56 145', tin, 3) +
      bow(64, 99, -15),
  };
}

function bram({ rank, shell, trim, light }: Finish): Machine {
  const burner = band(0, -24, 33, 52, m, 5) +
    box(-19, -46, 38, 57, 17, shell[1], 5) +
    line('M-10 -28V-3', rank === 5 ? light : shell[2], 6) +
    band(0, 17, 36, 14, trim, 5) + e(0, 31, 14, 5, rank === 5 ? light : ink);
  return {
    idea: 'A little tool chest with a shield clasp lifts off on two squat burners.',
    axle: pt(100, 163), joint: pt(104, 84), face: pt(124, 143),
    wings: (rank >= 4 ? xy(69, 199, scale(.82, burner), 13) +
      xy(148, 190, scale(.68, burner), 11) : '') +
      xy(177, 157, scale(.71, burner), 9) +
      xy(32, 181, scale(rank === 1 ? .73 : 1, burner), 15),
    body: (rank >= 3 ? tube('M63 97V70Q63 60 74 60H138Q149 60 149 70V96', trim, 12) : '') +
      plate('M38 119L176 108V177Q176 197 158 201L75 207L43 192Q38 187 38 178Z', shell,
        'M40 125L70 126L73 181L158 201L76 205L40 189Z', 'M150 121L174 118L173 181L157 188Z') +
      line('M69 125V198', ink, 5) +
      tube('M42 182L76 198L168 191', l, 10) +
      band(82, 165, 21, 39, trim, 5) + band(162, 162, 18, 37, trim, 5) +
      plate('M33 121Q28 86 65 80L143 81Q177 82 180 113L68 118Z', shell,
        'M34 119Q31 85 73 81Q63 90 68 117Z', 'M111 85L146 84Q164 87 171 101L150 96Z') +
      tube('M34 120L68 112L178 110', trim, 8) +
      line('M124 109L165 108', highlight(trim), 3) +
      line('M40 108Q42 95 52 92', rim, 4) + line('M134 89H145', wl, 4) +
      box(44, 133, 19, 36, 6, l, 4) + stud(53, 144, trim, 5) + line('M50 158L57 160', trim, 4) +
      plate('M96 179L126 170L153 176Q154 204 126 218Q96 206 96 179Z', shell,
        'M97 180L126 171V217Q99 205 97 180Z', 'M126 173L152 178L147 188Z', 5) +
      line('M102 183L126 176L147 181Q145 199 126 211Q106 201 102 183Z', trim, 4) +
      button(126, 191),
  };
}

/** The sets with a machine of their own. */
type Drawn = Exclude<SetId, 'cosmo'>;
const machines = { rook, hive, juno, isla, nix, bram };
const texture = (svg: string) => '<g stroke-linejoin="round" stroke-linecap="round">' + svg + '</g>';

export function getHelperArt(own: SetId, rank: HeroRank): CharacterArt {
  // A set without its own drawing borrows the machine of another, in its own colours.
  const set = STAND_IN[own]?.of ?? own;
  const id = 'helper-' + own + '-' + rank;
  const finish: Finish = {
    rank, light: lamps[own], shell: rank === 1 ? [cs, c, cl] : paint[own],
    trim: rank === 5 ? w : rank >= 3 ? b : ml,
  };
  const { idea, wings, axle, body, joint: socket, face } = machines[set as Drawn](finish);
  const joint = bearing(socket);
  const draw = (mood: Mood) => texture(banked(xy(face.x, face.y, expression(set as Drawn, mood, finish))));
  const faces = { calm: draw('calm'), blink: draw('blink'), happy: draw('happy'), worried: draw('worried') };
  const muzzle = pt(joint.x, 49 - 6 * rank);
  const glow = glowPaint(id + '-flare', finish.light) +
    disc(muzzle.x, muzzle.y, 9 + rank * 2, 'url(#' + id + '-flare)', 0);
  return {
    id, name: SET_DEFS.find(def => def.id === own)!.name, author: 'codex', idea, faces,
    parts: [
      { name: 'wings', z: 0, pivot: axle, svg: texture(wings) },
      { name: 'body', z: 1, pivot: centre, svg: texture(banked(body)) },
      { name: 'head', z: 2, pivot: bearing(face), svg: faces.calm },
      { name: 'prop', z: 3, pivot: joint, svg: texture(turret(set as Drawn, finish, joint, muzzle)) },
      { name: 'glow', z: 4, pivot: joint, blend: 'add', svg: glow },
    ],
    sockets: { muzzle, racks: [muzzle] },
    motion: { base: 'float', wings: set === 'nix' ? 'spin' : 'fan', weight: .55 },
  };
}
