import type { CreateSim, Meta, MetaAction } from '../../src/contracts';
import { ACHIEVEMENTS, FEATURE_UNLOCK, MASTERY, MODULES, ROBOTS, STAGES, TREE, WEAPONS } from '../../src/data';
import { createMeta } from '../../src/meta';
import { simulate } from './play';

const duration = 60;
const lastStage = STAGES.at(-1)!.id;
const moduleOrder = ['hair-trigger', 'glass-reactor', 'loose-wiring', 'war-drum', 'nail-bomb',
  'giant-killer', 'boiler', 'aftershock', 'recycler', 'stubborn-heart', 'open-hand'];
function priority(id: string) {
  const index = moduleOrder.indexOf(id);
  return index < 0 ? moduleOrder.length : index;
}

// Buy useful upgrades on the current kit. Prefer a trait milestone, an
// offensive node or a robot level to another small increase at the same price.
function spend(meta: Meta) {
  const act = (action: MetaAction) => {
    if (!meta.act(action)) throw Error('Rejected purchase ' + JSON.stringify(action));
  };
  const best = (ids: readonly string[]) => [...ids].sort((a, b) => priority(a) - priority(b));
  if (meta.save.moduleOffer) {
    act({ kind: 'take-module', module: best(meta.save.moduleOffer)[0]! });
    act({ kind: 'equip', modules: best(meta.save.modules).slice(0, meta.info.moduleSlots) });
  }
  let spent = 0;
  while (meta.info.features.upgrades) {
    const { save, info } = meta;
    const choices: { action: MetaAction; cost: number; score: number }[] = [];
    function consider(action: MetaAction, cost: number | null, benefit: number) {
      if (cost !== null && cost <= save.scrap) choices.push({ action, cost, score: benefit / cost });
    }
    consider({ kind: 'level-robot', robot: save.robot }, info.robotCost(save.robot), 2);
    for (const weapon of save.loadout) {
      const next = save.weapons[weapon]!.level + 1;
      consider({ kind: 'level-weapon', weapon }, info.weaponCost(weapon), next % 5 ? 1 : 3);
    }
    if (info.features.base) for (const n of TREE) {
      if (!info.nodeBlocked(n.id)) consider({ kind: 'buy-node', node: n.id }, n.cost,
        { power: 2, energy: 1.5, armour: 1, repair: 1, command: 0.6 }[n.branch]);
    }
    const choice = choices.sort((a, b) => b.score - a.score)[0];
    if (!choice) break;
    act(choice.action);
    spent += choice.cost;
  }
  return spent;
}

export interface Career {
  player: number;
  runs: { stage: number; won: boolean; earned: number; spent: number; bank: number }[];
  longest: number;
  cleared?: number;
  unlocks: Record<string, number>;
  error?: string;
}

export function career(createSim: CreateSim, player: number): Career {
  const meta = createMeta({ getItem: () => null, setItem() {} });
  const c: Career = { player, runs: [], longest: 0, unlocks: {} };
  let streak = 0;
  function unlock(label: string) { c.unlocks[label] ??= meta.save.runs; }
  function logProgress() {
    const { save, info } = meta;
    for (const s of info.stages) if (s.open) unlock('Stage ' + s.id + ' open');
    for (const r of ROBOTS) if (save.robots[r.id]) {
      unlock('Robot · ' + r.name);
      for (const up of r.skill.upgrades) if (save.robots[r.id]! >= up.level) unlock(r.name + ' · level ' + up.level);
    }
    for (const w of WEAPONS) if (save.weapons[w.id]) {
      unlock('Weapon · ' + w.name);
      for (const [i] of save.weapons[w.id]!.traits.entries()) unlock(w.name + ' · trait ' + (i + 1));
    }
    for (const [id, feature] of Object.entries(FEATURE_UNLOCK)) {
      if (info.features[id as keyof typeof info.features]) unlock('Feature · ' + feature.title);
    }
    for (let i = 1; i <= info.moduleSlots; i++) unlock('Module slot ' + i);
    for (const m of MODULES) if (save.modules.includes(m.id)) unlock('Module · ' + m.name);
    for (const a of ACHIEVEMENTS) if (save.achievements.includes(a.id)) unlock('Achievement · ' + a.name);
    for (const node of TREE) if (save.tree.includes(node.id)) unlock('Base · ' + node.name);
    for (const [id, waves] of Object.entries(save.mastery)) {
      for (const m of MASTERY) if (waves >= m.waves) unlock(m.name + ' · ' + id);
    }
  }

  try {
    logProgress();
    for (let i = 1; i <= duration; i++) {
      const stage = meta.info.stages.filter(s => s.open).at(-1)!.id;
      const seed = (player - 1) * duration + i;
      const config = meta.runConfig({ seed, stage, endless: false });
      const trial = simulate(createSim, 'sensible', config);
      if ('error' in trial) throw Error(`stage ${stage}, seed ${seed}, ${trial.error}`);
      const before = meta.save.scrap;
      const rewards = meta.finish(trial.result);
      for (const u of rewards.unlocks) if (u.kind === 'order' || u.kind === 'module-offer') unlock(u.title + ' · ' + u.id);
      const spent = spend(meta), bank = meta.save.scrap;
      const earned = bank + spent - before; // Includes achievements paid by purchases.
      if (![earned, spent, bank].every(Number.isFinite)) throw Error('non-finite Scrap');
      c.runs.push({ stage, won: trial.won, earned, spent, bank });
      streak = trial.won ? 0 : streak + 1;
      c.longest = Math.max(c.longest, streak);
      if (stage === lastStage && trial.won) c.cleared ??= i;
      logProgress();
    }
  } catch (error) {
    c.error = String(error);
  }
  return c;
}

const mean = (a: number[]) => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(2) : '—';
function span(a: number[]) {
  if (!a.length) return '—';
  a.sort((x, y) => x - y);
  const middle = (a[Math.floor((a.length - 1) / 2)]! + a[Math.floor(a.length / 2)]!) / 2;
  return `${a[0]} / ${middle} / ${a.at(-1)}`;
}

export function careerReport(results: Career[]) {
  const players = results.filter(c => !c.error);
  const clears = players.flatMap(c => c.cleared ?? []);
  const lines = [
    `# New careers · ${results.length} players × ${duration} runs`, '',
    'Each player starts from an empty save and takes the newest open stage. After victory they replay stage 10. Seeds are consecutive in groups of 60.',
    'Sensible plays Rook with the default weapons, adding Rail Driver when awarded. It buys affordable upgrades by benefit per Scrap, favours damage and trait levels, keeps the first trait option and equips preferred modules.', '',
    `Completed careers **${players.length}/${results.length}**. Stage 10 first wins **${clears.length}/${players.length}**. First win runs (min / median / max) **${span(clears)}**.`,
    `Within the run 25–45 goal **${clears.filter(n => n >= 25 && n <= 45).length}/${players.length}**. Longest losing streak **${Math.max(0, ...players.map(c => c.longest))}**. Players with streaks over 5 **${players.filter(c => c.longest > 5).length}**.`, '',
    '## Stage attempts', '',
    'Attempts include the winning run and stop at the first win. Replays are listed separately. Means include players who reached the stage.', '',
    '| Stage | Reached | Won | Mean attempts | Attempts (min / median / max) | First win run (min / median / max) | Replays |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  ];
  for (const { id, name } of STAGES) {
    const attempts: number[] = [], wins: number[] = [];
    let replays = 0;
    for (const c of players) {
      const runs = c.runs.filter(r => r.stage === id);
      if (!runs.length) continue;
      const win = c.runs.findIndex(r => r.stage === id && r.won);
      if (win >= 0) wins.push(win + 1);
      const count = win < 0 ? runs.length : runs.findIndex(r => r.won) + 1;
      attempts.push(count);
      replays += runs.length - count;
    }
    lines.push(`| ${id} · ${name} | ${attempts.length} | ${wins.length} | ${mean(attempts)} | ${span(attempts)} | ${span(wins)} | ${replays} |`);
  }
  lines.push('', '## Scrap per player', '', 'Means include achievement rewards earned while buying upgrades.', '',
    '| Run | Earned | Spent | Bank after spending | Cumulative earnings |', '| ---: | ---: | ---: | ---: | ---: |');
  for (let i = 0; i < duration; i++) {
    const rows = players.map(c => c.runs[i]!);
    const total = players.map(c => c.runs.slice(0, i + 1).reduce((sum, r) => sum + r.earned, 0));
    lines.push(`| ${i + 1} | ${mean(rows.map(r => r.earned))} | ${mean(rows.map(r => r.spent))} | ${mean(rows.map(r => r.bank))} | ${mean(total)} |`);
  }
  lines.push('', '## First unlocks', '', 'Run 0 is the starting kit. Each row counts only players who reached that milestone. Mastery dates record the wave threshold, even before its menu opens.', '',
    '| Unlock | Players | Run (min / median / max) |', '| --- | ---: | ---: |');
  const unlocks = new Map<string, number[]>();
  for (const c of players) for (const [key, n] of Object.entries(c.unlocks)) {
    if (!unlocks.has(key)) unlocks.set(key, []);
    unlocks.get(key)!.push(n);
  }
  for (const [key, ns] of [...unlocks].sort((a, b) => Math.min(...a[1]) - Math.min(...b[1]))) {
    lines.push(`| ${key} | ${ns.length} | ${span(ns)} |`);
  }
  lines.push('', '## Players', '', '| Player | First stage 10 win | Longest losing streak |', '| ---: | ---: | ---: |');
  for (const c of players) lines.push(`| ${c.player} | ${c.cleared ?? '—'} | ${c.longest} |`);
  lines.push('', `## Failed careers (${results.length - players.length})`, '');
  for (const c of results) if (c.error) lines.push(`- Player ${c.player}, run ${c.runs.length + 1}, ${c.error}`);
  return lines.join('\n') + '\n';
}
