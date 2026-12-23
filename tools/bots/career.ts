import type { CreateSim, Meta, MetaAction, PartSlot, PathId, Speed } from '../../src/contracts';
import { PATHS, PATH_AT, STAGES } from '../../src/data';
import { createMeta } from '../../src/meta';
import { simulate, type Bot } from './play';

export interface Run { readonly stage: number; readonly robotLevel: number; readonly won: boolean; readonly wave: number; readonly coins: number; readonly bought: number; readonly power: number; readonly best: boolean }
export interface Career { readonly player: number; readonly slugs: { fired: number; hit: number }; readonly path: PathId; readonly forks: Forks; readonly runs: Run[]; pathAt?: number; readonly wins: Record<number, number>; dry: number; error?: string }

const slots: readonly PartSlot[] = ['barrel', 'loader', 'plating', 'generator', 'optics', 'toolkit'];

/** A colour that suits the path, for every run after the first chapter. */
const COLOURS = { missile: 'blast', laser: 'fire', blade: 'force' } as const;

type Forks = readonly [0 | 1, 0 | 1, 0 | 1];

export function spend(meta: Meta, path: PathId, forks: Forks): number {
  let bought = 0;
  for (const crate of ['salvage', 'prime'] as const) while (meta.openCrate(crate));
  if (meta.info.features.colour && !meta.save.colour) meta.act({ kind: 'colour', family: COLOURS[path] });
  meta.act({ kind: 'merge-all' });
  meta.act({ kind: 'wear-best' });
  for (;;) {
    const { info, save } = meta, now = info.power;
    if (!save.path && !info.paths.find(p => p.id === path)!.blocked) {
      if (!meta.act({ kind: 'open-path', path })) throw Error('Rejected first path');
      bought++;
      continue;
    }
    // Open a second path for a side weapon, then go back to the chosen one.
    if (info.slots.some(s => s.kind === 'side' && !s.opensAt && !s.weapon)) {
      const other = info.paths.find(p => !p.blocked);
      if (other) {
        if (!meta.act({ kind: 'open-path', path: other.id }) || !meta.act({ kind: 'pick-path', path })) throw Error('Rejected side path');
        bought++;
        continue;
      }
    }
    const options: { action: MetaAction; score: number }[] = [];
    const add = (action: MetaAction, cost: number | null) => {
      if (cost === null || cost > save.coins) return;
      const after = info.powerAfter(action);
      if (after !== null) options.push({ action, score: (after - now) / cost });
    };
    add({ kind: 'level-robot' }, info.robot.cost);
    for (const slot of slots) add({ kind: 'level-part', slot }, info.parts[slot].cost);
    for (const { weapon } of info.slots) if (weapon) add({ kind: 'level-weapon', weapon }, info.weaponCost(weapon));
    if (info.features.turrets) {
      const empty = info.pads.findIndex(p => p.opensAt === null && !p.turret);
      const stored = info.turrets.find(t => t.level && t.pad === null);
      if (empty >= 0 && stored) {
        if (!meta.act({ kind: 'place', pad: empty, turret: stored.id })) throw Error('Rejected placement');
        continue;
      }
      for (const { id, level, cost, pad } of info.turrets) {
        if (!level && empty >= 0) add({ kind: 'buy-turret', turret: id }, cost);
        if (pad !== null && !info.pads[pad]!.opensAt) add({ kind: 'level-turret', turret: id }, cost);
      }
    }
    const best = options.sort((a, b) => b.score - a.score)[0];
    if (!best) return bought;
    if (!meta.act(best.action)) throw Error('Rejected purchase ' + JSON.stringify(best.action));
    bought++;
    if (best.action.kind === 'level-robot') {
      for (const index of [0, 1, 2] as const) {
        if (meta.save.paths[path] === PATH_AT.forks[index] && !meta.act({ kind: 'fork', path, index, option: forks[index] })) throw Error('Rejected fork');
      }
    }
  }
}

export function career(createSim: CreateSim, player: number, length: number, bot: Bot, speed: Speed = 1, slugs = { fired: 0, hit: 0 }): Career {
  const box = new Map<string, string>(), meta = createMeta({ getItem: (k) => box.get(k) ?? null, setItem: (k, v) => { box.set(k, v); } });
  // Alternate robots within a path, then rotate the two later choices across each group of six.
  const path = PATHS[(player - 1) % PATHS.length]!.id;
  const group = Math.floor((player - 1) / (2 * PATHS.length));
  const forks: Forks = [player % 2 ? 0 : 1, (player + group) % 2 ? 0 : 1, (player + Math.floor(group / 2)) % 2 ? 0 : 1];
  const c: Career = { player, path, forks, slugs, runs: [], wins: {}, dry: 0 };
  let dry = 0;
  try {
    for (let i = 1; i <= length && !c.wins[STAGES.length]; i++) {
      const stage = meta.info.stages.filter(s => s.open).at(-1)!.id;
      const result = simulate(createSim, bot, meta.runConfig({ seed: player * 1000 + i, stage, endless: false }), speed);
      const { coins, newBest } = meta.finish(result), bought = spend(meta, path, forks);
      c.runs.push({ stage, robotLevel: result.config.robotLevel, won: result.won, wave: result.wavesCleared + Number(!result.won), coins, bought, power: meta.info.power, best: newBest || result.won });
      dry = newBest || result.won ? 0 : dry + 1;
      c.dry = Math.max(c.dry, dry);
      if (result.won) c.wins[stage] ??= i;
      if (meta.save.paths[path]) c.pathAt ??= i;
    }
  } catch (error) { c.error = error instanceof Error ? error.stack : String(error); }
  return c;
}

const span = (list: readonly (number | undefined)[]) => {
  const a = list.filter((n) => n !== undefined).sort((x, y) => x - y);
  return a.length ? `${a[0]} / ${a[Math.floor(a.length / 2)]} / ${a.at(-1)}` : 'never';
};

export function careerReport(all: readonly Career[], bot: Bot, length: number, speed: Speed): string {
  const ok = all.filter(c => !c.error), column = (pick: (r: Run) => number, i: number) => span(ok.map(c => c.runs[i] && pick(c.runs[i])));
  const fired = ok.reduce((n, c) => n + c.slugs.fired, 0), hit = ok.reduce((n, c) => n + c.slugs.hit, 0);
  const campaign = (group: Career[]) => {
    const wins = group.flatMap(c => c.wins[STAGES.length] ?? []);
    if (!wins.length) return `0 of ${group.length}`;
    const average = wins.reduce((sum, run) => sum + run, 0) / wins.length;
    return `${wins.length} of ${group.length}, in run ${span(wins)} (mean ${average.toFixed(1)})`;
  };
  const lines = [
    `# Simulated careers: ${all.length} players, up to ${length} runs, "${bot}" at x${speed}`, '',
    'Every player starts with an empty save, plays the newest stage, and buys what gives the most power for a coin. A third of them takes each path. Three numbers are lowest / middle / highest.', '',
    '| | |', '|---|---|',
    `| Wave reached in the first run | ${column(r => r.wave, 0)} |`,
    `| Slugs hitting at least one enemy | ${hit} of ${fired} (${fired ? (100 * hit / fired).toFixed(1) + '%' : 'n/a'}) |`,
    `| Path chosen after run | ${span(ok.map(c => c.pathAt))} |`,
    `| Stage 1 won in run | ${span(ok.map(c => c.wins[1]))} |`,
    `| Runs among the first 10 with nothing to buy after | ${ok.reduce((n, c) => n + c.runs.slice(0, 10).filter(r => !r.bought).length, 0)} of ${ok.reduce((n, c) => n + Math.min(10, c.runs.length), 0)} |`,
    `| Campaign beaten | ${campaign(ok)} |`,
    ...PATHS.map(p => `| ... on the ${p.name} path | ${campaign(ok.filter(c => c.path === p.id))} |`),
    ...PATHS.flatMap(p => p.robots.map((robot, index) => {
      const group = ok.filter(c => c.path === p.id && c.forks[0] === index);
      return `| ... ${p.name} / ${robot} | ${campaign(group)} |`;
    })),
    ...PATHS.flatMap(p => p.forks.slice(1).map(({ title, level, options }, index) => {
      const players = ok.filter(c => c.path === p.id && c.runs.some(r => r.robotLevel >= level));
      const choice = (i: 0 | 1) => `${options[i].name} ${campaign(players.filter(c => c.forks[index + 1] === i))}`;
      return `| ${p.name} · ${title} | ${choice(0)} vs ${choice(1)} |`;
    })),
    `| Longest streak without a new best | ${span(ok.map(c => c.dry))} |`, '',
    '| Run | Stage | Wave reached | Coins | Upgrades bought | Power after |', '|---:|---|---|---|---|---|',
    ...Array.from({ length }, (_, i) => i).filter(i => i < 12 || i % 5 === 4).map(i => `| ${i + 1} | ${column(r => r.stage, i)} | ${column(r => r.wave, i)} | ${column(r => r.coins, i)} | ${column(r => r.bought, i)} | ${column(r => r.power, i)} |`), '',
    '| Stage | Reached | Won | Attempts to win |', '|---:|---:|---:|---|',
    ...STAGES.map(({ id }) => `| ${id} | ${ok.filter(c => c.runs.some(r => r.stage === id)).length} | ${ok.filter(c => c.wins[id]).length} | ${span(ok.filter(c => c.wins[id]).map(c => c.runs.filter(r => r.stage === id).length))} |`), '',
    ...all.filter(c => c.error).map(c => `- Player ${c.player} stopped: ${c.error}`),
  ];
  return lines.join('\n') + '\n';
}
