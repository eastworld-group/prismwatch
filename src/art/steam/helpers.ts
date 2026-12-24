import type { CharacterArt, Point } from '../../contracts/art';
import type { SetId } from '../../contracts/ids';
import type { HeroRank } from '../../contracts/view';
import { SET_DEFS } from '../../data/items';
import type { Ramp } from './contract';
import {
  b, band, box, c, cl, cs, disc, e, f, g, glowPaint, hub, ink, is, l, light as highlight, line, m, ml,
  p, pt, r, repeat, rim, rl, rs, tube, w, wl, xy,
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
}

const paint: Record<SetId, Ramp> = {
  rook: ['#a03722', '#f36c1c', '#ffb538'],
  hive: ['#b95514', '#ffa718', '#fff074'],
  juno: ['#0b4252', '#087886', '#35c7c2'],
  isla: ['#285980', '#7ccce5', '#e4ffff'],
  nix: ['#422362', '#7642ad', '#c791ff'],
  bram: ['#123c39', '#207956', '#75d993'],
};
const lamps: Record<SetId, string> = {
  rook: '#ffac22', hive: '#ffdf39', juno: '#51ffe6', isla: '#76eeff', nix: '#eb9cff', bram: '#acff71',
};

// Draw in the texture's 200 x 240 frame. A six-unit edge survives at battle size.
const sides = (svg: string) => svg + g('translate(200 0) scale(-1 1)', svg);
const scale = (n: number, svg: string) => g('scale(' + n + ')', svg);
const plate = (d: string, [dark, base, light]: Ramp, shade: string, shine: string, edge = 6) =>
  f(d, base) + f(shade, dark) + f(shine, light) + p(d, 'none', edge);
const red: Ramp = [rs, r, rl];
const tin = '#b8ced7';

// No pupils. A broad luminous field, a hard reflection and a little pin of light.
function lens(x: number, y: number, size: number, tint: string) {
  return xy(x, y, scale(size / 20,
    disc(0, 0, 23, ink, 0) + disc(0, 0, 18.5, tint, 0) +
    f('M-16 1Q-5 -10 16 -5Q17 14 2 15Q-14 16 -16 1Z', wl) +
    e(6, -10, 6, 4.5, '#fff', 0) + disc(-9, 7, 3, '#fff', 0)));
}

function eyes(x: number, y: number, tilt: number, light: string) {
  return xy(x, y, box(-56, -28, 112, 56, 28, ink, 0) +
    box(-52, -23, 104, 47, 23, is, 0) + line('M-45 17Q-35 26 -16 23', ml, 3) +
    lens(-28, 1, 20, light) + lens(28, -1, 22, light), tilt);
}

const button = (x: number, y: number) => hub(x, y, 11, 11, r) + disc(x + 3, y - 4, 3, wl, 0);
const bow = (x: number, y: number, angle: number) => xy(x, y,
  plate('M0 -4Q-27 -24 -24 -5L-23 9Q-19 18 0 6Q23 22 24 10V-8Q23 -19 0 -4Z', red,
    'M-22 4L-7 1L0 6L-21 12ZM6 5L23 3V12Z', 'M-20 -10L-7 -5L-20 -4ZM11 -5L21 -10V-4Z', 4) +
  box(-7, -7, 14, 16, 5, r, 3), angle);

// The aperture is at local (0, 0). The bearing covers the foot of the barrel
// in every pose, so its whole assembly can swing without a second arm layer.
function turret(set: SetId, finish: Finish, joint: Point, muzzle: Point) {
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
  const jet = tube('M20 169H56', m, 12) +
    plate('M31 163L10 118Q6 114 6 126L9 181L25 194L43 176Z', shell,
      'M8 144L24 171L23 190L9 180Z', 'M10 128L24 163L17 157Z', 5) +
    xy(26, 183, band(0, -24, 26, 47, trim, 5) + band(0, 13, 32, 13, m, 5) +
      line('M-12 18H-5', tin, 3) + e(0, 25, 12, 4, rank === 5 ? light : ink, 2), 10);
  const stack = band(0, 0, 24, 42, m, 5) + band(0, -4, 35, 13, trim, 5) +
    e(0, -3, 14, 4, rank === 5 ? light : ink, 3);
  return {
    idea: 'A round kettle steers with two tail jets and carries a mortar on its lid.',
    axle: pt(100, 163), joint: pt(105, 83),
    wings: sides((rank >= 4 ? xy(37, 74, scale(.72, jet)) : '') +
      (rank === 1 ? xy(6, 61, scale(.69, jet)) : jet)),
    body: xy(49, rank >= 3 ? 55 : 69, stack, -16) +
      (rank >= 3 ? xy(155, 70, scale(.78, stack), 18) : '') +
      plate('M51 104C28 118 15 156 33 184C55 220 146 221 168 183Q192 140 148 102Z', shell,
        'M39 119Q24 189 123 190L166 181Q142 219 70 207Q7 193 39 119Z',
        'M81 113L144 106Q171 120 171 151L155 134Z') +
      line('M32 153Q31 172 47 186', rim, 4) + line('M151 113L157 119', wl, 4) +
      (rank >= 3 ? tube('M51 193Q100 218 151 192', trim, 6) : '') +
      plate('M41 104Q70 53 147 84L162 99Q108 116 41 104Z', shell,
        'M44 103Q54 85 83 78L68 103Z', 'M114 81Q140 81 153 97L140 98Z') +
      tube('M40 105Q93 110 161 98', trim, 9) + line('M105 103L146 99', highlight(trim), 3) +
      eyes(103, 151, -6, light) + bow(107, 201, -7) +
      (rank === 5 ? sides(line('M43 171L49 177', light, 4)) : ''),
  };
}

function hive({ rank, shell, trim, light }: Finish): Machine {
  const blade = tube('M55 92L100 102', m, 9) +
    plate('M86 101L22 97Q1 95 7 80L13 75L54 79Z', shell,
      'M8 87L72 95L85 101L20 96Z', 'M10 80L14 76L53 80L64 88Z', 5) +
    line('M22 79L19 93', rank === 5 ? light : trim, 6);
  const aerial = tube('M66 62L84 87', trim, 8) +
    xy(53, 48, tube('M-23 0A23 18 0 1 1 23 0A23 18 0 1 1 -23 0', rank === 5 ? light : rank < 3 ? tin : trim, 6), -32) +
    button(31, 44);
  const foot = rank >= 3 ? band(100, 201, 75, 13, trim, 5) + band(100, 215, 36, 11, trim) :
    band(100, 187, 39, 29, trim, 5);
  return {
    idea: 'Flat rotor paddles lift a six-sided signal lantern under its loop aerial.',
    axle: pt(100, 101), joint: pt(100, 80),
    wings: sides((rank >= 4 ? xy(1, 44, scale(.86, blade)) : '') +
      (rank === 1 ? xy(22, 24, scale(.78, blade)) : blade)) + band(100, 78, 22, 50, m),
    body: aerial + foot + e(100, rank >= 3 ? 224 : 214, 14, 6, light, 4) +
      plate('M91 82Q100 78 109 82L160 111Q166 115 166 122V173Q166 181 158 185L107 210Q100 213 93 210L41 185Q34 181 34 173V122Q34 115 41 111Z',
        shell, 'M35 115L61 129V177L100 194V211L35 181Z',
        'M102 84L163 116L139 129L81 96Z') +
      // A lit voice box: three rounded slots, friendly even at 45 px.
      sides(box(74, 179, 12, 13, 6, light, 4)) + box(93, 181, 14, 17, 7, light, 4) +
      (rank >= 3 ? tube('M37 119L100 87L163 119', trim, 7) : '') +
      (rank >= 3 ? line('M115 94L146 110', highlight(trim), 3) : line('M115 99L146 115', wl, 3)) +
      xy(100, 145,
        p('M-56 -13L-40 -26H40L56 -13V13L40 26H-40L-56 13Z', is, 5) +
        lens(-28, -2, 21, light) + lens(28, 1, 20, light), 2),
  };
}

function juno({ rank, shell, trim, light }: Finish): Machine {
  const knife = plate('M63 148L27 128Q15 116 6 42L18 48L65 102Z', shell,
    'M8 51L38 108L61 120V146L24 125Z', 'M10 47L63 102L52 109Z', 5) +
    line('M14 64L32 113L54 129', rank === 5 ? light : trim, 5) +
    line('M17 56L36 78', wl, 3);
  return {
    idea: 'A curious camera peers through a single great lens between two swept blades.',
    axle: pt(100, 135), joint: pt(100, 79),
    wings: sides((rank >= 4 ? tube('M31 181L61 166', trim, 10) + xy(0, 99, scale(.68, knife)) : '') +
      (rank === 1 ? xy(11, 44, scale(.73, knife)) : knife)),
    body: (rank >= 3 ? band(100, 180, 56, 33, trim, 5) + band(100, 209, 36, 15, m) +
      line('M87 214H100', tin, 3) + e(100, 223, 15, 4, rank === 5 ? light : ink, 2) : '') +
      xy(100, 147,
        box(-66, -52, 132, 106, 38, l, 6) +
        plate('M-65 -4Q-63 -68 0 -68Q62 -68 64 -10L53 32Q38 63 0 63Q-44 63 -57 31Z', shell,
          'M-58 -34Q-54 26 16 59Q-44 73 -60 24Z',
          'M-15 -64Q33 -75 55 -36L46 -27Z') +
        (rank >= 3 ? tube('M-56 16Q-40 63 0 61Q43 60 57 16', trim, 8) : '') +
        button(-43, -43) +
        hub(6, 5, 52, 52, trim, 6) + disc(6, 5, 42, is, 5) +
        line('M-33 8Q-30 41 4 44', rank === 5 ? light : rim, 3) + line('M15 -41Q36 -38 44 -23', wl, 4) +
        disc(7, 6, 35, shell[0], 0) + disc(10, 8, 31, light, 0) +
        f('M-19 2Q-4 16 36 -5A28 28 0 0 1 -19 2Z', '#c6fff7') +
        f('M-23 -1Q-15 -28 12 -22L5 -13Z', wl) +
        f('M24 -24L27 -14L36 -11L27 -8L24 2L21 -8L12 -11L21 -14Z', '#fff') +
        disc(-8, 21, 4, '#fff', 0), -9),
  };
}

function isla({ rank, shell, trim, light }: Finish): Machine {
  const float = xy(25, 182, hub(0, 0, 20, 24, shell[1], 5) +
    band(0, -7, 41, 14, trim, 4) + line('M-11 -12Q-3 -23 5 -19', shell[2], 4) +
    (rank === 5 ? line('M-9 0H10', light, 6) : ''), -12);
  const hoop = tube('M16 181A84 42 0 1 1 184 181A84 42 0 1 1 16 181', trim, 9) +
    line('M102 222Q145 222 166 205', highlight(trim), 3) + sides(float);
  return {
    idea: 'A pocket diving bell carries a snowstorm under glass and bobs on a hoop of floats.',
    axle: pt(100, 181), joint: pt(100, 80),
    wings: (rank >= 4 ? xy(11, -23, scale(.89, hoop)) : '') +
      (rank === 1 ? xy(14, 30, scale(.86, hoop)) : hoop),
    body: (rank >= 3 ? sides(xy(49, 111, band(0, -21, 17, 31, trim) + hub(0, -24, 11, 11, trim), -36)) : '') +
      plate('M32 167C30 41 170 41 168 167L157 188H44Z', ['#183555', '#28668b', '#5cc7ee'],
        'M36 144Q42 97 74 88Q49 122 67 171L36 172Z',
        'M76 83Q147 61 163 142Q141 96 76 83Z') +
      line('M128 94Q140 100 146 113', '#eaffff', 6) +
      line('M48 129Q55 106 66 101', rim, 4) +
      f('M42 138Q53 115 102 113Q128 112 120 104Q140 113 108 118Q55 121 42 138Z', light) +
      repeat([[71, 109], [93, 102], [132, 122], [59, 125], [112, 105]] as const, ([x, y]) => disc(x, y, 3, wl, 0)) +
      f('M79 88L82 95L89 97L82 100L79 106L76 100L70 97L76 95Z', '#fff') +
      plate('M35 167H165Q165 215 100 216Q34 215 35 167Z', shell,
        'M38 172Q50 205 136 208Q64 234 38 172Z', 'M124 179L156 177L148 198L118 205Z') +
      tube('M34 169Q100 187 166 169', trim, 12) +
      line('M106 175Q131 175 159 169', highlight(trim), 4) +
      lens(72, 150, 21, '#70efff') + lens(128, 148, 21, '#70efff') +
      tube('M58 196Q101 214 142 196', r, 11) +
      line('M92 202Q116 203 136 196', rl, 3) +
      p('M76 200Q68 212 40 209L52 224Q80 225 90 203Z', r, 4),
  };
}

function nix({ rank, shell, trim, light }: Finish): Machine {
  // The axle passes through the centre of the sphere. Leave air inside the
  // two ends of the hoop so the tilt still reads behind the solid body.
  const rotor = (angle: number) => xy(100, 141,
    tube('M-104 0A104 41 0 1 1 104 0A104 41 0 1 1 -104 0', rank < 3 ? tin : trim, 12) +
    repeat([0, 180], a => xy(0, 0,
      plate('M-109 -6Q-97 -42 -36 -43L-54 -28Q-87 -20 -97 0Z', shell,
        'M-107 -6L-92 -18L-58 -30Q-91 -14 -97 0Z', 'M-90 -28L-42 -42L-54 -34Z', 4) +
      (rank >= 3 ? hub(-103, 3, 10, 10, rank === 5 ? w : b) : '') +
      (rank === 5 ? disc(-103, 3, 6, light, 0) : ''), a)), angle);
  return {
    idea: 'A ball balanced on a top spins inside a slanting gyroscope.',
    axle: pt(100, 141), joint: pt(98, 84),
    wings: (rank >= 4 ? rotor(38) : '') +
      (rank === 1 ? xy(10, 14, scale(.90, rotor(-38))) : rotor(-38)),
    body: xy(100, 141,
      p('M-23 47H23L5 84Q0 92 -5 84Z', trim, 5) +
      band(0, 49, 58, 15, m, 5) + (rank >= 3 ? band(0, 62, 42, 9, trim) : '') +
      disc(0, 0, 59, shell[1], 6) +
      f('M-52 -20Q-58 29 48 28A56 56 0 0 1 -52 -20Z', shell[0]) +
      f('M-20 -51Q18 -66 47 -29L25 -32Z', shell[2]) +
      line('M-52 11Q-47 35 -29 43', rim, 4) + line('M15 -48L28 -42', wl, 4) +
      (rank >= 3 ? line('M-43 32Q0 56 43 32', trim, 6) : '') +
      eyes(0, 4, 3, light) + bow(-42, -38, -19), 8),
  };
}

function bram({ rank, shell, trim, light }: Finish): Machine {
  const burner = xy(25, 169, band(0, -24, 32, 51, m, 5) +
    box(-18, -43, 36, 54, 16, shell[1], 5) + line('M-10 -27V-3', rank === 5 ? light : shell[2], 5) +
    band(0, 17, 34, 14, trim, 5) + e(0, 31, 14, 5, rank === 5 ? light : ink), 6);
  return {
    idea: 'A little tool chest with a shield clasp lifts off on two squat burners.',
    axle: pt(100, 163), joint: pt(100, 83),
    wings: sides((rank >= 4 ? xy(30, 60, scale(.81, burner)) : '') +
      (rank === 1 ? xy(11, 52, scale(.71, burner)) : burner)),
    body: (rank >= 3 ? tube('M54 96V70Q54 60 65 60H135Q146 60 146 70V96', trim, 12) : '') +
      box(35, 100, 130, 103, 23, l, 6) +
      box(31, 103, 138, 86, 22, shell[1], 6) +
      box(35, 127, 130, 53, 19, shell[0], 0) +
      sides(band(45, 166, 24, 33, trim, 5)) +
      plate('M25 124Q22 82 60 82H140Q176 83 175 117L174 124Q103 108 25 124Z', shell,
        'M26 123Q23 87 64 83Q45 91 46 118Z', 'M118 87H144Q162 89 167 106L152 101Z') +
      tube('M27 125Q100 108 173 125', trim, 8) +
      line('M101 114Q139 114 164 120', highlight(trim), 3) +
      line('M33 111Q35 95 48 92', rim, 4) + line('M134 90H145', wl, 4) +
      lens(70, 147, 21, light) + lens(130, 145, 21, light) +
      plate('M71 177L100 170L129 177Q130 204 100 216Q70 204 71 177Z', shell,
        'M72 178L100 171V215Q70 203 72 178Z', 'M100 173L128 178L123 188Z', 5) +
      line('M77 181L100 176L123 181Q122 198 100 209Q78 198 77 181Z', trim, 4) +
      button(100, 190),
  };
}

const machines = { rook, hive, juno, isla, nix, bram };
const texture = (svg: string) => '<g stroke-linejoin="round" stroke-linecap="round">' + svg + '</g>';

export function getHelperArt(set: SetId, rank: HeroRank): CharacterArt {
  const id = 'helper-' + set + '-' + rank;
  const finish: Finish = {
    rank, light: lamps[set], shell: rank === 1 ? [cs, c, cl] : paint[set],
    trim: rank === 5 ? w : rank >= 3 ? b : ml,
  };
  const { idea, wings, axle, body, joint } = machines[set](finish);
  const muzzle = pt(joint.x, 49 - 6 * rank);
  const glow = glowPaint(id + '-flare', finish.light) +
    disc(muzzle.x, muzzle.y, 9 + rank * 2, 'url(#' + id + '-flare)', 0);
  return {
    id, name: SET_DEFS.find(def => def.id === set)!.name, author: 'codex', idea,
    parts: [
      { name: 'wings', z: 0, pivot: axle, svg: texture(wings) },
      { name: 'body', z: 1, pivot: pt(100, 145), svg: texture(body) },
      { name: 'prop', z: 2, pivot: joint, svg: texture(turret(set, finish, joint, muzzle)) },
      { name: 'glow', z: 3, pivot: joint, blend: 'add', svg: glow },
    ],
    sockets: { muzzle, racks: [muzzle] },
    motion: { base: 'float', wings: set === 'nix' ? 'spin' : 'fan', weight: .55 },
  };
}
