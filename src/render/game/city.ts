import type Phaser from 'phaser';
import { FIELD_H, FIELD_W } from '../../contracts/ids';

/** Extra picture on every side, so a shaking camera never shows the edge. */
export const OVERSCAN = 20;

/** The night over the last city, painted once. Quiet at the top, where the fighting is. */
export function paintCity(scene: Phaser.Scene, key: string, ratio: number): void {
  const canvas = document.createElement('canvas');
  const W = FIELD_W + OVERSCAN * 2, H = FIELD_H + OVERSCAN * 2;
  canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
  const c = canvas.getContext('2d')!;
  c.scale(ratio, ratio); c.translate(OVERSCAN, OVERSCAN);
  const L = -OVERSCAN, R = FIELD_W + OVERSCAN;
  // A fixed sequence, so the city is the same every time.
  let seed = 41;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const sky = c.createLinearGradient(0, L, 0, 900);
  for (const [at, colour] of [[0, '#050b16'], [0.45, '#081a26'], [0.78, '#12343f'], [0.93, '#2a5156'], [1, '#56665a']] as const) sky.addColorStop(at, colour);
  c.fillStyle = sky; c.fillRect(L, L, W, H);
  const cloud = (x: number, y: number, r: number, colour: string) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  cloud(110, 210, 300, 'rgba(64,52,120,.26)'); cloud(430, 90, 280, 'rgba(24,96,120,.24)'); cloud(400, 480, 260, 'rgba(70,44,96,.16)');

  // A dim ringed planet, low in contrast so it never hides an enemy.
  c.save(); c.translate(438, 176); c.rotate(-0.36);
  const ring = (from: number, to: number) => { c.strokeStyle = 'rgba(150,196,204,.13)'; c.lineWidth = 7; c.beginPath(); c.ellipse(0, 0, 92, 19, 0, from, to); c.stroke(); };
  ring(Math.PI, Math.PI * 2);
  const planet = c.createLinearGradient(-40, -40, 44, 40);
  planet.addColorStop(0, '#2b5563'); planet.addColorStop(0.55, '#163540'); planet.addColorStop(1, '#0a1c27');
  c.fillStyle = planet; c.beginPath(); c.arc(0, 0, 52, 0, Math.PI * 2); c.fill();
  ring(0, Math.PI);
  c.restore();

  for (let i = 0; i < 120; i++) {
    const y = L + rnd() * rnd() * 760, big = rnd() < 0.12, x = L + rnd() * W;
    c.fillStyle = `rgba(${big ? '214,236,240' : '160,196,204'},${0.12 + rnd() * 0.4})`;
    c.fillRect(x, y, big ? 2 : 1.2, big ? 2 : 1.2);
  }

  const row = (base: number, low: number, high: number, colour: string, edge: string, window: string, lit: number) => {
    let x = L;
    while (x < R) {
      const w = 24 + rnd() * 38, h = low + rnd() * rnd() * (high - low), top = base - h;
      c.fillStyle = colour; c.fillRect(x, top, w, H - top);
      c.fillStyle = edge; c.fillRect(x, top, w, 1.5);
      if (rnd() < 0.4) { c.fillStyle = colour; c.fillRect(x + w * 0.3, top - 12, w * 0.34, 12); }
      if (rnd() < 0.34) {
        const mast = 14 + rnd() * 26;
        c.fillStyle = colour; c.fillRect(x + w * 0.5, top - mast, 1.6, mast);
        c.fillStyle = '#ff6a55'; c.fillRect(x + w * 0.5 - 0.7, top - mast - 1, 3, 3);
      }
      for (let wy = top + 8; wy < base + 24; wy += 9) for (let wx = x + 5; wx < x + w - 6; wx += 7) if (rnd() < lit) {
        c.fillStyle = window; c.globalAlpha = 0.35 + rnd() * 0.65; c.fillRect(wx, wy, 3, 4.5); c.globalAlpha = 1;
      }
      x += w + (rnd() < 0.3 ? 5 : 0);
    }
  };
  row(860, 70, 215, '#143640', '#21505a', 'rgba(255,200,115,.2)', 0.16);
  row(880, 34, 135, '#0d2730', '#1f4a54', 'rgba(255,205,125,.5)', 0.22);
  cloud(270, 900, 330, 'rgba(255,170,96,.13)');
  row(905, 16, 58, '#081a22', '#1b414a', 'rgba(255,214,140,.85)', 0.26);

  // The wall the robot stands on.
  const wall = c.createLinearGradient(0, 918, 0, H);
  wall.addColorStop(0, '#22505a'); wall.addColorStop(0.25, '#143840'); wall.addColorStop(1, '#0a1e25');
  c.fillStyle = wall; c.fillRect(L, 918, W, H - 918);
  c.fillStyle = '#4d8c92'; c.fillRect(L, 918, W, 2.5);
  c.fillStyle = 'rgba(4,14,18,.55)';
  for (let x = L; x < R; x += 45) c.fillRect(x, 921, 2, 60);
  c.fillStyle = '#c99a55';
  for (let x = L + 18; x < R; x += 45) c.fillRect(x, 928, 10, 3);
  scene.textures.addCanvas(key, canvas);
}
