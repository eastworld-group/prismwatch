import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import lock from '../../../tools/sprites/lock.json';
import { SPRITES } from './manifest';

type Place = { readonly sheet: string; readonly box: readonly number[] };
const built = lock as unknown as Readonly<Record<string, string | Place & { readonly scarf?: Place }>>, sheets = join(import.meta.dirname, 'sheets');

// After a merge the sheets can be of one version and the list of the other. Every figure would then be a scrap of its neighbours.
it('has the sheets the list was written for', () => {
  const files = readdirSync(sheets);
  expect(files.length).toBeGreaterThan(5);
  for (const file of files) expect(createHash('sha1').update(readFileSync(join(sheets, file))).digest('hex'), file).toBe(built[`sheet/${file.slice(0, -4)}`]);
  for (const [name, { sheet, box, scarf }] of Object.entries(SPRITES)) {
    const was = built[name] as Place & { readonly scarf?: Place };
    expect({ sheet, box, tail: scarf && { sheet: scarf.sheet, box: scarf.box } }, name).toEqual({ sheet: was.sheet, box: was.box, tail: was.scarf && { sheet: was.scarf.sheet, box: was.scarf.box } });
  }
});
