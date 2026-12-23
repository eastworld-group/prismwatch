import type { Point } from '../../contracts/art';

// Deco Rocket rig. Keep poster units until the part and its pivot are exported.
export const BONES = { head: 88, neck: 20, spine: 158, upperArm: 112, foreArm: 104, hand: 34, thigh: 158, shin: 156, foot: 74, ankle: 34, nearShoulder: 64, farShoulder: 50, nearHip: 30, farHip: 25 };
/** He is seen from a little to his right: the near side is on the left of the picture and he looks to the right. */
export const GROUND = { near: 684, far: 684 };

const rad = (a: number) => (a * Math.PI) / 180, B = BONES;
/** A point `d` away from `o`. Angle 0 is down, positive turns to the right of the picture. */
export const from = (o: Point, a: number, d: number) => ({ x: o.x + Math.sin(rad(a)) * d, y: o.y + Math.cos(rad(a)) * d });
/** `x` along the direction `a` (0 = right), `y` across it. */
export const on = (o: Point, a: number, x: number, y: number) => ({ x: o.x + Math.cos(rad(a)) * x - Math.sin(rad(a)) * y, y: o.y + Math.sin(rad(a)) * x + Math.cos(rad(a)) * y });
const dist = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y);
const angle = (p: Point, q: Point) => (Math.atan2(q.x - p.x, q.y - p.y) * 180) / Math.PI;

/** The joint between two bones. `bend` 1 or -1 is the side it points to. */
function joint(a: Point, b: Point, l1: number, l2: number, bend: number) {
  const d = Math.min(dist(a, b), (l1 + l2) * 0.995), k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), ux = (b.x - a.x) / dist(a, b), uy = (b.y - a.y) / dist(a, b);
  return { x: a.x + ux * k - uy * h * bend, y: a.y + uy * k + ux * h * bend };
}

export function skeleton(flying: boolean) {
  const pelvis = { x: 300, y: 354 }, pose = { lean: 1, turn: -7, hips: 4, look: -6 };
  const up = 180 - pose.lean, chest = from(pelvis, up, B.spine);
  const neck = from(chest, up, B.neck), head = from(neck, 180 - pose.lean / 2 - pose.look, B.head / 2);
  function side(shoulderOffset: number, hipOffset: number, palm: Point, ankle: Point, sole: number, bend: number) {
    const shoulder = on(chest, pose.turn, shoulderOffset, 0), hip = on(pelvis, pose.hips, hipOffset, 0);
    const elbow = joint(shoulder, palm, B.upperArm, B.foreArm + B.hand / 2, 1);
    const wrist = from(elbow, angle(elbow, palm), B.foreArm);
    const knee = joint(hip, ankle, B.thigh, B.shin, bend);
    return {
      shoulder, hip, palm, elbow, wrist, ankle, sole, knee,
      reach: dist(shoulder, palm) / (B.upperArm + B.foreArm + B.hand / 2),
      step: dist(hip, ankle) / (B.thigh + B.shin),
      toe: on(ankle, sole, B.foot * .72, B.ankle), heel: on(ankle, sole, -B.foot * .28, B.ankle)
    };
  }
  const near = side(-B.nearShoulder, -B.nearHip, { x: 267, y: 303 },
    flying ? { x: 148, y: 627 } : { x: 181, y: 650 }, flying ? 42 : 0, flying ? -1 : 1);
  const far = side(B.farShoulder, B.farHip, { x: 519, y: 151 },
    flying ? { x: 399, y: 536 } : { x: 426, y: 650 }, flying ? 27 : 0, -1);
  return { pose, pelvis, chest, neck, head, near, far };
}
export type Rig = ReturnType<typeof skeleton>;
export type Side = Rig['near'];

/** What a body cannot do. An empty list means that the pose holds. */
export function faults(s: Rig) {
  const out: string[] = [], bad = (ok: boolean, text: string) => ok || out.push(text), near = (a: number, b: number, d: number) => Math.abs(a - b) <= d;
  for (const [id, a] of [['near', s.near], ['far', s.far]] as const) {
    bad(near(dist(a.shoulder, a.elbow), B.upperArm, 1.5) && near(dist(a.elbow, a.wrist), B.foreArm, 1.5), `${id} arm changes its length`);
    bad(near(dist(a.hip, a.knee), B.thigh, 1.5) && near(dist(a.knee, a.ankle), B.shin, 1.5), `${id} leg changes its length`);
    bad(near(dist(a.wrist, a.palm), B.hand / 2, 2), `${id} hand is off its grip by ${Math.round(dist(a.wrist, a.palm) - B.hand / 2)}`);
    bad(a.step < 0.995, `${id} leg cannot reach`); bad(a.reach > 0.3, `${id} arm is folded too tight (${a.reach.toFixed(2)})`);
    if (!a.sole) bad(near(a.ankle.y + B.ankle, GROUND[id], 1), `${id} foot is not on the ground`);
  }
  const standing = [s.near, s.far].filter(a => !a.sole);
  if (standing.length === 2) { const mid = (s.pelvis.x * 2 + s.chest.x + s.head.x * 0.5) / 3.5; bad(mid > s.near.heel.x + 10 && mid < s.far.toe.x - 10, 'he falls over'); }
  return out;
}

export const direction = (u: Point, v: Point) => -angle(u, v);
const pt = (q: Point) => +q.x.toFixed(1) + ' ' + +q.y.toFixed(1);
// Use the rig's continuous envelope, rounding the two sides of its joint.
// The inside seam meets before the joint, the outside travels around it.
export function tailored(a: Point, b: Point, c: Point, leg: boolean) {
  const radii = leg ? [33, 22, 16] as const : [23, 18, 14] as const;
  const first = direction(a, b), second = direction(b, c);
  const turn = ((second - first + 540) % 360) - 180;
  const [top, r, end] = radii;
  const side = (sign: number) => {
    const upper = (x: number, y: number) => pt(on(a, first, x * sign, y));
    const lower = (x: number, y: number) => pt(on(b, second, x * sign, y));
    const elbow = (x: number, y: number) => pt(on(b, first, x * sign, y));
    const inside = turn * sign < 0;
    const sweep = turn > 0 ? 1 : 0;
    const inset = inside ? Math.min(58, r * Math.tan(Math.abs(turn) * Math.PI / 360)) : 0;
    const joint = inside ? 'Q' + elbow(r, -inset) + ' ' + lower(r, inset + 7) :
      'A' + r + ' ' + r + ' 0 0 ' + sweep + ' ' + lower(r, 0);
    const start = inside ? elbow(r, -inset - 7) : elbow(r, 0);
    const startLower = inside ? lower(r, inset + 7) : lower(r, 0);
    const width = leg ? 38 : 23;
    // Tight elbows need room for the forearm on the inside of a bend.
    const run = (leg ? B.thigh : B.upperArm) - inset - (inside ? 7 : 0);
    const high = [upper(top, 0), upper(width + 2, run * .18), upper(width, run * .31), upper(width - 3, run * .49)];
    const mid = leg ? [upper(35, run * .69), upper(31, run * .77), start] : [upper(21, run * .67), upper(18, run * .87), start];
    const low = leg ? [lower(26, inset + 36), lower(27, 65 + inset * .42), lower(22, 91)] : [lower(20, inset + 14), lower(19, 61 + inset * .36), lower(15, 86)];
    const cuff = [lower(end, leg ? 126 : 94), pt(on(c, second, sign * end, 0))];
    if (sign === -1) return 'M' + high[0] + 'C' + high.slice(1).join(' ') + 'C' + mid.join(' ') + joint + 'C' + low.join(' ') + 'Q' + cuff.join(' ');
    const back = inside ? 'Q' + elbow(r, -inset) + ' ' + start : 'A' + r + ' ' + r + ' 0 0 ' + (1 - sweep) + ' ' + start;
    return 'A' + end + ' ' + end + ' 0 0 0 ' + cuff[1] + 'Q' + cuff[0] + ' ' + low[2] + 'C' + low[1] + ' ' + low[0] + ' ' + startLower + back +
      'C' + mid[1] + ' ' + mid[0] + ' ' + high[3] + 'C' + high[2] + ' ' + high[1] + ' ' + high[0];
  };
  return side(-1) + side(1) + 'A' + top + ' ' + top + ' 0 0 0 ' + pt(on(a, first, -top, 0)) + 'Z';
}
