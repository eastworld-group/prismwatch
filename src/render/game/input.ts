import { FIELD_H, FIELD_W } from '../../contracts/ids';
import { TUNING } from '../../data/tuning';
import { AIM_LIMIT, angleTo } from './aim';
import { clamp } from './paint';

interface Box { readonly left: number; readonly top: number; readonly width: number; readonly height: number }

/** A slide across the whole width turns the gun this far, at speed 1. */
const SWEEP = (150 * Math.PI) / 180;
/** How far from the gun the point lies that is sent. Far enough that whole units still give a fine angle. */
const REACH = 700;
/** A touch is a tap if it is over this soon and moves less than this many pixels. */
const TAP_MS = 250, TAP_PX = 8;
/** Arrow keys, in radians a second. */
const KEY_TURN = 1.9;
/** After this long without a move, the gun may have been turned by something else, so a slide starts from where it is now. */
const REST_MS = 300;

/** From a place on the page to field units. The field is the lowest 9:16 of the canvas; above it is only sky. */
export function toField(clientX: number, clientY: number, box: Box): { x: number; y: number } {
  const unit = (box.width || 1) / FIELD_W;
  return { x: (clientX - box.left) / unit, y: FIELD_H - (box.top + box.height - clientY) / unit };
}

/** The point that is sent for an angle from straight up. */
export const pointAt = (angle: number): { x: number; y: number } => ({ x: Math.round(TUNING.gun.x + Math.sin(angle) * REACH), y: Math.round(TUNING.gun.y - Math.cos(angle) * REACH) });

export interface AimHooks {
  /** Where the gun points now, in radians from straight up. */
  angle(): number;
  /** The player's setting, 0.5 to 2. */
  speed(): number;
  send(x: number, y: number): void;
}

/**
 * Turns the gun. Nothing is held: a slide turns it from where it is, like a dial, and it stays when the thumb lifts.
 * A tap points straight at a spot. The mouse points with its button up. Arrow keys turn too.
 */
export class AimInput {
  private pointer: number | null = null;
  private from = { x: 0, y: 0, at: 0 };
  private x = 0;
  private sliding = false;
  /** The angle asked for, and whether it still has to be sent. */
  private want = 0;
  private changed = false;
  private movedAt = -Infinity;
  private readonly keys = new Set<string>();

  constructor(private readonly canvas: HTMLElement, private readonly hooks: AimHooks) {
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', this.down);
    canvas.addEventListener('pointermove', this.move);
    canvas.addEventListener('pointerup', this.up);
    canvas.addEventListener('pointercancel', this.drop);
    canvas.addEventListener('lostpointercapture', this.drop);
    canvas.addEventListener('contextmenu', this.menu);
    window.addEventListener('keydown', this.keyDown);
    window.addEventListener('keyup', this.keyUp);
    window.addEventListener('blur', this.release);
  }

  /** Once a frame: some screens report several moves in one. */
  flush(seconds: number): void {
    const turn = (this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('ArrowLeft') ? 1 : 0);
    if (turn) this.turnBy(turn * KEY_TURN * Math.min(seconds, 0.05));
    if (!this.changed) return;
    this.changed = false;
    const p = pointAt(this.want);
    this.hooks.send(p.x, p.y);
  }

  /** Forgets the thumb, the keys and the angle. The gun stays where it is, and the next slide starts from there. */
  readonly release = (): void => { this.pointer = null; this.changed = false; this.movedAt = -Infinity; this.keys.clear(); };

  destroy(): void {
    const { canvas } = this;
    this.release();
    canvas.removeEventListener('pointerdown', this.down);
    canvas.removeEventListener('pointermove', this.move);
    canvas.removeEventListener('pointerup', this.up);
    canvas.removeEventListener('pointercancel', this.drop);
    canvas.removeEventListener('lostpointercapture', this.drop);
    canvas.removeEventListener('contextmenu', this.menu);
    window.removeEventListener('keydown', this.keyDown);
    window.removeEventListener('keyup', this.keyUp);
    window.removeEventListener('blur', this.release);
  }

  private turnBy(angle: number): void {
    const now = performance.now();
    if (now - this.movedAt > REST_MS) this.want = this.hooks.angle();
    this.movedAt = now;
    this.want = clamp(this.want + angle * this.hooks.speed(), -AIM_LIMIT, AIM_LIMIT);
    this.changed = true;
  }

  private pointTo(e: PointerEvent): void {
    const p = toField(e.clientX, e.clientY, this.canvas.getBoundingClientRect());
    this.want = angleTo(p.x, p.y);
    this.movedAt = performance.now();
    this.changed = true;
  }

  private readonly down = (e: PointerEvent): void => {
    if (this.pointer !== null || e.button !== 0) return;
    this.pointer = e.pointerId;
    // Keeps the slide alive while the thumb passes over a button of the menus above the canvas.
    try { this.canvas.setPointerCapture(e.pointerId); } catch { /* The finger is already gone. */ }
    this.from = { x: e.clientX, y: e.clientY, at: performance.now() };
    this.x = e.clientX;
    this.sliding = false;
  };

  private readonly move = (e: PointerEvent): void => {
    if (this.pointer === null && e.pointerType === 'mouse' && e.buttons === 0) { this.pointTo(e); return; }
    if (e.pointerId !== this.pointer) return;
    if (!this.sliding) {
      if (Math.hypot(e.clientX - this.from.x, e.clientY - this.from.y) < TAP_PX) return;
      this.sliding = true;
    }
    const dx = e.clientX - this.x;
    this.x = e.clientX;
    if (dx) this.turnBy((dx / (this.canvas.getBoundingClientRect().width || 1)) * SWEEP);
  };

  private readonly up = (e: PointerEvent): void => {
    if (e.pointerId !== this.pointer) return;
    // A quick flick can end somewhere no move was reported for.
    this.move(e);
    this.pointer = null;
    if (!this.sliding && performance.now() - this.from.at < TAP_MS) this.pointTo(e);
  };

  private readonly drop = (e: PointerEvent): void => { if (e.pointerId === this.pointer) this.pointer = null; };
  private readonly menu = (e: Event): void => e.preventDefault();
  private readonly keyDown = (e: KeyboardEvent): void => {
    // The arrows also move the sliders in the settings.
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !(e.target instanceof HTMLInputElement)) this.keys.add(e.key);
  };
  private readonly keyUp = (e: KeyboardEvent): void => { this.keys.delete(e.key); };
}
