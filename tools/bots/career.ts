import type { CreateSim, Meta, MetaAction, PartSlot, PathId, Speed } from '../../src/contracts';
import { PATHS, PATH_AT, STAGES } from '../../src/data';
import { createMeta } from '../../src/meta';
import { simulate, type Bot } from './play';

export interface Run { readonly stage: number; readonly won: boolean; readonly wave: number; readonly coins: number; readonly bought: number; readonly power: number; readonly best: boolean }
export interface Career { readonly player: number; readonly slugs: { fired: number; hit: number }; readonly path: PathId; readonly runs: Run[]; pathAt?: number; readonly wins: Record<number, number>; dry: number; error?: string }

const slots: readonly PartSlot[] = ['barrel', 'loader', 'plating', 'generator', 'optics', 'toolkit'];

/** Opens and merges everything, then buys what gives the most power for a coin. The robot's own level counts double, because it opens things. */
export function spend(meta: Meta, path: PathId): number {
  let bought = 0;
  for (const crate of ['salvage', 'prime'] as const) while (meta.openCrate(crate));
  meta.act({ kind: 'merge-all' });
  meta.act({ kind: 'wear-best' });
  if (!meta.save.paths[path]) meta.act({ kind: 'open-path', path });
  // A side slot carries a weapon from another path, so open the others once there is one.
  else if (meta.save.paths[path]! >= PATH_AT.sides[0]) for (const other of PATHS) {
    if (meta.save.paths[other.id] || !meta.act({ kind: 'open-path', path: other.id })) continue;
    bought++;
    meta.act({ kind: 'pick-robot', robot: PATHS.find(p => p.id === path)!.robots[0] });
  }
  for (;;) {
    const { info } = meta, now = info.power;
    const options: { action: MetaAction; score: number }[] = [];
    const add = (action: MetaAction, cost: number | null, weight = 1) => {
      const after = cost !== null && cost <= meta.save.coins ? info.powerAfter(action) : null;
      if (after !== null) options.push({ action, score: ((after - now) / now + 0.002) * weight / cost! });
    };
    add({ kind: 'level-robot' }, info.robot.cost, 2);
    for (const slot of slots) add({ kind: 'level-part', slot }, info.parts[slot].cost);
    for (const { weapon } of info.slots) if (weapon) add({ kind: 'level-weapon', weapon }, info.weaponCost(weapon));
    const best = options.sort((a, b) => b.score - a.score)[0];
    if (!best) return bought;
    if (!meta.act(best.action)) throw Error('Rejected purchase ' + JSON.stringify(best.action));
    bought++;
  }
}

export function career(createSim: CreateSim, player: number, length: number, bot: Bot, speed: Speed = 1, slugs = { fired: 0, hit: 0 }): Career {
  const box = new Map<string, string>(), meta = createMeta({ getItem: (k) => box.get(k) ?? null, setItem: (k, v) => { box.set(k, v); } });
  const path = PATHS[player % PATHS.length]!.id, c: Career = { player, path, slugs, runs: [], wins: {}, dry: 0 };
  let dry = 0;
  try {
    for (let i = 1; i <= length && !c.wins[STAGES.length]; i++) {
      const stage = meta.info.stages.filter(s => s.open).at(-1)!.id;
      const result = simulate(createSim, bot, meta.runConfig({ seed: player * 1000 + i, stage, endless: false }), speed);
      const { coins, newBest } = meta.finish(result), bought = spend(meta, path);
      c.runs.push({ stage, won: result.won, wave: result.wavesCleared + Number(!result.won), coins, bought, power: meta.info.power, best: newBest || result.won });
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
  const cleared = ok.filter(c => c.wins[STAGES.length]);
  const fired = ok.reduce((n, c) => n + c.slugs.fired, 0), hit = ok.reduce((n, c) => n + c.slugs.hit, 0);
  const lines = [
    `# Simulated careers: ${all.length} players, up to ${length} runs, "${bot}" at x${speed}`, '',
    'Every player starts with an empty save, plays the newest stage, and buys what gives the most power for a coin. A third of them takes each path. Three numbers are lowest / middle / highest.', '',
    '| | |', '|---|---|',
    `| Wave reached in the first run | ${column(r => r.wave, 0)} |`,
    `| Slugs hitting at least one enemy | ${hit} of ${fired} (${fired ? (100 * hit / fired).toFixed(1) + '%' : 'n/a'}) |`,
    `| Path chosen after run | ${span(ok.map(c => c.pathAt))} |`,
    `| Stage 1 won in run | ${span(ok.map(c => c.wins[1]))} |`,
    `| Runs among the first 10 with nothing to buy after | ${ok.reduce((n, c) => n + c.runs.slice(0, 10).filter(r => !r.bought).length, 0)} of ${ok.reduce((n, c) => n + Math.min(10, c.runs.length), 0)} |`,
    `| Campaign beaten | ${cleared.length} of ${ok.length}, in run ${span(cleared.map(c => c.wins[STAGES.length]))} |`,
    ...PATHS.map(p => `| ... on the ${p.name} path | ${cleared.filter(c => c.path === p.id).length} of ${ok.filter(c => c.path === p.id).length}, in run ${span(cleared.filter(c => c.path === p.id).map(c => c.wins[STAGES.length]))} |`),
    `| Longest streak without a new best | ${span(ok.map(c => c.dry))} |`, '',
    '| Run | Stage | Wave reached | Coins | Upgrades bought | Power after |', '|---:|---|---|---|---|---|',
    ...Array.from({ length }, (_, i) => i).filter(i => i < 12 || i % 5 === 4).map(i => `| ${i + 1} | ${column(r => r.stage, i)} | ${column(r => r.wave, i)} | ${column(r => r.coins, i)} | ${column(r => r.bought, i)} | ${column(r => r.power, i)} |`), '',
    '| Stage | Reached | Won | Attempts to win |', '|---:|---:|---:|---|',
    ...STAGES.map(({ id }) => `| ${id} | ${ok.filter(c => c.runs.some(r => r.stage === id)).length} | ${ok.filter(c => c.wins[id]).length} | ${span(ok.filter(c => c.wins[id]).map(c => c.runs.filter(r => r.stage === id).length))} |`), '',
    ...all.filter(c => c.error).map(c => `- Player ${c.player} stopped: ${c.error}`),
  ];
  return lines.join('\n') + '\n';
}
