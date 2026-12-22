import type { RunResult, Save } from '../contracts';
import { WEAPONS } from '../data';

const colour = new Map(WEAPONS.map((w) => [w.id, w.colour]));

/** The wave a run ended in. Someone who falls in wave 20 did reach wave 20. */
export const waveReached = (r: RunResult): number => r.wavesCleared + (r.won ? 0 : 1);

/** Everything a finished run adds up to. Orders, achievements and lifetime counts read these names. */
export function countRun(r: RunResult): Record<string, number> {
  const counts: Record<string, number> = {
    runs: 1, wins: r.won ? 1 : 0, kills: r.kills, elites: r.elites, bosses: r.bosses.length, blocked: r.blocked, waves: r.wavesCleared,
    fusions: r.fusions.length, cards: r.cards.length, healthy: r.won && r.hp > 80 ? 1 : 0, endlessWave: r.config.endless ? waveReached(r) : 0,
  };
  for (const [weapon, damage] of Object.entries(r.damageByWeapon)) {
    counts[`damage:${weapon}`] = Math.round(damage);
    const c = `damage:${colour.get(weapon as never) ?? 'other'}`;
    counts[c] = (counts[c] ?? 0) + Math.round(damage);
  }
  return counts;
}

/** What an achievement counts: something true of the save now, or a lifetime count. */
export function achievementCount(save: Save, count: string): number {
  switch (count) {
    case 'stages': return save.stagesWon.length;
    case 'robots': return Object.keys(save.robots).length;
    case 'robotMax': return Math.max(0, ...Object.values(save.robots));
    case 'weaponMax': return Math.max(0, ...Object.values(save.weapons).map((w) => w.level));
    case 'nodes': return save.tree.length;
    case 'modules': return save.modules.length;
    case 'endless': return save.bestEndless;
    case 'ascension': return save.ascensionBest;
    default: return save.counts[count] ?? 0;
  }
}
