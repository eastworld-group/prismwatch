// The skeleton of Rusty. Every picture is painted on these bones, so arms and legs keep their length, hands hold what they hold and feet share one ground.
// Run it to draw the bare figures and to check them: node rig.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const BONES = { head: 88, neck: 20, spine: 158, upperArm: 112, foreArm: 104, hand: 34, thigh: 158, shin: 156, foot: 74, ankle: 34, nearShoulder: 64, farShoulder: 50, nearHip: 30, farHip: 25 };
/** He is seen from a little to his right: the near side is on the left of the picture and he looks to the right. */
export const GROUND = { near: 690, far: 668 };

const rad = a => (a * Math.PI) / 180, B = BONES;
/** A point `d` away from `o`. Angle 0 is down, positive turns to the right of the picture. */
export const from = (o, a, d) => ({ x: o.x + Math.sin(rad(a)) * d, y: o.y + Math.cos(rad(a)) * d });
/** `x` along the direction `a` (0 = right), `y` across it. */
export const on = (o, a, x, y) => ({ x: o.x + Math.cos(rad(a)) * x - Math.sin(rad(a)) * y, y: o.y + Math.sin(rad(a)) * x + Math.cos(rad(a)) * y });
const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const angle = (p, q) => (Math.atan2(q.x - p.x, q.y - p.y) * 180) / Math.PI;

/** The joint between two bones. `bend` 1 or -1 is the side it points to. */
function joint(a, b, l1, l2, bend) {
  const d = Math.min(dist(a, b), (l1 + l2) * 0.995), k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), ux = (b.x - a.x) / dist(a, b), uy = (b.y - a.y) / dist(a, b);
  return { x: a.x + ux * k - uy * h * bend, y: a.y + uy * k + ux * h * bend };
}

/**
 * pelvis: its middle. lean: of the spine. turn: tilt of the shoulders. hips: tilt of the pelvis. look: tilt of the head.
 * feet: ankle points, and the angle of each sole. knees: the side each knee points to. hands: a point, or a grip of the weapon. elbows: the side they point to.
 */
export const POSES = {
  '1-scrap': { pelvis: [266, 350], lean: 2, turn: -5, hips: 5, look: -5, near: { ankle: [240, 656], sole: 0 }, far: { ankle: [326, 634], sole: 0 }, knees: [-1, -1], hands: ['hip', 'rear'], elbows: [1, 1], weapon: { kind: 'popgun', at: [420, 218], angle: -62 } },
  '2-missile': { pelvis: [258, 360], lean: 7, turn: 3, hips: 2, look: 2, near: { ankle: [168, 656], sole: 0 }, far: { ankle: [366, 634], sole: 0 }, knees: [-1, -1], hands: ['rear', 'front'], elbows: [1, 1], weapon: { kind: 'launcher', at: [214, 346], angle: -9 } },
  '3-iron': { pelvis: [266, 350], lean: 0, turn: -4, hips: 4, look: 0, near: { ankle: [212, 656], sole: 0 }, far: { ankle: [340, 634], sole: 0 }, knees: [-1, -1], hands: ['rear', 'front'], elbows: [1, 1], weapon: { kind: 'launcher', at: [222, 332], angle: -21 } },
  '4-rook': { pelvis: [272, 352], lean: 2, turn: -9, hips: 8, look: -8, near: { ankle: [222, 644], sole: 42 }, far: { ankle: [336, 532], sole: 26 }, knees: [-1, -1], hands: ['fist', 'rear'], elbows: [1, 1], fist: [142, 362], weapon: { kind: 'launcher', at: [436, 176], angle: -56 } },
  '5-juno': { pelvis: [232, 372], lean: 22, turn: 6, hips: -4, look: -9, near: { ankle: [58, 608], sole: 50 }, far: { ankle: [374, 634], sole: 0 }, knees: [-1, -1], hands: ['rear', 'front'], elbows: [1, 1], weapon: { kind: 'lance', at: [306, 262], angle: -9 } },
  '6-nix': { pelvis: [278, 380], lean: 5, turn: 5, hips: 0, look: 4, near: { ankle: [170, 656], sole: 0 }, far: { ankle: [398, 634], sole: 0 }, knees: [1, -1], hands: ['fist', 'other'], elbows: [1, 1], fist: [132, 380], other: [478, 226], weapon: { kind: 'blades' } },
  '8-wings': { pelvis: [272, 372], lean: 14, turn: -10, hips: 10, look: -12, near: { ankle: [150, 634], sole: 58 }, far: { ankle: [236, 600], sole: 56 }, knees: [-1, -1], hands: ['fist', 'rear'], elbows: [1, 1], fist: [168, 372], weapon: { kind: 'launcher', at: [454, 206], angle: -38 } },
};
/** Where hands go on a weapon, along its barrel from the rear grip. */
export const GRIPS = { popgun: { rear: [0, 0] }, launcher: { rear: [0, 0], front: [180, 6] }, lance: { rear: [0, 0], front: [138, 6] }, blades: {} };

/** All joints of a pose, in the picture. */
export function skeleton(name) {
  const p = POSES[name], pt = ([x, y]) => ({ x, y }), pelvis = pt(p.pelvis), up = 180 - p.lean, chest = from(pelvis, up, B.spine);
  const side = (o, tilt, d) => ({ x: o.x + Math.cos(rad(tilt)) * d, y: o.y + Math.sin(rad(tilt)) * d });
  const neck = from(chest, up, B.neck), head = from(neck, 180 - p.lean / 2 - p.look, B.head / 2);
  const w = p.weapon, grip = id => on(pt(w.at), w.angle, ...GRIPS[w.kind][id]);
  const near = { shoulder: side(chest, p.turn, -B.nearShoulder), hip: side(pelvis, p.hips, -B.nearHip) }, far = { shoulder: side(chest, p.turn, B.farShoulder), hip: side(pelvis, p.hips, B.farHip) };
  const hold = id => id === 'hip' ? { x: near.hip.x - 34, y: near.hip.y - 26 } : id === 'fist' ? pt(p.fist) : id === 'other' ? pt(p.other) : grip(id);
  [near, far].forEach((s, i) => {
    s.palm = hold(p.hands[i]); const reach = dist(s.shoulder, s.palm), along = angle(s.shoulder, s.palm);
    // The wrist lies between elbow and palm, so aim the arm at the palm with the hand as part of the forearm.
    s.elbow = joint(s.shoulder, s.palm, B.upperArm, B.foreArm + B.hand / 2, p.elbows[i]); s.wrist = from(s.elbow, angle(s.elbow, s.palm), B.foreArm); s.reach = reach / (B.upperArm + B.foreArm + B.hand / 2); s.along = along;
    const leg = i ? p.far : p.near; s.ankle = pt(leg.ankle); s.sole = leg.sole; s.knee = joint(s.hip, s.ankle, B.thigh, B.shin, p.knees[i]); s.step = dist(s.hip, s.ankle) / (B.thigh + B.shin);
    s.toe = on(s.ankle, leg.sole, B.foot * 0.72, B.ankle); s.heel = on(s.ankle, leg.sole, -B.foot * 0.28, B.ankle);
  });
  return { name, pose: p, pelvis, chest, neck, head, near, far, weapon: w };
}

/** What a body cannot do. An empty list means that the pose holds. */
export function faults(s) {
  const out = [], bad = (ok, text) => ok || out.push(text), near = (a, b, d) => Math.abs(a - b) <= d;
  for (const [id, a] of [['near', s.near], ['far', s.far]]) {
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

const n = x => +x.toFixed(1);
/** A limb as one closed shape along three joints, thick at `r[0]`, `r[1]` and `r[2]`, round at the joint. */
export function limb(a, b, c, r) {
  const off = (p, q, d) => { const l = dist(p, q) || 1; return { x: (-(q.y - p.y) / l) * d, y: ((q.x - p.x) / l) * d }; }, u = off(a, b, 1), v = off(b, c, 1), m = { x: u.x + v.x, y: u.y + v.y }, k = Math.hypot(m.x, m.y) || 1; m.x /= k; m.y /= k;
  const at = (p, o, d) => `${n(p.x + o.x * d)} ${n(p.y + o.y * d)}`, mid = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
  const g = mid(a, b, 0.45), h = mid(b, c, 0.4), rg = (r[0] + r[1]) / 1.85, rh = (r[1] + r[2]) / 1.85;
  return `M${at(a, u, r[0])}Q${at(g, u, rg)} ${at(b, m, r[1])}Q${at(h, v, rh)} ${at(c, v, r[2])}A${n(r[2])} ${n(r[2])} 0 0 0 ${at(c, v, -r[2])}Q${at(h, v, -rh)} ${at(b, m, -r[1])}Q${at(g, u, -rg)} ${at(a, u, -r[0])}A${n(r[0])} ${n(r[0])} 0 0 0 ${at(a, u, r[0])}Z`;
}

/** Only the bones and joints, to lay over a painting. */
export function drawBones(s) {
  return [s.near, s.far].map(a => `<path d="M${[a.shoulder, a.elbow, a.palm].map(q => `${n(q.x)} ${n(q.y)}`).join('L')}M${[a.hip, a.knee, a.ankle].map(q => `${n(q.x)} ${n(q.y)}`).join('L')}" fill="none" stroke="#ff6a3c" stroke-width="2.5"/>` + [a.shoulder, a.elbow, a.palm, a.hip, a.knee, a.ankle].map(q => `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="4.5" fill="#ffb42e"/>`).join('')).join('') + `<path d="M${n(s.pelvis.x)} ${n(s.pelvis.y)}L${n(s.neck.x)} ${n(s.neck.y)}" stroke="#ff6a3c" stroke-width="2.5"/>`;
}

/** The bare figure: far side dark, near side light, weapon and pack as simple boxes. */
export function mannequin(s) {
  const f = (d, c) => `<path d="${d}" fill="${c}"/>`, poly = (pts, c) => f('M' + pts.map(q => `${n(q.x)} ${n(q.y)}`).join('L') + 'Z', c);
  const foot = (a, c) => { const q = (x, y) => on(a.ankle, a.sole, x, y); return poly([q(-15, -10), q(14, -12), q(26, 8), q(50, 16), q(54, B.ankle), q(-20, B.ankle), q(-20, 10)], c); };
  const leg = (a, c) => f(limb(a.hip, a.knee, a.ankle, [33, 23, 14]), c) + foot(a, c), arm = (a, c) => f(limb(a.shoulder, a.elbow, a.wrist, [23, 17, 12]), c) + `<circle cx="${n(a.palm.x)}" cy="${n(a.palm.y)}" r="17" fill="${c}"/>`;
  const w = s.weapon, gun = w.at ? (() => { const o = { x: w.at[0], y: w.at[1] }, L = w.kind === 'popgun' ? 90 : w.kind === 'lance' ? 290 : 235, back = w.kind === 'popgun' ? 16 : 62, t = w.kind === 'popgun' ? 13 : w.kind === 'lance' ? 19 : 27, q = (x, y) => on(o, w.angle, x, y); return poly([q(-back, -t * 2 + 2), q(L, -t * 2 + 6), q(L, -2), q(-back, 2)], '#8fa8b0'); })() : [s.near.palm, s.far.palm].map(p => `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="78" fill="none" stroke="#8fa8b0" stroke-width="5" stroke-dasharray="60 103"/>`).join('');
  const lean = s.pose.lean, pack = poly([[-96, 16], [-42, 8], [-34, 150], [-90, 158]].map(([x, y]) => on(s.chest, lean * -1 + 0, x, y)).map(q => q), '#56707a');
  const torso = `M${n(s.near.shoulder.x - 6)} ${n(s.near.shoulder.y - 14)}Q${n(s.neck.x)} ${n(s.neck.y - 4)} ${n(s.far.shoulder.x + 4)} ${n(s.far.shoulder.y - 12)}Q${n(s.far.shoulder.x + 14)} ${n(s.far.shoulder.y + 60)} ${n(s.far.hip.x + 18)} ${n(s.far.hip.y - 30)}L${n(s.far.hip.x + 28)} ${n(s.far.hip.y + 14)}Q${n(s.pelvis.x)} ${n(s.pelvis.y + 44)} ${n(s.near.hip.x - 30)} ${n(s.near.hip.y + 14)}L${n(s.near.hip.x - 18)} ${n(s.near.hip.y - 34)}Q${n(s.near.shoulder.x - 16)} ${n(s.near.shoulder.y + 70)} ${n(s.near.shoulder.x - 6)} ${n(s.near.shoulder.y - 14)}Z`;
  const tilt = lean / 2 + s.pose.look, head = `<g transform="translate(${n(s.head.x)} ${n(s.head.y)}) rotate(${n(tilt)})"><rect x="-13" y="28" width="26" height="34" fill="#8d8371"/><ellipse rx="35" ry="${B.head / 2}" fill="#e9dcc0"/><path d="M-6 -12H36V8H-2Z" fill="#26383f"/></g>`;
  const bones = drawBones(s);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 720">${pack}${arm(s.far, '#8d8371')}${leg(s.far, '#a09581')}${f(torso, '#cfc3aa')}${leg(s.near, '#e2d6bb')}${head}${gun}${s.pose.hands[1] !== 'hip' ? `<circle cx="${n(s.far.palm.x)}" cy="${n(s.far.palm.y)}" r="17" fill="#8d8371"/>` : ''}${arm(s.near, '#f0e5cc')}${bones}</svg>`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let bad = 0;
  for (const name of Object.keys(POSES)) { const s = skeleton(name), f = faults(s); bad += f.length; console.log(name.padEnd(10), f.length ? f.join('; ') : 'holds'); if (process.argv[2]) writeFileSync(`${process.argv[2]}/${name}.svg`, mannequin(s)); }
  process.exitCode = bad ? 1 : 0;
}
