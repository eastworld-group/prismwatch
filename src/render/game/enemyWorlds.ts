import type { StageDef } from '../../contracts/content';
import { both, disc, mirror, poly, stroke, whole, type Ctx, type Pts } from './canvas';

export const ORIGINALS = ['warhead', 'dart', 'scout', 'swarmer', 'hulk', 'warden', 'splitter', 'mender', 'weaver', 'bomber'] as const;
export type Original = (typeof ORIGINALS)[number];
export type EnemyWorld = 0 | 1 | 2 | 3;
export const WORLDS: Record<StageDef['look'], EnemyWorld> = {
  night: 0, dusk: 0, storm: 0, ice: 1, mirror: 1, toxic: 2, furnace: 2, ash: 2, void: 3, crown: 3,
};

// Replace the stretch between two corners of the left outline, then mirror it.
// Glass blades, riveted copper fittings, hollow neon forks.
type Fitting = readonly [from: number, to: number, glass: Pts, rust: Pts, neon: Pts];
const fittings: Record<Original, Fitting> = {
  warhead: [2, 5,
    [[-1.42, -2.02], [-1.09, -0.7]],
    [[-0.78, -1.62], [-1.38, -1.62], [-1.38, -0.52], [-1, -0.52]],
    [[-1.48, -1.72], [-1.48, -0.25], [-1.18, 0.04], [-1.01, -0.8]]],
  dart: [2, 5,
    [[-0.66, -2.16], [-1.17, -1.42]],
    [[-1.23, -1.36], [-1.23, -0.74], [-0.65, -0.12]],
    [[-1.21, -2.04], [-0.88, -0.44], [-1.24, -0.06]]],
  scout: [2, 5,
    [[-1.49, -1.3], [-1.43, -0.19], [-0.86, 0.34]],
    [[-0.75, -0.69], [-1.35, -0.68], [-1.44, 0.16], [-0.94, 0.48]],
    [[-1.54, -1.08], [-1.17, -0.05], [-1.51, 0.52], [-0.72, 0.14]]],
  swarmer: [1, 4,
    [[-1.47, -0.39], [-0.7, 1.48]],
    [[-1.36, -0.36], [-1.34, 0.85], [-0.55, 1.26], [-0.84, 0.43]],
    [[-1.55, 0.08], [-0.78, 0.29], [-0.64, 1.58]]],
  hulk: [1, 5,
    [[-0.94, -1.36], [-1.36, -0.48], [-1.12, 0.58]],
    [[-0.72, -0.75], [-1.39, -0.75], [-1.42, 0.46], [-1.03, 0.79]],
    [[-1.23, -1.28], [-1.36, -0.38], [-1.03, -0.11], [-1.41, 0.23], [-1.18, 0.72]]],
  warden: [1, 4,
    [[-0.97, -1.57], [-1.23, -0.67]],
    [[-0.48, -1.22], [-1.16, -1.13], [-1.22, -0.74], [-0.93, -0.53]],
    [[-1.46, -1.38], [-1.34, -0.76], [-0.77, -0.37]]],
  splitter: [0, 3,
    [[-0.51, -1.55], [-0.91, -0.75], [-1.41, -0.82]],
    [[-0.21, -1.13], [-0.92, -1.12], [-1.34, -0.7]],
    [[-0.9, -1.44], [-0.73, -0.66], [-1.42, -1.03]]],
  mender: [2, 5,
    [[-1.06, -0.38], [-1.55, 0], [-1.06, 0.38]],
    [[-0.76, -0.33], [-0.76, -0.57], [-1.31, -0.57], [-1.31, 0.57], [-0.76, 0.57], [-0.76, 0.33]],
    [[-1.45, -0.54], [-1.08, 0], [-1.45, 0.54]]],
  weaver: [4, 7,
    [[-1.53, 0.32], [-1.27, 1.27]],
    [[-1, 0.04], [-1.43, 0.84], [-1.17, 1.29], [-0.73, 1.24]],
    [[-1.39, -0.29], [-0.9, 0.39], [-1.27, 1.37]]],
  bomber: [2, 5,
    [[-1.82, -1.14], [-1.52, 0.08], [-1.11, 0.43]],
    [[-1.05, -0.46], [-1.15, -0.85], [-1.76, -0.78], [-1.76, 0.37], [-1.12, 0.37], [-1.01, 0.08]],
    [[-1.81, -0.87], [-1.46, -0.19], [-1.79, 0.72], [-1.12, 0.13]]],
};

export function variation(kind: Original, city: Pts, world: Exclude<EnemyWorld, 0>) {
  const [from, to, glass, rust, neon] = fittings[kind], half = city.slice(0, city.length / 2);
  const plate = world === 1 ? glass : world === 2 ? rust : neon;
  const outline = whole([...half.slice(0, from + 1), ...plate, ...half.slice(to)]);
  const panel: Pts = [half[from]!, ...plate, half[to]!];
  const edge = world === 1 ? '#dcffff' : world === 2 ? '#ffda91' : '#ff88f8';
  function paint(c: Ctx, r: number) {
    poly(c, outline, r, world === 1 ? 'rgba(74,198,255,.46)' : world === 2 ? 'rgba(83,131,42,.48)' : 'rgba(54,12,118,.6)');
    if (world === 1) {
      both(c, panel, r, '#82eaff', '#4892d0');
      both(c, [panel[0]!, glass[0]!, glass[1]!], r, '#ecffff', '#a2fbff');
    } else if (world === 2) {
      both(c, panel, r, '#cf6932', '#9a422b');
      const x = kind === 'mender' ? -1.02 : (rust[0]![0] + rust[1]![0] + rust[2]![0]) / 3;
      const y = kind === 'mender' ? 0 : (rust[0]![1] + rust[1]![1] + rust[2]![1]) / 3;
      for (const side of [-1, 1]) {
        disc(c, side * x * r, y * r, 0.18 * r, '#432424'); disc(c, side * x * r, y * r, 0.105 * r, '#ffe58d');
      }
    } else {
      both(c, panel, r, '#39295b', '#220e42');
      const strip: Pts = neon.map(([x, y]) => [x * 0.84, y * 0.8]);
      stroke(c, strip, r * 0.13, '#52ffed', r); stroke(c, mirror(strip), r * 0.13, '#52ffed', r);
    }
  }
  return { outline, paint, edge };
}
