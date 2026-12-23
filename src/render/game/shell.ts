import { box, disc, mirror, poly, stroke, trace, type Ctx, type Pts } from './canvas';

/** What every boss piece is made of: outlined plates, rivets, hazard tape and cracks. */
export const INK = '#080b14';

/** A piece: dark outside line, body colour, its plates cut to the outline, then a light edge. */
export function shell(c: Ctx, outline: Pts, base: string, edge: string, plates: () => void): void {
  c.lineJoin = 'round';
  trace(c, outline); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  c.fillStyle = base; c.fill();
  c.save(); trace(c, outline); c.clip(); plates(); c.restore();
  trace(c, outline); c.lineWidth = 1.8; c.strokeStyle = edge; c.stroke();
}
export const rivets = (c: Ctx, at: Pts, r: number, colour: string) => { for (const [x, y] of at) { disc(c, x, y + 0.8, r, INK); disc(c, x, y, r * 0.8, colour); } };
export const twin = (pts: Pts): Pts => [...pts, ...mirror(pts)];
export function hazard(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  box(c, x, y, w, h, '#d9a441');
  for (let i = -h; i < w + h; i += 14) poly(c, [[x + i, y + h], [x + i + 7, y + h], [x + i + 7 + h, y], [x + i + h, y]], 1, '#231c1a');
  box(c, x, y, w, 1.6, 'rgba(255,240,190,.6)');
  c.restore();
}
/** Light through broken plates. The same every time, because the dice are fixed. */
export function cracks(c: Ctx, outline: Pts, seed: number, w: number, h: number): void {
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.save(); trace(c, outline); c.clip(); c.lineCap = 'round'; c.lineJoin = 'round';
  const lines: [number, number][][] = [];
  for (let i = 0; i < 7; i++) {
    let a = rnd() * 6.28, x = (rnd() - 0.5) * w * 0.7, y = (rnd() - 0.5) * h * 0.6;
    const line: [number, number][] = [[x, y]];
    for (let k = 0; k < 5; k++) { a += (rnd() - 0.5) * 1.9; const d = 7 + rnd() * 12; x += Math.cos(a) * d; y += Math.sin(a) * d; line.push([x, y]); }
    lines.push(line);
    disc(c, line[0]![0], line[0]![1], 4 + rnd() * 5, '#120c12');
  }
  for (const [width, colour] of [[8, 'rgba(255,80,30,.35)'], [3.6, '#ff7a33'], [1.4, '#ffe9b0']] as const) for (const line of lines) stroke(c, line, width, colour);
  c.restore();
}
