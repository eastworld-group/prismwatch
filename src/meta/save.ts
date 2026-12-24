import type { Save, Settings } from '../contracts';
import { clean, cleanSettings, newSave, record } from './validate';

export { clean, cleanSettings, newSave };
export interface Box { getItem(key: string): string | null; setItem(key: string, value: string): void }

const KEYS = ['prismwatch.v6.a', 'prismwatch.v6.b'] as const;
/** Newest first. Copied once and then left alone: an older game in another tab may still write here, and would throw away every item it does not know. */
const BEFORE = [['prismwatch.v5.a', 'prismwatch.v5.b'], ['prismwatch.v3.a', 'prismwatch.v3.b'], ['prismwatch.v2.a', 'prismwatch.v2.b']] as const;
const LEGACY = ['prismwatch.save.a', 'prismwatch.save.b'] as const;

function sum(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

export function pack(save: Save): string {
  const body = JSON.stringify(save);
  return `${sum(body)}.${body}`;
}

function decode(text: string | null): unknown {
  if (!text) return null;
  const dot = text.indexOf('.'), body = text.slice(dot + 1);
  if (dot < 1 || sum(body) !== text.slice(0, dot)) return null;
  try { return JSON.parse(body); } catch { return null; }
}

export const unpack = (text: string | null) => clean(decode(text));

export function toText(save: Save): string {
  const bytes = new TextEncoder().encode(pack(save));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function fromText(text: string): Save | null {
  try { return unpack(new TextDecoder().decode(Uint8Array.from(atob(text.trim()), c => c.charCodeAt(0)))); }
  catch { return null; }
}

function legacySettings(box: Box): Settings | null {
  let settings: Settings | null = null, revision = -1;
  for (const key of LEGACY) {
    const v = decode(box.getItem(key));
    if (!record(v) || v.version !== 1 || typeof v.revision !== 'number' || v.revision <= revision || !record(v.settings)) continue;
    revision = v.revision;
    settings = cleanSettings(v.settings);
  }
  return settings;
}

/** Unreadable storage might contain a newer copy. Never overwrite it until both reads succeed. */
export function readSave(box: Box, keys: readonly string[] = KEYS) {
  let save: Save | null = null, readable = true, empty = true;
  for (const key of keys) {
    try {
      const text = box.getItem(key);
      if (text !== null) empty = false;
      const found = unpack(text);
      if (found && (!save || found.revision > save.revision)) save = found;
    } catch { readable = false; }
  }
  return { save, readable, empty };
}

export function initialSave(box: Box) {
  const state = readSave(box);
  if (state.empty && state.readable) {
    let broken = false;
    for (const keys of BEFORE) {
      const before = readSave(box, keys);
      if (!before.readable || before.save) return { ...before, empty: before.readable };
      // Both copies are damaged: an even older one may still be whole.
      broken ||= !before.empty;
    }
    if (broken) return { ...state, empty: false };
    try {
      const settings = legacySettings(box);
      if (settings) return { ...state, save: { ...newSave(), settings } };
    } catch { return { ...state, readable: false }; }
  }
  return state;
}

export const loadSave = (box: Box): Save => initialSave(box).save ?? newSave();
export function storeSave(box: Box, save: Save): boolean {
  try { box.setItem(KEYS[save.revision % 2]!, pack(save)); return true; } catch { return false; }
}
