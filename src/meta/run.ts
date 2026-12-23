import type { Command, Outfit, RunConfig } from '../contracts';
import type { Box } from './save';

// Vite gives the production bundle a content-hashed filename.
export const RUN_BUILD = import.meta.url.split('/').pop()!;
const KEY = 'prismwatch.run';

export interface StoredRun {
  readonly build: string;
  readonly config: RunConfig;
  readonly commands: readonly Command[];
  readonly tick: number;
  readonly wave: number;
  readonly hash: number;
  /** What the robot looked like when the run began. */
  readonly outfit?: Outfit;
}

function sum(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

export function storeRun(box: Box, run: StoredRun): boolean {
  try {
    // Only aim is frequent. Its sequence number is its position in the log.
    const commands = run.commands.map((c, i) => c.kind === 'aim' && c.seq === i ? [c.tick, c.x, c.y] : c);
    const body = JSON.stringify({ ...run, commands });
    box.setItem(KEY, `${sum(body)}.${body}`);
    return true;
  } catch { return false; }
}

function validCommand(c: Command) {
  switch (c.kind) {
    case 'aim': return Number.isSafeInteger(c.x) && Number.isSafeInteger(c.y);
    case 'speed': return c.speed === 1 || c.speed === 2 || c.speed === 4;
    case 'auto-aim': return typeof c.enabled === 'boolean';
    case 'pick': case 'ban': return typeof c.card === 'string';
    case 'focus': return c.weapon === null || typeof c.weapon === 'string';
    case 'skill': return (c.x === undefined && c.y === undefined) || (Number.isSafeInteger(c.x) && Number.isSafeInteger(c.y));
    case 'draw': case 'fire': case 'lower': case 'reroll': case 'skip': return true;
    default: return false;
  }
}

export function loadRun(box: Box): StoredRun | null {
  try {
    const text = box.getItem(KEY);
    if (!text) return null;
    const dot = text.indexOf('.'), body = text.slice(dot + 1);
    if (dot < 1 || sum(body) !== text.slice(0, dot)) return null;
    const run = JSON.parse(body) as StoredRun;
    const { config, tick, wave, hash } = run;
    if (run.build !== RUN_BUILD || !Number.isSafeInteger(tick) || tick < 0 ||
        !Number.isSafeInteger(wave) || wave < 1 || hash !== (hash >>> 0) ||
        !Number.isSafeInteger(config.seed) || !Number.isSafeInteger(config.stage) ||
        typeof config.robot !== 'string' || typeof config.endless !== 'boolean' ||
        !Number.isSafeInteger(config.robotLevel) || !Number.isSafeInteger(config.ascension) ||
        !Array.isArray(config.loadout) || !config.loadout.length || !Array.isArray(config.effects) ||
        !Array.isArray(config.turrets) || !Array.isArray(run.commands)) return null;

    const commands: Command[] = [];
    let last = 0, lastSeq = -1;
    for (const entry of run.commands) {
      if (Array.isArray(entry) && entry.length !== 3) return null;
      // Match Session's property order too. The hash includes pending commands as JSON.
      const c: Command = Array.isArray(entry)
        ? { kind: 'aim', x: entry[1], y: entry[2], tick: entry[0], seq: commands.length }
        : entry;
      if (!validCommand(c) || !Number.isSafeInteger(c.seq) || c.seq <= lastSeq || !Number.isSafeInteger(c.tick) ||
          c.tick < last || c.tick > tick) return null;
      commands.push(c);
      last = c.tick;
      lastSeq = c.seq;
    }
    return { ...run, commands };
  } catch { return null; }
}

export function clearRun(box: Box): void {
  try { box.setItem(KEY, ''); } catch { /* Storage unavailable. */ }
}
