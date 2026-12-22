import { CARDS, WEAPONS } from '../../src/data';
import { bots, type Trial } from './play';

const percent = (fraction: number) => (fraction * 100).toFixed(1) + '%';
const rate = (n: number, total: number) => total ? percent(n / total) : '—';
const mean = (values: number[]) => values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(2) : '—';

function interval(wins: number, n: number) {
  if (!n) return '—';
  const z = 1.96, p = wins / n;
  const centre = wins + z * z / 2;
  const margin = z * Math.sqrt(n * p * (1 - p) + z * z / 4);
  const divisor = n + z * z;
  return `${percent((centre - margin) / divisor)}–${percent((centre + margin) / divisor)}`;
}

export function report(trials: Trial[], runs: number, stage: number) {
  const lines = [
    `# Prismwatch stage ${stage} · seeds 1–${runs}`, '',
    'Only completed runs count. HP is averaged over wins and first fusion wave over runs that fused.', '',
    '| Bot | Runs | Win rate | 95% Wilson interval | Wave | HP | Picks | First fusion wave | Fused |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ];
  const damage = [
    '## Share of total damage', '',
    `| Bot | ${WEAPONS.map(w => w.name).join(' | ')} |`,
    `| --- |${' ---: |'.repeat(WEAPONS.length)}`,
  ];
  const completed = trials.filter(t => 'won' in t);
  for (const bot of bots) {
    const group = completed.filter(t => t.bot === bot);
    const wins = group.filter(t => t.won);
    const fusions = group.flatMap(t => t.fusionWave ?? []);
    const row = [bot, group.length, rate(wins.length, group.length), interval(wins.length, group.length),
      mean(group.map(t => t.wave)), mean(wins.map(t => t.hp)), mean(group.map(t => t.picks.length)),
      mean(fusions), rate(fusions.length, group.length)];
    lines.push(`| ${row.join(' | ')} |`);
    const totals = WEAPONS.map(w => group.reduce((sum, t) => sum + (t.damage[w.id] ?? 0), 0));
    const total = totals.reduce((a, b) => a + b, 0);
    damage.push(`| ${bot} | ${totals.map(n => rate(n, total)).join(' | ')} |`);
  }

  lines.push('', ...damage, '', '## Random card choices', '',
    'Pick rate is picks divided by offers. Win rate counts each run with the card once, even with multiple copies.', '',
    '| Card | Offers | Picks | Pick rate | Runs with card | Win rate |',
    '| --- | ---: | ---: | ---: | ---: | ---: |');
  const random = completed.filter(t => t.bot === 'random');
  for (const { id, name } of CARDS) {
    let offered = 0, picks = 0, taken = 0, wins = 0;
    for (const t of random) {
      offered += t.offered.filter(c => c === id).length;
      const count = t.picks.filter(c => c === id).length;
      picks += count;
      if (count) {
        taken++;
        if (t.won) wins++;
      }
    }
    lines.push(`| ${name} | ${offered} | ${picks} | ${rate(picks, offered)} | ${taken} | ${rate(wins, taken)} |`);
  }
  const failures = trials.filter(t => 'error' in t);
  lines.push('', `## Failed runs (${failures.length})`, '');
  for (const t of failures) lines.push(`- ${t.bot} seed ${t.seed}, ${t.error}`);
  return lines.join('\n') + '\n';
}
