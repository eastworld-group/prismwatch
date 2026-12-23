// npm run bots -- --players 30 --length 90 --bot human --speed 2
import { writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { SPEEDS, type Speed } from '../../src/contracts';
import { careerReport } from './career';
import type { Bot } from './play';
import { playCareers } from './pool';

const { values } = parseArgs({ options: {
  stdout: { type: 'boolean' },
  speed: { type: 'string', default: '1' },
  players: { type: 'string', default: '30' },
  length: { type: 'string', default: '90' },
  bot: { type: 'string', default: 'lazy' },
} });
const players = Number(values.players), length = Number(values.length), bot = values.bot as Bot, speed = Number(values.speed) as Speed;
if (!SPEEDS.includes(speed) || !Number.isInteger(players) || !Number.isInteger(length) || players < 1 || length < 1 || !['human', 'lazy', 'random'].includes(bot)) throw Error('Expected --players n --length n --bot human|lazy|random --speed 1|2|4');

const results = await playCareers(players, { length, bot, speed });
const markdown = careerReport(results, bot, length, speed);
if (!values.stdout) await writeFile(new URL(`../../docs/reports/career-${bot}.md`, import.meta.url), markdown);
console.log(markdown);
if (results.some(r => r.error)) process.exitCode = 1;
