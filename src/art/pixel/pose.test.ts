import { describe, expect, it } from 'vitest';
import { SPRITES } from './manifest';
import { mouth, pieces, posture, POSES, REST, trail, type Move } from './pose';

const rook = SPRITES['rusty/rook']!, looks = Object.entries(SPRITES).filter(([name]) => /^rusty\/[^@!]+$/.test(name)).map(([, s]) => s);
const now = (change: Partial<Move>): Move => ({ ...REST, calm: false, ...change });
const at = (move: Move) => ({ ...posture(rook, move) });
/** One second of moves of every kind. */
const all = Array.from({ length: 40 }, (_, i) => i / POSES).flatMap((time) => [{ time }, { time, since: time, force: 1.6 }, { time, since: 0, rapid: true }, { time, beam: true },
  { time, ready: true }, { time, leap: time, since: time, force: 2.8 }, { time, hurt: Math.exp(-7 * time) }, { time, cheer: 1 }, { time, slump: Math.min(1, time) }].map(now));

describe('how Rusty moves', () => {
  it('stands in at least four clear poses, each held for a moment', () => {
    const poses = Array.from({ length: 36 }, (_, i) => { const p = at(now({ time: i / POSES })); return `${p.lean} ${p.down} ${p.head}`; });
    expect(new Set(poses).size).toBeGreaterThanOrEqual(4);
    for (let i = 0; i < 36; i += 3) expect(new Set(poses.slice(i, i + 3)).size).toBe(1);
  });

  it('changes at most twelve times a second, apart from the start of a shot', () => {
    const step = 1 / POSES;
    for (const kind of [{}, { cheer: 1 }, { beam: true }, { ready: true }]) for (let i = 0; i < 40; i++) expect(at(now({ ...kind, time: i * step + 0.001 }))).toEqual(at(now({ ...kind, time: (i + 1) * step - 0.001 })));
  });

  it('is laid out in whole pixels, and closed from his crown to his soles', () => {
    for (const s of looks) for (const move of all) {
      const parts = pieces(s, move).filter((p) => p.w === s.box[2]);
      for (const p of parts) for (const n of [p.x, p.y, p.w, p.h, p.dx, p.dy]) expect(Number.isInteger(n)).toBe(true);
      parts.sort((a, b) => a.dy - b.dy);
      let low = parts[0]!.dy;
      for (const p of parts) { expect(p.dy).toBeLessThanOrEqual(low); low = Math.max(low, p.dy + p.h); }
      expect(low).toBe(s.box[3]! - s.pivot[1]! - posture(s, move).hop);
    }
  });

  it('keeps his boots on the ground unless he jumps', () => {
    for (const move of all) {
      const pose = posture(rook, move), boots = pieces(rook, move).filter((p) => p.y + p.h === rook.box[1]! + rook.box[3]!);
      for (const p of boots) expect(p.dy + p.h).toBe(rook.box[3]! - rook.pivot[1]! - pose.hop);
    }
  });

  it('lets the shot leave from the muzzle, wherever it goes', () => {
    for (const s of [rook, SPRITES['rusty/cosmo']!, SPRITES['rusty/plain-hive-swarm']!]) for (const move of all) {
      const [x, y] = s.muzzle as [number, number], m = mouth(s, move);
      // The piece that shows the muzzle, the one in front last.
      const p = pieces(s, move).filter((q) => q.w === s.box[2] && s.box[1]! + y >= q.y && s.box[1]! + y < q.y + q.h).at(-1)!;
      expect(m).toEqual({ x: p.dx + x + 0.5, y: p.dy + s.box[1]! + y - p.y + 0.5 });
    }
  });

  it('kicks back harder for heavy weapons, and is back after three steps', () => {
    const lean = (force: number, since: number) => at(now({ force, since })).lean, rest = at(now({})).lean, back = -rook.faces!;
    expect([0.8, 1.3, 1.6, 2].map((force) => lean(force, 0) * back)).toEqual([2, 3, 4, 5]);
    expect(lean(2, 0.1) * back).toBe(3);
    expect(lean(2, 0.22)).toBe(rest);
  });

  it('never freezes with fast weapons and beams', () => {
    for (const kind of [{ rapid: true, since: 0 }, { beam: true }]) expect(at(now(kind))).not.toEqual(at(now({ ...kind, time: 1 / POSES })));
  });

  it('jumps for joy, lands in a crouch and sinks down in defeat', () => {
    const won = Array.from({ length: 8 }, (_, i) => at(now({ cheer: 1, time: i / POSES })));
    expect(Math.max(...won.map((p) => p.hop))).toBeGreaterThan(10);
    expect(won.at(-1)).toMatchObject({ hop: 0, down: 3 });
    expect(at(now({ leap: 0.2 })).hop).toBeGreaterThan(7);
    expect(at(now({ leap: 0.45 }))).toMatchObject({ hop: 0, down: 4 });
    expect(at(now({ slump: 1 })).down).toBeGreaterThan(6);
  });

  it('stays still for players who asked for less movement', () => {
    const quiet = JSON.stringify(pieces(rook, { ...REST }));
    for (const move of all) if (!move.slump) expect(JSON.stringify(pieces(rook, { ...move, calm: true }))).toBe(quiet);
    let dots = 0;
    for (const move of all) trail(rook, { ...move, calm: true }, 1, () => dots++);
    expect(dots).toBe(0);
  });

  it('writes into the same pieces again', () => {
    const out = pieces(rook, now({})), first = out[0];
    expect(pieces(rook, now({ time: 1 }), 1, out)).toBe(out);
    expect(out[0]).toBe(first);
  });
});
