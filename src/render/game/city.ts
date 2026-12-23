import { FIELD_H } from '../../contracts/ids';
import { blob, BUILT, L, LIGHTS_TOP, LOOKS, OVERSCAN, PAINT_TOP, R, W, WALL, type LookName } from './skies';

export const lookNamed = (look: string): LookName => (look in LOOKS ? (look as LookName) : 'night');

/** The sky over the city, painted once. Quiet at the top, where the fighting is. `lights` holds only the windows, to be added when the city glows. */
export function paintCity(name: LookName, ratio: number): { readonly city: HTMLCanvasElement; readonly lights: HTMLCanvasElement } {
  const look = LOOKS[name], H = FIELD_H + OVERSCAN - PAINT_TOP;
  const canvas = document.createElement('canvas'), lamp = document.createElement('canvas');
  canvas.width = lamp.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio); lamp.height = Math.round((FIELD_H + OVERSCAN - LIGHTS_TOP) * ratio);
  const c = canvas.getContext('2d')!, l = lamp.getContext('2d')!;
  c.scale(ratio, ratio); c.translate(OVERSCAN, -PAINT_TOP); l.scale(ratio, ratio); l.translate(OVERSCAN, -LIGHTS_TOP);
  // A fixed sequence, so the city is the same every time.
  let seed = 41;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const sky = c.createLinearGradient(0, PAINT_TOP, 0, 900);
  for (const [at, colour] of look.sky) sky.addColorStop(at, colour);
  c.fillStyle = sky; c.fillRect(L, PAINT_TOP, W, H);
  for (const [x, y, r, colour] of look.haze) blob(c, x, y, r, colour);
  for (let i = 0; i < look.stars; i++) {
    const y = PAINT_TOP + rnd() * rnd() * 1000, big = rnd() < 0.12, x = L + rnd() * W;
    c.fillStyle = `rgba(${big ? '224,238,244' : '170,200,214'},${0.12 + rnd() * 0.4})`;
    c.fillRect(x, y, big ? 2 : 1.2, big ? 2 : 1.2);
  }
  look.scene(c, rnd);

  // The far side of the city, half lost in the air.
  c.fillStyle = look.rows[0][3]; c.globalAlpha = 0.42;
  for (let x = L; x < R;) { const w = 5 + rnd() * 9, h = 14 + rnd() * rnd() * 64; c.fillRect(x, 872 - h, w, h + 20); if (rnd() < 0.12) c.fillRect(x + w / 2, 872 - h - 12, 0.8, 12); x += w + (rnd() < 0.2 ? 3 : 0); }
  c.globalAlpha = 1;

  look.rows.forEach(([ground, low, high, colour, edge, window, lit], index) => {
    let x = L;
    // The rows stand closer together than they are written, down at the wall.
    const base = 912 - (912 - ground) * 0.7;
    while (x < R) {
      const w = 13 + rnd() * 21, h = (low + rnd() * rnd() * (high - low)) * BUILT, top = base - h;
      c.fillStyle = colour; c.fillRect(x, top, w, FIELD_H + OVERSCAN - top); l.clearRect(x, top, w, FIELD_H + OVERSCAN - top);
      c.fillStyle = edge; c.fillRect(x, top, w, 1.2);
      if (rnd() < 0.4) { c.fillStyle = colour; c.fillRect(x + w * 0.3, top - 6, w * 0.34, 6); }
      if (look.roof) { c.save(); c.translate(x, top); c.scale(BUILT, BUILT); look.roof(c, 0, 0, w / BUILT, rnd, index === 0); c.restore(); }
      if (rnd() < 0.34) {
        const mast = 7 + rnd() * 14;
        c.fillStyle = colour; c.fillRect(x + w * 0.5, top - mast, 1, mast);
        c.fillStyle = '#ff6a55'; c.fillRect(x + w * 0.5 - 0.7, top - mast - 1, 2, 2);
      }
      for (let wy = top + 4.5; wy < base + 16; wy += 5.4) for (let wx = x + 3; wx < x + w - 3.5; wx += 4.4) {
        const dice = rnd();
        if (dice < lit) { c.fillStyle = window; c.globalAlpha = 0.35 + rnd() * 0.65; c.fillRect(wx, wy, 1.8, 2.7); c.globalAlpha = 1; }
        // More people switch their lights on when the robot is winning.
        if (dice < lit * 3) { l.fillStyle = 'rgba(255,255,255,.22)'; l.fillRect(wx - 1.2, wy - 1.2, 4.2, 5.1); l.fillStyle = 'rgba(255,255,255,.95)'; l.fillRect(wx, wy, 1.8, 2.7); }
      }
      x += w + (rnd() < 0.3 ? 3 : 0);
    }
    if (index === 1) blob(c, 270, 900, 330, look.glow);
  });

  // The wall the robot stands on.
  const [high, mid, deep, line, mark] = look.wall, wall = c.createLinearGradient(0, WALL, 0, FIELD_H + OVERSCAN);
  wall.addColorStop(0, high); wall.addColorStop(0.25, mid); wall.addColorStop(1, deep);
  c.fillStyle = wall; c.fillRect(L, WALL, W, 90); l.clearRect(L, WALL, W, 90);
  c.fillStyle = line; c.fillRect(L, WALL, W, 2);
  c.fillStyle = 'rgba(4,8,14,.5)';
  for (let x = L; x < R; x += 32) c.fillRect(x, WALL + 2, 1.4, 70);
  c.fillStyle = mark;
  for (let x = L + 13; x < R; x += 32) c.fillRect(x, WALL + 7, 7, 2);
  return { city: canvas, lights: lamp };
}
