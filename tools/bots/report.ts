import type { Options } from './config';
import { BOSSES, CARDS, STAGES, WEAPONS } from '../../src/data';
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

export function report(trials: Trial[], runs: number, stage: number | 'all', options: Options = {}) {
  const lines = [
    `# Prismwatch · ${stage === 'all' ? 'all stages' : 'stage ' + stage} · seeds 1–${runs} per stage`, '',
    `Save **${options.save ?? 'fresh'}** · loadout **${options.loadout ?? 'default'}** · ${options.endless ? 'Endless (survival only, no win condition)' : 'campaign'} · ${trials.length} runs.`,
    options.loadout === 'random' ? 'Each seed shuffles all nine weapons and equips five, including a random opener.' :
      options.save === 'mid' || options.save === 'max' ? 'Default kit plus Rail Driver.' : 'Starting kit from the new save.',
    'Random only picks cards. Sensible uses skills and aims at warnings. Sensible-auto uses skills and Auto-Lock. Focus uses skills and aims at warnings, crowds and elites.', '',
    ...(!options.save || options.save === 'fresh' ? [] : [
      options.save === 'mid' ? 'Rook level 5, weapons level 10, first four nodes per branch, War drum and Giant killer.' :
        'Rook level 10, weapons level 20, full tree, War drum, Giant killer and Hair trigger.',
      'All reached traits use option A.', '',
    ]),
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

  lines.push('', ...damage);
  const groups = bots.map(bot => completed.filter(t => t.bot === bot));
  function rates(title: string, items: { name: string; includes(t: typeof completed[number]): boolean }[]) {
    lines.push('', '## ' + title, '', '| Group | Runs | Win rate | ' + bots.join(' | ') + ' |',
      '| --- | ---: | ---: |' + ' ---: |'.repeat(bots.length));
    for (const item of items) {
      const rows = completed.filter(item.includes);
      const winRate = (group: typeof completed) => rate(group.filter(t => t.won).length, group.length);
      lines.push(`| ${item.name} | ${rows.length} | ${winRate(rows)} | ${groups.map(g => winRate(g.filter(item.includes))).join(' | ')} |`);
    }
  }
  if (stage === 'all') rates('Stages', STAGES.map(s => ({ name: s.id + ' · ' + s.name, includes: t => t.stage === s.id })));
  rates('Weapons in the loadout', WEAPONS.map(w => ({ name: w.name, includes: t => t.result.config.loadout.includes(w.id) })));
  lines.push('', '## Boss fights', '', 'Each encounter counts once. Victory means destroying that boss, including in Endless.', '',
    '| Boss | Encounters | Defeated | Win rate | Attacks blocked per fight |', '| --- | ---: | ---: | ---: | ---: |');
  for (const boss of BOSSES) {
    let fights = 0, killed = 0, blocked = 0;
    for (const t of completed) {
      fights += t.encounters.filter(b => b === boss.id).length;
      killed += t.result.bosses.filter(b => b === boss.id).length;
      blocked += t.blocks[boss.id] ?? 0;
    }
    lines.push(`| ${boss.name} | ${fights} | ${killed} | ${rate(killed, fights)} | ${fights ? (blocked / fights).toFixed(2) : '—'} |`);
  }

  for (const [title, group] of [['All card choices', completed], ['Random card choices', groups[0]!]] as const) {
    lines.push('', '## ' + title, '',
      'Pick rate divides picks by offers. Win rate counts each run with the card once. Later cards favour runs that already survived longer.', '',
      '| Card | Offers | Picks | Pick rate | Runs with card | Win rate |',
      '| --- | ---: | ---: | ---: | ---: | ---: |');
    const counts = new Map(CARDS.map(c => [c.id, { offered: 0, picks: 0, taken: 0, wins: 0 }]));
    for (const t of group) {
      for (const id of t.offered) counts.get(id)!.offered++;
      for (const id of t.picks) counts.get(id)!.picks++;
      for (const id of new Set(t.picks)) {
        const row = counts.get(id)!;
        row.taken++;
        if (t.won) row.wins++;
      }
    }
    for (const { id, name } of CARDS) {
      const { offered, picks, taken, wins } = counts.get(id)!;
      lines.push(`| ${name} | ${offered} | ${picks} | ${rate(picks, offered)} | ${taken} | ${rate(wins, taken)} |`);
    }
  }
  const failures = trials.filter(t => 'error' in t);
  lines.push('', `## Failed runs (${failures.length})`, '');
  for (const t of failures) lines.push(`- ${t.bot} seed ${t.seed}, ${t.error} (stage ${t.stage})`);
  return lines.join('\n') + '\n';
}
