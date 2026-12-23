import { CARDS, CHAPTERS, STAGES } from '../../src/data';
import type { Sample } from './career';
import type { Bot } from './play';

type Runs = readonly Sample[];
const count = (n: number, word: string) => n + ' ' + word + (n === 1 ? '' : 's');
const percent = (n: number, total = 1) => total ? (100 * n / total).toFixed(1) + '%' : '—';
const mean = (runs: Runs, key: 'seconds' | 'spent' | 'earned') =>
  (runs.reduce((sum, r) => sum + r[key], 0) / runs.length).toFixed(1);
const wins = (runs: Runs) => runs.filter(r => r.won).length;
const row = (...cells: (string | number)[]) => '| ' + cells.join(' | ') + ' |';
const table = (...labels: string[]) => [row(...labels), row(...labels.map(() => '---'))];

function totals(records: Record<string, number>[]) {
  const amounts = new Map<string, number>();
  for (const record of records) for (const [id, n] of Object.entries(record)) {
    amounts.set(id, (amounts.get(id) ?? 0) + n);
  }
  const sum = [...amounts.values()].reduce((a, b) => a + b, 0);
  return [...amounts].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1])
    .map(([id, n]) => id + ' ' + percent(n, sum));
}

function stages(careers: readonly Runs[], runs: Runs) {
  const lines = ['## Stages', '',
    'Tries include the win. Only clears enter the median and nearest-rank P90. End waves count all runs. Boss losses require meeting the final boss.', '',
    ...table('Stage', 'Runs', 'Clears', 'Tries median / P90', 'End wave × runs', 'Top city damage', 'Boss / losses')];
  for (const { id } of STAGES) {
    const group = runs.filter(r => r.stage === id);
    if (!group.length) continue;
    const tries = careers.map(c => c.filter(r => r.stage === id)).filter(c => wins(c)).map(c => c.length).sort((a, b) => a - b);
    const mid = Math.floor(tries.length / 2);
    const median = tries.length % 2 ? tries[mid]! : (tries[mid - 1]! + tries[mid]!) / 2;
    const waves = new Map<number, number>();
    for (const r of group) waves.set(r.wave, (waves.get(r.wave) ?? 0) + 1);
    const losses = group.filter(r => !r.won), boss = losses.filter(r => r.bossLeft != null).length;
    lines.push(row(id, group.length, tries.length, tries.length ? median + ' / ' + tries[Math.ceil(0.9 * tries.length) - 1] : '—',
      [...waves].sort(([a], [b]) => a - b).map(([wave, count]) => wave + '×' + count).join(', '),
      totals(group.map(r => r.hurtBy ?? {}))[0] ?? '—',
      losses.length ? boss + '/' + losses.length + ' (' + percent(boss, losses.length) + ')' : '—'));
  }
  return lines;
}

function byBand(runs: Runs) {
  const gear = ['## Weapons and builds', '',
    'Gear at launch. Base means no build chosen yet. Combat seconds account for speed and boss warnings. Shares pool damage across runs, including power and wall guns.', '',
    ...table('Stages', 'Main', 'Robot / build', 'Runs', 'Win', 'Seconds/run', 'Damage share')];
  const economy = ['## Economy', '',
    'Income includes goals paid while upgrading. Nothing to buy counts runs with no paid purchase under the bot policy.', '',
    ...table('Stages', 'Runs', 'Earned/run', 'Spent/run', 'Nothing to buy')];
  for (const { first, last } of CHAPTERS) {
    const band = first + '–' + last, group = runs.filter(r => r.stage >= first && r.stage <= last);
    if (!group.length) continue;
    economy.push(row(band, group.length, mean(group, 'earned'), mean(group, 'spent'), group.filter(r => !r.bought).length));
    for (const main of [...new Set(group.map(r => r.main))].sort()) {
      const armed = group.filter(r => r.main === main);
      const builds = [...new Set(armed.map(r => r.build))].sort();
      if (builds.length > 1) builds.unshift('All');
      for (const build of builds) {
        const subset = build === 'All' ? armed : armed.filter(r => r.build === build);
        const damage = totals(subset.map(r => ({ ...r.damageByWeapon, power: r.powerDamage,
          wall: Object.values(r.damageByTurret).reduce((sum, n) => sum + n, 0) })));
        gear.push(row(band, main, build, subset.length, percent(wins(subset), subset.length), mean(subset, 'seconds'), damage.join(', ') || '—'));
      }
    }
  }
  return [...gear, '', ...economy];
}

function gaps(careers: readonly Runs[]) {
  const intervals: number[] = [];
  for (const career of careers) {
    let previous: number | undefined;
    career.forEach((r, i) => {
      for (let j = 0; j < r.evolutions; j++) {
        if (previous !== undefined) intervals.push(i - previous);
        previous = i;
      }
    });
  }
  return intervals.length ? 'Longest gap between evolutions was ' + count(Math.max(...intervals), 'run') + ' across ' + count(intervals.length, 'completed interval') + '.'
    : 'No completed intervals between evolutions.';
}

const minimum = 30;
export function cardStats(runs: Runs) {
  const cards = new Map(CARDS.filter(c => !c.spare).map(({ id }) => [id, { id, offered: 0, taken: 0, held: 0, wins: 0, expected: 0 }]));
  for (const { id } of STAGES) {
    const group = runs.filter(r => r.stage === id);
    if (!group.length) continue;
    const baseline = wins(group) / group.length;
    for (const r of group) {
      for (const id of r.offered) cards.get(id)!.offered++;
      for (const id of r.taken) cards.get(id)!.taken++;
      for (const id of r.held) {
        const card = cards.get(id);
        if (!card) continue; // Overflow power is automatic and never a draft choice.
        card.held++;
        card.wins += Number(r.won);
        card.expected += baseline;
      }
    }
  }
  return [...cards.values()].map(c => {
    const baseline = c.held ? c.expected / c.held : 0;
    const delta = c.held ? c.wins / c.held - baseline : 0;
    // A conservative screening rule, not a significance test on independent players.
    let flag = '';
    if (c.offered >= minimum && !c.taken) flag = 'Never taken';
    else if (c.offered >= minimum && c.held >= minimum && Math.abs(delta) >= 0.10 &&
      Math.abs(delta) > 2 * Math.sqrt(baseline * (1 - baseline) / c.held)) flag = delta > 0 ? 'Strong' : 'Weak';
    return { ...c, baseline, delta, flag };
  }).sort((a, b) => Number(!!b.flag) - Number(!!a.flag) || b.offered - a.offered);
}

export function insightReport(careers: readonly Runs[], bot: Bot, speed: number, fromStage: number) {
  const runs = careers.flat(), won = wins(runs);
  return [
    '# Prismwatch · ' + count(careers.length, 'career') + ' · ' + count(runs.length, 'run') + ' · ' + count(won, 'win') + ' (' + percent(won, runs.length) + ')', '',
    'Bot **' + bot + '** at ×' + speed + ', measured from stage ' + fromStage + ' after normal progression. Pick rates reflect the bot’s rules. They tell us little about human preferences. Use `--bot random` for uniform choices. Even then, longer runs see more cards. Associations do not prove a card caused a win.', '',
    ...stages(careers, runs), '', ...byBand(runs), '', gaps(careers), '',
    '## Draft cards', '',
    'One pick per decision regardless of copies. Automatic overflow bonuses are excluded. Held counts distinct runs, including starters, plans and roads. Stage average weights each stage’s win rate by its number of holding runs. Δ is the difference in percentage points.', '',
    'Flags require ≥30 offers. Strong and weak also require ≥30 holding runs and a gap of ≥10 points, more than two binomial standard errors from the stage average. A dash means no sample.', '',
    ...table('Card', 'Offers', 'Taken', 'Pick', 'Held', 'Wins', 'Win', 'Stage avg', 'Δ pp', 'Flag'),
    ...cardStats(runs).map(c => row(c.id, c.offered, c.taken, percent(c.taken, c.offered), c.held, c.wins, percent(c.wins, c.held),
      c.held ? percent(c.baseline) : '—', c.held ? (100 * c.delta).toFixed(1) : '—', c.flag)), '',
  ].join('\n');
}
