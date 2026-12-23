import type { Meta, Save } from '../../contracts';
import { createMeta } from '../../meta';
import { newSave, pack } from '../../meta/save';

/** The real rules over a save that lives in memory, for tests and pictures. */
export const fakeSave = (more: Partial<Save> = {}): Save => ({ ...newSave(), ...more });
export function fakeMeta(more: Partial<Save> = {}): Meta {
  const box = new Map([['prismwatch.v2.a', pack({ ...fakeSave(more), revision: 1 })]]);
  return createMeta({ getItem: (k) => box.get(k) ?? null, setItem: (k, v) => { box.set(k, v); } });
}
