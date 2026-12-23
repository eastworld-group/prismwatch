// npx tsx tools/bots/insight.ts --players 24 --length 60 --speed 2 --out shots/insight.md
import { writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { SPEEDS, type Speed } from '../../src/contracts';
import { STAGES } from '../../src/data';
import type { Bot } from './play';
import { playCareers } from './pool';
import { insightReport } from './report';

const { values } = parseArgs({ options: {
  players: { type: 'string', default: '24' },
  length: { type: 'string', default: '60' },
  speed: { type: 'string', default: '2' },
  bot: { type: 'string', default: 'lazy' },
  'from-stage': { type: 'string', default: '1' },
  out: { type: 'string' },
} });
const players = Number(values.players), length = Number(values.length), fromStage = Number(values['from-stage']);
const speed = Number(values.speed) as Speed, bot = values.bot as Bot;
if (![players, length].every(n => Number.isSafeInteger(n) && n > 0) || !SPEEDS.includes(speed) ||
    !['human', 'lazy', 'random'].includes(bot) || !STAGES.some(s => s.id === fromStage)) {
  throw Error('Expected --players n --length n --speed 1|2|4 --bot lazy|random|human --from-stage 1–' + STAGES.length);
}
const careers = await playCareers(players, { length, bot, speed, fromStage });
for (const c of careers) if (c.error) throw Error('Player ' + c.player + ' failed. ' + c.error);
const markdown = insightReport(careers.map(c => c.samples), bot, speed, fromStage);
if (values.out) await writeFile(values.out, markdown);
else process.stdout.write(markdown);
