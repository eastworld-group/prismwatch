import type { CardId, RoadId } from '../../contracts';
import { CARDS, roadCoins, roadHeal, ROADS, stageRules, STRETCHES, TUNING } from '../../data';
import { applyEffect } from '../build';
import type { Battle } from './battle';

const roads = new Map(ROADS.map(r => [r.id, r]));
const cardOf = (id: RoadId): CardId => CARDS.find(c => c.effect.kind === 'road' && c.effect.road === id)!.id;
const stretch = (wave: number) => STRETCHES.find(s => (wave - 1) % TUNING.waves + 1 >= s.from && (wave - 1) % TUNING.waves + 1 <= s.until);

/** The stage and the road together. Where both change a number, they multiply. */
export function setRules(run: Battle) {
  const { road, config } = run.state, base = stageRules(config.ascension, run.twists), rules = road && roads.get(road.id)!.rules;
  run.rules = !rules ? { ...base, couriers: 0 } : {
    ...base, horde: base.horde * (rules.crowd ?? 1), hp: base.hp * (rules.hp ?? 1), speed: base.speed * (rules.speed ?? 1),
    bombs: base.bombs * (rules.bombs ?? 1), elites: base.elites || !!rules.elites, couriers: rules.couriers ?? 0,
  };
  const moon = run.build.hooks.get('low-gravity');
  if (moon) run.rules.speed *= 1 - moon.params['share']!;
}

/** One calm road and one hard road, neither taken before, and nothing the stage does already. */
export function crossroads(run: Battle): CardId[] {
  const { twists } = run, same: Partial<Record<RoadId, string>> = { storm: 'horde', patrol: 'elites', minefield: 'bombs', racetrack: 'rush', nest: 'packs' };
  return [false, true].map(hard => {
    const all = ROADS.filter(r => r.hard === hard && !twists.some(t => t === same[r.id])), fresh = all.filter(r => !run.roads.includes(r.id)), from = fresh.length ? fresh : all;
    return cardOf(from[run.draftRng.int(from.length)]!.id);
  });
}

/** `wave` is the first wave of the new stretch. */
export function takeRoad(run: Battle, id: RoadId) {
  const s = run.state, from = s.wave + 1;
  s.road = { id, from, until: s.wave + stretch(from)!.until - stretch(from)!.from + 1 };
  run.roads.push(id);
  run.nested = false;
  setRules(run);
  run.emit({ tick: s.tick, kind: 'road', road: id });
}

/** After the last wave of a stretch. Pays before the next stop opens, so its cards are there. */
export function leaveRoad(run: Battle) {
  const s = run.state;
  if (!s.road || s.wave < s.road.until) return;
  const road = roads.get(s.road.id)!, { id, pay } = road;
  s.road = null;
  setRules(run);
  s.roadsPaid.push(id);
  s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * roadHeal(road, run.rules.mend)));
  s.coins += roadCoins(road, s.config.stage);
  if (pay.effect) applyEffect(run.build, pay.effect);
  s.cores += pay.rare ?? 0;
  s.picksOwed += (pay.picks ?? 0) + (pay.rare ?? 0);
  run.emit({ tick: s.tick, kind: 'road-paid', road: id });
}

const ruleOf = (run: Battle) => run.state.road && roads.get(run.state.road.id)!.rules;
export const skips = (run: Battle, wave: number) => !!ruleOf(run)?.skip && stretch(wave)?.skip === (wave - 1) % TUNING.waves + 1;
/** From the first wave of the road without a small boss of its own. If one is still there, the nest waits for the next wave. */
export const hasNest = (run: Battle, wave: number) => !!ruleOf(run)?.mini && !run.nested && wave >= run.state.road!.from + Number(run.state.road!.from % TUNING.waves === 8);
