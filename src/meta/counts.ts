import type { OrderState, RunResult, Save } from '../contracts';
import { ACHIEVEMENTS, ORDERS, PATHS, PROGRESSION, WEAPONS } from '../data';
import { tierOf } from './gear';
import { hasFeature, robots, unlocked, type Draft } from './progression';

export const waveReached = (r: RunResult): number => r.wavesCleared + (r.won ? 0 : 1);

export function countRun(r: RunResult): Record<string, number> {
  const counts: Record<string, number> = {
    runs: 1, wins: Number(r.won), kills: r.kills, elites: r.elites, bosses: r.bosses.length, blocked: r.blocked,
    waves: r.wavesCleared, fusions: r.fusions.length, cards: r.cards.length, healthy: Number(r.won && r.hp > PROGRESSION.healthyAbove),
    endlessWave: r.config.endless ? waveReached(r) : 0,
  };
  for (const { id, colour } of WEAPONS) {
    const damage = r.damageByWeapon[id];
    if (!damage) continue;
    counts[`damage:${id}`] = Math.round(damage);
    const key = `damage:${colour}`;
    counts[key] = (counts[key] ?? 0) + Math.round(damage);
  }
  return counts;
}

export function achievementCount(s: Save, count: string): number {
  switch (count) {
    case 'stages': return s.stagesWon.length;
    case 'robots': return robots(s).filter(r => r.owned).length;
    case 'pathMax': return Math.max(0, ...Object.values(s.paths));
    case 'partMax': return Math.max(...Object.values(s.parts).map(p => p.level));
    case 'tierMax': return Math.max(0, ...Object.keys(s.gear).map(key => tierOf(key as keyof Save['gear'])));
    case 'weaponMax': return Math.max(0, ...Object.values(s.weapons).map(w => w.level));
    case 'endless': return s.bestEndless;
    case 'ascension': return s.ascensionBest;
    default: return s.counts[count] ?? 0;
  }
}

export function payAchievements(s: Draft) {
  const done = ACHIEVEMENTS.filter(a => !s.achievements.includes(a.id) && achievementCount(s, a.count) >= a.need);
  if (done.length) {
    s.achievements = [...s.achievements, ...done.map(a => a.id)];
    s.coins += done.reduce((sum, a) => sum + a.coins, 0);
  }
  return done;
}

export const orderById = new Map(ORDERS.map(o => [o.id, o]));

const colourOf = new Map(WEAPONS.map(w => [w.id, w.colour]));
/** A fusion needs two colours, so some path must have them. Not tied to the robot in use: a mission must not vanish when it changes. */
const canFuse = (s: Save) => PATHS.some(p => new Set(p.weapons.filter(id => unlocked(s, id)).map(id => colourOf.get(id))).size > 1);

export function fillOrders(s: Draft, previous: readonly OrderState[] = []) {
  if (!hasFeature(s, 'orders')) { s.orders = []; return; }
  const fuses = canFuse(s);
  const available = new Set(ORDERS.filter(d => (d.count !== 'fusions' || fuses) && (!d.weapon || unlocked(s, d.weapon)) && (!d.stage || s.stagesWon.includes(d.stage))).map(d => d.id));
  const orders: OrderState[] = [];
  const add = (o: OrderState) => {
    if (orders.length < PROGRESSION.activeMissions && available.delete(o.id)) orders.push(o);
  };
  s.orders.forEach(add);
  for (const o of previous) available.delete(o.id);
  for (let i = 0; orders.length < PROGRESSION.activeMissions && i < ORDERS.length; i++) {
    add({ id: ORDERS[(s.ordersDone + i) % ORDERS.length]!.id, progress: 0 });
  }
  s.orders = orders;
}
