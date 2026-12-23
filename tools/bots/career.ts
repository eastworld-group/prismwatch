import { ITEM_TIERS, SLOTS, type CreateSim, type ItemTier, type Meta, type MetaAction, type SetId, type Speed } from '../../src/contracts';
import { FIRST_GUNS, FORMS, HERO, ITEMS, STAGES, TIER_NAMES } from '../../src/data';
import { createMeta } from '../../src/meta';
import { tierOf } from '../../src/meta/items';
import { simulate, type Bot } from './play';

export interface Run { readonly stage: number; readonly won: boolean; readonly wave: number; readonly coins: number; readonly bought: number; readonly power: number; readonly best: boolean }
export interface Career {
  readonly player: number; readonly slugs: { fired: number; hit: number }; readonly first: SetId;
  readonly runs: Run[]; gunAt?: number; readonly forms: Record<number, number>; heroAt?: number; readonly tiers: Partial<Record<ItemTier, number>>;
  readonly wins: Record<number, number>; dry: number; error?: string;
}

function buildReady(meta: Meta) {
  if (!meta.info.features.heroes) return;
  for (const { set, ready } of meta.info.heroes) {
    if (ready && !meta.act({ kind: 'build-hero', set })) throw Error('Rejected robot ' + set);
  }
}

function equip(meta: Meta) {
  for (const crate of ['salvage', 'prime'] as const) while (meta.save.crates[crate]) {
    if (!meta.openCrate(crate)) throw Error('Rejected chest');
  }
  // Bank a rank before merging can use up pieces of a different set.
  buildReady(meta);
  if (meta.info.merges) meta.act({ kind: 'merge-all' });
  meta.act({ kind: 'wear-best' });
  while (meta.info.form.ready) if (!meta.act({ kind: 'evolve' })) throw Error('Rejected evolution');
  buildReady(meta);
}

export function spend(meta: Meta, first: SetId): number {
  let bought = 0;
  if (!meta.save.armed && meta.info.features.gun && !meta.act({ kind: 'first-gun', set: first })) throw Error('Rejected first weapon');
  if (meta.info.features.colour && !meta.save.colour) {
    meta.act({ kind: 'colour', family: first === 'rook' ? 'blast' : first === 'juno' ? 'fire' : 'force' });
  }
  equip(meta);
  for (;;) {
    const { info, save } = meta, now = info.power;
    const options: { action: MetaAction; score: number }[] = [];
    const add = (action: MetaAction, cost: number | null) => {
      if (cost === null || cost > save.coins) return;
      const after = info.powerAfter(action);
      if (after !== null) options.push({ action, score: (after - now) / cost });
    };
    for (const slot of SLOTS) add({ kind: 'level-slot', slot }, info.slots[slot].cost);
    if (info.features.crates) for (const crate of ['salvage', 'prime'] as const) add({ kind: 'buy-crate', crate }, info.crateCost[crate]);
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
    if (best.action.kind === 'buy-crate') equip(meta);
  }
}

export function career(createSim: CreateSim, player: number, length: number, bot: Bot, speed: Speed = 1, slugs = { fired: 0, hit: 0 }): Career {
  const box = new Map<string, string>(), meta = createMeta({ getItem: (k) => box.get(k) ?? null, setItem: (k, v) => { box.set(k, v); } });
  const first = FIRST_GUNS[(player - 1) % FIRST_GUNS.length]!;
  const c: Career = { player, first, slugs, runs: [], tiers: {}, forms: {}, wins: {}, dry: 0 };
  let dry = 0;
  try {
    for (let i = 1; i <= length && !c.wins[STAGES.length]; i++) {
      const stage = meta.info.stages.filter(s => s.open).at(-1)!.id;
      const result = simulate(createSim, bot, meta.runConfig({ seed: player * 1000 + i, stage, endless: false }), speed);
      const { coins, newBest } = meta.finish(result), bought = spend(meta, first);
      c.runs.push({ stage, won: result.won, wave: result.wavesCleared + Number(!result.won), coins, bought, power: meta.info.power, best: newBest || result.won });
      dry = newBest || result.won ? 0 : dry + 1;
      c.dry = Math.max(c.dry, dry);
      if (result.won) c.wins[stage] ??= i;
      if (meta.save.armed) c.gunAt ??= i;
      if (Object.keys(meta.save.heroes).length) c.heroAt ??= i;
      for (let form = 2; form <= meta.save.form; form++) c.forms[form] ??= i;
      const top = tierOf(meta.info.bag[0]?.item ?? null);
      for (const tier of ITEM_TIERS) if (tier <= top) c.tiers[tier] ??= i;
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
    'Every player starts with an empty save, plays the newest stage, and buys what gives the most power for a coin. Players rotate through the first weapons. Three numbers are lowest / middle / highest.', '',
    '| | |', '|---|---|',
    `| Wave reached in the first run | ${column(r => r.wave, 0)} |`,
    `| Slugs hitting at least one enemy | ${hit} of ${fired} (${fired ? (100 * hit / fired).toFixed(1) + '%' : 'n/a'}) |`,
    `| First weapon after run | ${span(ok.map(c => c.gunAt))} |`,
    `| First robot after run | ${span(ok.map(c => c.heroAt))} |`,
    ...HERO.tiers.map(t => `| First item at least tier ${TIER_NAMES[t - 1]} after run | ${span(ok.map(c => c.tiers[t]))} |`),
    ...FORMS.slice(1).map((f, i) => `| ${f.name} after run | ${span(ok.map(c => c.forms[i + 2]))} |`),
    `| Runs among the first 10 with nothing to buy after | ${ok.reduce((n, c) => n + c.runs.slice(0, 10).filter(r => !r.bought).length, 0)} of ${ok.reduce((n, c) => n + Math.min(10, c.runs.length), 0)} |`,
    `| Campaign beaten | ${campaign(ok)} |`,
    ...FIRST_GUNS.map(set => `| First weapon · ${ITEMS.find(d => d.set === set && d.slot === 'gun')!.name} | ${campaign(ok.filter(c => c.first === set))} |`),
    `| Longest streak without a new best | ${span(ok.map(c => c.dry))} |`, '',
    '| Run | Stage | Wave reached | Coins | Upgrades bought | Power after |', '|---:|---|---|---|---|---|',
    ...Array.from({ length }, (_, i) => i).filter(i => i < 12 || i % 5 === 4).map(i => `| ${i + 1} | ${column(r => r.stage, i)} | ${column(r => r.wave, i)} | ${column(r => r.coins, i)} | ${column(r => r.bought, i)} | ${column(r => r.power, i)} |`), '',
    '| Stage | Reached | Won | Won in run | Attempts to win |', '|---:|---:|---:|---|---|',
    ...STAGES.map(({ id }) => `| ${id} | ${ok.filter(c => c.runs.some(r => r.stage === id)).length} | ${ok.filter(c => c.wins[id]).length} | ${span(ok.map(c => c.wins[id]))} | ${span(ok.filter(c => c.wins[id]).map(c => c.runs.filter(r => r.stage === id).length))} |`), '',
    ...all.filter(c => c.error).map(c => `- Player ${c.player} stopped: ${c.error}`),
  ];
  return lines.join('\n') + '\n';
}
