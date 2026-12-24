// Draws every boss with all marks of its attacks on top, to see whether they sit on the right part of the picture:
//   npx tsx tools/sprites/marks.mts OUT.png [boss-id ...]
// Red: tap. Yellow: slide, with its line. Blue: hold. White: order. A dashed ring is where the mark travels to.
import { spawnSync } from 'node:child_process';
import { BOSSES } from '../../src/data/bosses';

const [out, ...only] = process.argv.slice(2);
if (!out) throw new Error('Where to? npx tsx tools/sprites/marks.mts OUT.png');
const list = BOSSES.filter((b) => !only.length || only.includes(b.id)).map((b) => ({
  id: b.id, radius: b.radius,
  marks: [...b.attacks, ...b.second.attacks].map((a) => ({ id: a.id, marks: a.marks })),
}));
const run = spawnSync('python3', [new URL('./marks.py', import.meta.url).pathname.replace(/%20/g, ' '), out], { input: JSON.stringify(list), stdio: ['pipe', 'inherit', 'inherit'] });
process.exit(run.status ?? 1);
