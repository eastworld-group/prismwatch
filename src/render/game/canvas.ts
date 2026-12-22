/** Small helpers for painting the atlas. Shapes are in units of `r`, so one outline serves every size. */

export type Ctx = CanvasRenderingContext2D;
export type Pts = readonly (readonly [number, number])[];

export const trace = (c: Ctx, pts: Pts, r = 1) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r)));
  c.closePath();
};
export const poly = (c: Ctx, pts: Pts, r: number, fill: string) => { trace(c, pts, r); c.fillStyle = fill; c.fill(); };
export const mirror = (pts: Pts): Pts => pts.map(([x, y]) => [-x, y] as const);
/** The same plate on both sides, lit from the left. */
export const both = (c: Ctx, pts: Pts, r: number, left: string, right: string) => { poly(c, pts, r, left); poly(c, mirror(pts), r, right); };
/** Draws the left half given, then its mirror image, as one closed outline. Points run from the top middle to the bottom middle. */
export const whole = (half: Pts): Pts => [...half, ...[...mirror(half)].reverse()];
export const radial = (c: Ctx, r: number, stops: readonly (readonly [number, string])[]) => {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  c.fillStyle = g;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
};
export const white = (a: number) => `rgba(255,255,255,${a})`;
export const disc = (c: Ctx, x: number, y: number, r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
export const box = (c: Ctx, x: number, y: number, w: number, h: number, fill: string) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
export const stroke = (c: Ctx, pts: Pts, width: number, colour: string, r = 1) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r)));
  c.lineWidth = width; c.strokeStyle = colour; c.stroke();
};

/** Glowing glass: a soft light, the colour, and a hot middle. */
export function eye(c: Ctx, x: number, y: number, rx: number, ry: number, colour: string, hot: string): void {
  c.save();
  c.shadowColor = colour; c.shadowBlur = rx * 3;
  c.fillStyle = colour;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.fill();
  c.restore();
  c.fillStyle = hot;
  c.beginPath(); c.ellipse(x, y, rx * 0.55, ry * 0.55, 0, 0, Math.PI * 2); c.fill();
}

export function gear(c: Ctx, r: number, teeth: number, fill: string, edge: string, hub: string): void {
  c.beginPath();
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2, far = i % 4 < 2 ? r : r * 0.82;
    c.lineTo(Math.cos(a) * far, Math.sin(a) * far);
  }
  c.closePath();
  c.fillStyle = fill; c.fill(); c.lineWidth = Math.max(1.2, r * 0.05); c.strokeStyle = edge; c.stroke();
  disc(c, 0, 0, r * 0.56, edge); disc(c, 0, 0, r * 0.5, fill); disc(c, 0, 0, r * 0.2, hub);
}

/** One picture to paint, `w` by `h` field units with the origin in the middle. */
export interface Spec<Name extends string = string> { name: Name; w: number; h: number; draw: (c: Ctx, scale: number) => void; scale?: number; inset?: number }
