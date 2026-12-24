// Draws every boss with all marks of its attacks on top, to see whether they sit on the right part of the picture:
//   npx tsx tools/sprites/marks.mts OUT.png [--small] [boss-id ...]
// --small shows what a small boss does: its first attack, at its own size, on its own picture.
// Red: tap. Yellow: slide, with its line. Blue: hold. White: order. A dashed ring is where the mark travels to.
import { spawnSync } from 'node:child_process';
import { BOSS, BOSSES, bossFor, movesOf } from '../../src/data/bosses';
import { REMATCHES } from '../../src/data/skyBosses';

const small = process.argv.includes('--small'), [out, ...only] = process.argv.slice(2).filter((a) => a !== '--small');
if (!out) throw new Error('Where to? npx tsx tools/sprites/marks.mts OUT.png');
const again = Object.entries(REMATCHES).map(([stage, { id }]) => ({ def: bossFor(Number(stage), id), title: `${id} (${stage})` }));
const list = [...BOSSES.map((def) => ({ def, title: def.id })), ...(small ? [] : again)].filter(({ def }) => !only.length || only.includes(def.id)).map(({ def, title }) => ({
  id: def.id, title, size: small ? BOSS.miniSize : 1,
  marks: (small ? def.attacks.slice(0, 1) : movesOf(def)).map((a) => ({ id: a.id, marks: a.marks })),
}));
const run = spawnSync('python3', [new URL('./marks.py', import.meta.url).pathname.replace(/%20/g, ' '), out], { input: JSON.stringify(list), stdio: ['pipe', 'inherit', 'inherit'] });
process.exit(run.status ?? 1);
