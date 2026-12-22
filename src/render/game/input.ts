import { FIELD_H, FIELD_W } from '../../contracts/ids';
import { TUNING } from '../../data/tuning';

type Send = (kind: 'start' | 'move' | 'end', x: number, y: number) => void;
interface Box { readonly left: number; readonly top: number; readonly width: number; readonly height: number }

/** Lowest point that can be aimed at. Closer to the gun a small slip of the thumb would swing the beam wildly. */
export const AIM_FLOOR = TUNING.gun.y - 60;

/** From a place on the page to whole field units. The field is the lowest 9:16 of the canvas; above it is only sky. */
export function toField(clientX: number, clientY: number, box: Box): { x: number; y: number } {
  const unit = (box.width || 1) / FIELD_W, { gun } = TUNING;
  let x = (clientX - box.left) / unit, y = FIELD_H - (box.top + box.height - clientY) / unit;
  // A finger in the sky points along the same line, so the beam still passes under it.
  if (y < 0) { x = gun.x + ((x - gun.x) * gun.y) / (gun.y - y); y = 0; }
  x = Math.round(x); y = Math.round(y);
  return { x: Math.min(FIELD_W, Math.max(0, x)), y: Math.min(AIM_FLOOR, Math.max(0, y)) };
}

const outside = (x: number, y: number, b: Box) => x < b.left || y < b.top || x > b.left + b.width || y > b.top + b.height;

/**
 * Follows one finger or the mouse on the canvas. Every start gets exactly one end, whatever ends it.
 * Moves are held until `flush`, once a frame, because some screens report several per frame.
 */
export class AimInput {
  private pointer: number | null = null;
  private x = 0;
  private y = 0;
  private moved = false;

  constructor(private readonly canvas: HTMLElement, private readonly send: Send) {
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', this.down);
    canvas.addEventListener('pointermove', this.move);
    canvas.addEventListener('pointerup', this.up);
    canvas.addEventListener('pointercancel', this.up);
    canvas.addEventListener('lostpointercapture', this.up);
    canvas.addEventListener('contextmenu', this.menu);
    document.addEventListener('visibilitychange', this.hidden);
    window.addEventListener('blur', this.end);
  }

  flush(): void {
    if (!this.moved || this.pointer === null) return;
    this.moved = false;
    this.send('move', this.x, this.y);
  }

  /** Ends the hold, if there is one. */
  readonly end = (): void => {
    if (this.pointer === null) return;
    this.flush();
    this.pointer = null;
    this.send('end', this.x, this.y);
  };

  destroy(): void {
    const { canvas } = this;
    this.pointer = null;
    canvas.removeEventListener('pointerdown', this.down);
    canvas.removeEventListener('pointermove', this.move);
    canvas.removeEventListener('pointerup', this.up);
    canvas.removeEventListener('pointercancel', this.up);
    canvas.removeEventListener('lostpointercapture', this.up);
    canvas.removeEventListener('contextmenu', this.menu);
    document.removeEventListener('visibilitychange', this.hidden);
    window.removeEventListener('blur', this.end);
  }

  private readonly down = (e: PointerEvent): void => {
    if (this.pointer !== null || e.button !== 0) return;
    this.pointer = e.pointerId;
    // Keeps the hold alive while the finger slides over a button of the menus above the canvas.
    try { this.canvas.setPointerCapture(e.pointerId); } catch { /* The finger is already gone. */ }
    const p = toField(e.clientX, e.clientY, this.canvas.getBoundingClientRect());
    this.x = p.x; this.y = p.y;
    this.moved = false;
    this.send('start', this.x, this.y);
  };

  private readonly move = (e: PointerEvent): void => {
    if (e.pointerId !== this.pointer) return;
    const { x, y } = this;
    if (this.place(e)) this.end();
    else if (x !== this.x || y !== this.y) this.moved = true;
  };

  private readonly up = (e: PointerEvent): void => { if (e.pointerId === this.pointer) this.end(); };
  private readonly hidden = (): void => { if (document.hidden) this.end(); };
  private readonly menu = (e: Event): void => e.preventDefault();

  /** Returns true if the finger has left the canvas. The aim then stays where it last was. */
  private place(e: PointerEvent): boolean {
    const box = this.canvas.getBoundingClientRect();
    if (outside(e.clientX, e.clientY, box)) return true;
    const p = toField(e.clientX, e.clientY, box);
    this.x = p.x; this.y = p.y;
    return false;
  }
}
