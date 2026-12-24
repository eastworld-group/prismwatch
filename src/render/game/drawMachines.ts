import { both, box, disc, eye, poly, radial, stroke, trace, white, whole, type Ctx, type Pts, type Spec } from './canvas';

export const MACHINES = ['keg', 'skipper', 'blinker', 'parasol', 'lodestone', 'carrier'] as const;
type Machine = (typeof MACHINES)[number];
const INK = '#170f21', GOLD = '#ffbf46', SHINE = '#fff3b0', STEEL = '#c7e8fa';

// Draw these at 24 units to the radius. Keep the gaps between the poles and under the canopy.
const shape = (half: Pts): Pts => whole(half).map(([x, y]) => [x / 24, y / 24]);
export const MACHINE_OUTLINES: Record<Machine, Pts> = {
  keg: shape([[0, -25], [-17, -24], [-21, -21], [-21, -16], [-25, -7], [-26, 5], [-22, 16], [-22, 21], [-17, 25], [0, 26]]),
  skipper: shape([[0, -23], [-10, -21], [-18, -15], [-22, -7], [-22, 4], [-18, 12], [-11, 17], [-6, 18], [-6, 33], [-14, 35], [-15, 40], [0, 40]]),
  blinker: shape([[0, -37], [-4, -35], [-5, -31], [-2, -28], [-2, -20], [-11, -17], [-17, -10], [-18, 0], [-14, 12], [-16, 29], [-8, 22], [-5, 32], [0, 24]]),
  parasol: shape([[0, -27], [-4, -25], [-5, -21], [-17, -18], [-28, -11], [-35, -2], [-38, 6], [-27, 2], [-18, 6], [-10, 2], [-2, 5], [-2, 12], [-11, 13], [-14, 18], [-12, 25], [-7, 28], [0, 28]]),
  lodestone: shape([[0, -26], [-10, -24], [-19, -18], [-24, -10], [-26, -2], [-26, 23], [-10, 23], [-10, -2], [-7, -8], [0, -11]]),
  carrier: shape([[0, -24], [-15, -22], [-25, -17], [-34, -20], [-32, -9], [-36, -4], [-36, 5], [-31, 9], [-27, 9], [-22, 14], [-14, 17], [-13, 22], [0, 22]]),
};

function lens(c: Ctx, x: number, y: number, r: number, colour: string): void {
  disc(c, x, y, r + 2, INK); disc(c, x, y, r, GOLD);
  disc(c, x, y, r * 0.8, '#42213a'); eye(c, x, y, r * 0.61, r * 0.61, colour, '#fff');
}

const details: Record<Machine, (c: Ctx) => void> = {
  keg(c) {
    // Bowed staves and riveted hoops.
    both(c, [[0, -21], [-17, -21], [-24, -6], [-24, 5], [-17, 21], [0, 21]], 1, '#eb5133', '#af2b26');
    both(c, [[-13, -18], [-17, -5], [-17, 7], [-13, 18], [-10, 18], [-13, 5], [-13, -6], [-10, -18]], 1, '#ff9960', '#762031');
    for (const y of [-20, 17]) {
      box(c, -20, y - 3, 40, 8, INK); box(c, -20, y - 2, 40, 5, GOLD); box(c, -18, y - 2, 24, 2, SHINE);
      for (const x of [-15, 15]) disc(c, x, y + 1, 1.6, '#8c4720');
    }
    for (const side of [-1, 1]) {
      const x = side * 7;
      disc(c, x, 0, 6.6, INK); eye(c, x, 0, 3.2, 4.6, '#ff9c23', '#fffbd2');
      stroke(c, [[x - 4 * side, -10], [x + 5 * side, -6]], 3.8, INK);
    }
    stroke(c, [[-6, 11], [-3, 8], [3, 8], [6, 11]], 3.6, INK);
    // The fuse pokes beyond the hoop.
    const cord: Pts = [[0, -23], [1, -29], [7, -34], [14, -34], [18, -39]];
    stroke(c, cord, 6, INK); stroke(c, cord, 3, '#ffcc77');
    disc(c, 18, -39, 4, '#ff6527'); disc(c, 18, -39, 2.5, SHINE);
  },
  skipper(c) {
    box(c, -5, 15, 10, 20, INK);
    const coil: Pts = [[-6, 16], [10, 21], [-11, 25], [11, 30], [-7, 34], [3, 35]];
    stroke(c, coil, 6, INK); stroke(c, coil, 3, STEEL);
    box(c, -12, 35, 24, 4, GOLD); box(c, -10, 35, 13, 2, SHINE);
    disc(c, 0, -2, 21, '#7b3628'); disc(c, -1, -4, 19, '#ff9024'); disc(c, -4, -8, 14, '#ffd151');
    stroke(c, [[-15, -11], [-10, -16], [-4, -18]], 3, SHINE);
    box(c, -21, -5, 42, 9, '#383048'); box(c, -20, -5, 40, 2, STEEL);
    lens(c, 0, 0, 11, '#75ffb0');
    for (const x of [-17, 17]) disc(c, x, 0, 2, SHINE);
  },
  blinker(c) {
    box(c, -1.5, -31, 3, 13, STEEL); disc(c, 0, -32, 4, '#ff91e9'); disc(c, -1, -33, 2, '#fff');
    both(c, [[0, 6], [-13, 6], [-14, 24], [-7, 18], [-5, 27], [0, 20]], 1, '#91edff', '#8d85f5');
    disc(c, 0, -2, 17, INK); disc(c, 0, -2, 15, GOLD); disc(c, 0, -2, 12.5, '#362058');
    for (let i = 0; i < 4; i++) {
      c.save(); c.translate(0, -2); c.rotate(i * Math.PI / 2); box(c, -1.3, -12, 2.6, 3.5, SHINE); c.restore();
    }
    stroke(c, [[-7, -9], [0, -2], [5, -6]], 5, '#a849ff'); stroke(c, [[-7, -9], [0, -2], [5, -6]], 2.6, '#fff');
    eye(c, 0, -2, 3, 3, '#ff85fa', '#fff');
  },
  parasol(c) {
    box(c, -1.5, 0, 3, 17, GOLD); disc(c, 0, 20, 8, INK);
    both(c, [[-5, 14], [-10, 14], [-13, 18], [-11, 24], [-6, 26]], 1, STEEL, '#6681a9');
    lens(c, 0, 20, 7, '#54ffff');
    both(c, [[0, -21], [-16, -17], [-27, -10], [-35, 3], [-27, 0], [-18, 4], [-10, 0], [0, 4]], 1, '#7fa4c5', '#426789');
    both(c, [[0, -20], [-10, -15], [-17, 3], [-10, 0], [0, 4]], 1, '#e1faff', '#74e6ef');
    both(c, [[-6, -19], [-16, -16], [-28, -1], [-19, 3], [-13, -12]], 1, '#309aaf', '#195770');
    stroke(c, [[-35, 4], [-27, 1], [-18, 5], [-10, 1], [0, 5], [10, 1], [18, 5], [27, 1], [35, 4]], 2.6, GOLD);
    disc(c, 0, -22, 4, GOLD); disc(c, -1, -23, 2, SHINE);
  },
  lodestone(c) {
    both(c, [[0, -25], [-10, -23], [-18, -17], [-25, -4], [-25, 10], [-11, 10], [-11, -3], [-7, -9], [0, -12]], 1, '#ff3e31', '#bd162e');
    stroke(c, [[-22, 4], [-22, -5], [-17, -15], [-10, -20], [-4, -21]], 3, '#ff9970');
    for (const x of [-18, 18]) {
      box(c, x - 7.5, 7, 15, 15, INK); box(c, x - 7.5, 8, 15, 3, GOLD); box(c, x - 7.5, 13, 15, 9, '#87b1ce');
      box(c, x - 6, 13, 5, 9, STEEL); box(c, x - 7, 20, 14, 2, '#fff');
    }
    lens(c, 0, -18, 7, '#70dbff');
  },
  carrier(c) {
    // Side fins, a swelling gas bag and the dark opening behind the doors.
    both(c, [[-21, -12], [-33, -18], [-31, -6], [-35, -3], [-35, 4], [-24, 8]], 1, '#cb5135', '#a53834');
    for (const x of [-32, 32]) box(c, x - 2, -3, 4, 8, GOLD);
    c.beginPath(); c.ellipse(0, -3, 30, 20, 0, 0, 7); c.fillStyle = '#79422b'; c.fill();
    c.beginPath(); c.ellipse(-1, -6, 28, 17, 0, 0, 7); c.fillStyle = '#e09039'; c.fill();
    c.beginPath(); c.ellipse(-4, -12, 21, 8, 0, 0, 7); c.fillStyle = '#ffcd68'; c.fill();
    both(c, [[-10, -22], [-15, -21], [-21, -10], [-21, 6], [-15, 14], [-11, 15], [-16, 5], [-16, -10]], 1, '#485771', '#30354c');
    stroke(c, [[-8, -18], [-2, -19], [6, -18]], 2.5, SHINE);
    poly(c, whole([[0, -6], [-26, -6], [-23, 3], [-13, 10], [0, 12]]), 1, '#49283a');
    for (const x of [-16, 16]) disc(c, x, 0, 3.2, STEEL);
    lens(c, 0, 0, 10, '#ff7c25');
    box(c, -13, 14, 26, 8, INK); box(c, -10, 16, 20, 4, '#ff793c');
  },
};

export const machinePlates = Object.fromEntries(MACHINES.map(kind => [kind, (c: Ctx, r: number) => {
  c.save(); c.scale(r / 24, r / 24); c.lineCap = 'round'; details[kind](c); c.restore();
}])) as Record<Machine, (c: Ctx, r: number) => void>;

export type MachinePart = 'crest' | 'canopy' | 'bayDoor' | 'poleArc';
export function machineParts(): Spec<MachinePart>[] {
  return [
    { name: 'crest', w: 44, h: 28, draw(c) {
      const crest = whole([[0, -12], [-8, -2], [-19, -9], [-15, 9], [0, 11]]);
      c.lineJoin = 'round'; trace(c, crest); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
      both(c, crest.slice(0, 5), 1, GOLD, '#de7923');
      stroke(c, crest, 2, SHINE); box(c, -14, 5, 28, 3, '#ffed89');
      disc(c, 0, 0, 5, INK); disc(c, 0, 0, 3, '#ff503a');
    } },
    { name: 'canopy', w: 168, h: 168, scale: 1, draw(c) {
      radial(c, 80, [[0, white(0)], [0.85, white(0.03)], [0.98, white(0.23)], [1, white(0)]]);
      c.lineWidth = 2; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, 0, 79, 0, 7); c.stroke();
      for (let i = 0; i < 8; i++) {
        c.save(); c.rotate(i * Math.PI / 4); poly(c, [[0, -82], [-4, -78], [0, -73], [4, -78]], 1, '#fff'); c.restore();
      }
    } },
    { name: 'bayDoor', w: 16, h: 10, draw(c) {
      box(c, -8, -5, 16, 10, INK); box(c, -6, -3, 12, 6, '#9caeca'); box(c, -6, -3, 12, 2, STEEL); box(c, -2, -3, 4, 6, GOLD);
    } },
    { name: 'poleArc', w: 56, h: 24, draw(c) {
      const arc: Pts = [[-22, -6], [-13, 4], [-3, -2], [3, 8], [8, 0], [15, 3], [22, -6]];
      c.lineJoin = 'round'; stroke(c, arc, 6, '#57a4ff'); stroke(c, arc, 2.5, '#fff');
    } },
  ];
}
