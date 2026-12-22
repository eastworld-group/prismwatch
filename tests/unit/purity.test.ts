import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const eslint = new ESLint();
const problems = async (code: string) => {
  const [result] = await eslint.lintText(code, { filePath: 'src/sim/core/probe.ts' });
  return (result?.messages ?? []).filter((m) => m.message.includes('must stay pure'));
};

const blocked = [
  'export const a = Math.random();',
  'export const a = Math.sin(1);',
  'export const a = Math.expm1(1) + Math.tanh(1);',
  "export const a = Math['pow'](2, 3);",
  'export const { random } = Math;',
  'export const M = Math;',
  'export const a = 2 ** 0.5;',
  'export let a = 2; a **= 1.1;',
  'export const a = Date.now();',
  'export const a = globalThis.performance.now();',
  'export const a = new Image();',
  "import Phaser from 'phaser'; export default Phaser;",
  "export const a = import('phaser');",
  "import { performance } from 'node:perf_hooks'; export default performance;",
  "import * as r from '../../render'; export default r;",
  "import { FixedClock } from '../../render/clock'; export default FixedClock;",
];

describe('the simulation stays pure', () => {
  for (const code of blocked) it(`blocks: ${code}`, async () => expect(await problems(code)).not.toEqual([]));
  it('allows exact maths and imports from contracts and data', async () => {
    expect(await problems("import { FIELD_W } from '../../contracts/ids'; import x from '../../data/start'; export const a = Math.floor(Math.sqrt(FIELD_W)) * 1.1 + x;")).toEqual([]);
  });
});
