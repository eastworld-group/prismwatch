import type { SimEvent } from '../../contracts/events';
import type { Atlas } from './atlas';
import type { Effects } from './effects';
import type { Enemies, EnemyView } from './enemies';
import { RADIUS, SHAPES } from './drawEnemies';
import { AMBER, ICE, TINT, WHITE, type Layers } from './paint';

// The live pool has no protection radius. Use the normal canopy span until the break gives us one.
export const DOME = RADIUS.parasol * 4.5;

export function foeEffect(e: Extract<SimEvent, { kind: 'foe' }>, enemies: Enemies, fx: Effects, a: Atlas): void {
  const { x, y, toX, toY, radius } = e;
  switch (e.foe) {
    case 'keg': {
      const size = (radius || RADIUS.keg * 5) / 80;
      fx.pop(a.disc, x, y, 0.1, size, 0.36, 0xff5922, 0.85);
      fx.pop(a.ring, x, y, 0.2, size, 0.5, 0xffca47, 1, 0.32);
      fx.burst(x, y, 14, 480, 0.46, 5, AMBER);
      break;
    }
    case 'blinker':
      enemies.signal(e.foe, x, y, e.tick / 60);
      fx.pop(a.blinker0, x, y, 0.65, 0.15, 0.4, 0xf8bcff, 0.9);
      fx.pop(a.ring, x, y, 0.36, 0.04, 0.26, 0xe890ff, 1);
      fx.pop(a.ring, toX, toY, 0.02, 0.42, 0.42, ICE, 1);
      fx.burst(toX, toY, 5, 135, 0.32, 3, 0xc59bff);
      break;
    case 'carrier':
      enemies.signal(e.foe, x, y, e.tick / 60);
      fx.jet(x, y + RADIUS.carrier * 0.8, 8, 190, 0.4, 4, AMBER, Math.PI / 2, 0.85);
      fx.pop(a.smoke, x, y + RADIUS.carrier, 0.2, 1.25, 0.6, 0xffe8cb, 0.9);
      break;
    case 'parasol':
      fx.pop(a.canopy, x, y, (radius || DOME) / 80, 0.04, 0.55, 0x69ffef, 0.95);
      fx.shatter(x, y, 8, 230, 0.6, ICE);
      break;
  }
}

/** A broken umbrella snaps shut before the weight pulls it down. */
export class Folds {
  private readonly pieces = Array.from({ length: 12 }, () => ({ x: 0, y: 0, scale: 0, age: 1, turn: 0 }));
  private next = 0;

  clear(): void { for (const p of this.pieces) p.age = 1; }

  add(v: EnemyView, scale: number): void {
    const p = this.pieces[this.next]!;
    this.next = (this.next + 1) % this.pieces.length;
    p.x = v.x; p.y = v.y; p.turn = v.turn; p.age = 0; p.scale = scale;
  }

  draw(dt: number, a: Atlas, layers: Layers): void {
    for (const p of this.pieces) {
      if (p.age >= 1) continue;
      const t = p.age, shut = Math.min(1, t * 4);
      layers.ground.sprite(a.parasol1, p.x + 16 * t, p.y + 96 * t * t, p.scale * (1 - 0.78 * shut), p.scale * (1 + 0.2 * shut), p.turn + t * 1.7, WHITE, Math.min(1, 2 - 2 * t));
      p.age += dt / 0.56;
    }
  }
}

export function machineDeath(v: EnemyView, scale: number, fx: Effects, a: Atlas, layers: Layers, folds: Folds): boolean {
  const { x, y, size } = v;
  switch (SHAPES[v.shape]) {
    case 'keg':
      // A hot centre and two hoops inside the blast.
      fx.pop(a.shock, x, y, 0.06, size / 22, 0.34, 0xffed98, 1, 0.2);
      for (const side of [-1, 1]) fx.pop(a.ring, x, y + side * size, 0.12, 0.43, 0.32, AMBER, 1);
      break;
    case 'skipper':
      for (let i = 0; i < 3; i++) fx.pop(a.ring, x + i * 6, y - i * 15, 0.04, 0.23, 0.26, AMBER, 1, 0, layers.fx, 0, TINT, i * 0.06);
      fx.jet(x, y, 7, 220, 0.46, 4, AMBER, -1.2, 1.1);
      break;
    case 'blinker':
      fx.pop(a.swirl, x, y, 0.39, 0, 0.42, 0xe79afa, 1);
      fx.shatter(x, y, 6, 120, 0.55, ICE);
      break;
    case 'parasol':
      folds.add(v, scale);
      break;
    case 'lodestone':
      for (const side of [-1, 1]) {
        fx.pop(a.poleArc, x + side * size, y, 0.3, 1.1, 0.32, ICE, 1, 0.25, layers.fx, side * 1.1);
        fx.jet(x + side * size, y, 6, 270, 0.4, 4, ICE, side > 0 ? 0 : Math.PI, 1);
      }
      break;
    case 'carrier':
      for (const side of [-1, 1]) fx.pop(a.smoke, x + side * size, y - 8, 0.32, 1.7, 0.76, 0xe0e8ee, 1, 0.25, layers.ground, side);
      fx.scrap(x, y, 6, 170, 1);
      fx.jet(x, y, 10, 270, 0.5, 5, AMBER, Math.PI / 2, 1.6);
      break;
    default: return false;
  }
  return true;
}
