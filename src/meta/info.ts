import { FEATURES, type Feature, type Choice, type Goal, type MetaInfo, type Save, type StageId } from '../contracts';
import { ACHIEVEMENTS, CRATES, MILESTONES, PART_MAX, PARTS, PATHS, ROBOTS, STAGES, STAR_GOALS, WEAPONS, PROGRESSION } from '../data';
import { apply } from './actions';
import { bonus, power } from './config';
import { achievementCount, orderById } from './counts';
import { best, canMerge, mergeCount, tierOf } from './gear';
import { byPart, currentPath, hasFeature, partPrice, pathInfo, patrol, robotInfo, sideChoices, slots, weaponPrice } from './progression';
import { turretInfo } from './turrets';

const milestones = (s: Save, stage: StageId) =>
  MILESTONES.map(m => ({ ...m, done: s.milestones.includes(`${stage}:${m.wave}`) }));

export function nextGoal(s: Save): Goal {
  const crate = Object.values(CRATES).find(c => s.crates[c.id]);
  if (crate) return { text: `Open a ${crate.name}`, have: 1, need: 1 };
  if (hasFeature(s, 'path') && !hasFeature(s, 'weapons')) return { text: 'Choose what to become', have: 1, need: 1 };
  const stage = STAGES.find(d => !s.stagesWon.includes(d.id)) ?? STAGES.at(-1)!;
  const have = s.bestWave[stage.id] ?? 0;
  const milestone = milestones(s, stage.id).find(m => !m.done);
  if (milestone && milestone.wave - have <= PROGRESSION.milestoneRange) {
    return { text: `Clear wave ${milestone.wave} for a ${CRATES[milestone.crate].name}`, have, need: milestone.wave };
  }
  const robot = robotInfo(s);
  const upgrades: Goal[] = [];
  const offer = (name: string, level: number, cost: number | null) => {
    if (cost !== null && s.coins >= cost) upgrades.push({ text: `Raise ${name} to level ${level + 1}`, have: s.coins, need: cost });
  };
  offer(ROBOTS.find(r => r.id === robot.id)!.name, robot.level, robot.cost);
  for (const { name, slot } of PARTS) offer(name, s.parts[slot].level, partPrice(s, slot));
  for (const { weapon } of slots(s)) {
    if (weapon && s.weapons[weapon]) offer(WEAPONS.find(w => w.id === weapon)!.name, s.weapons[weapon].level, weaponPrice(s, weapon));
  }
  const cheapest = upgrades.sort((a, b) => a.need - b.need)[0];
  if (cheapest) return cheapest;
  if (robot.next) return { text: robot.next.title, have: robot.level, need: robot.next.level };
  return { text: `Beat the boss of stage ${stage.id}`, have, need: stage.waves.length };
}

export function infoFor(s: Save): MetaInfo {
  const robot = robotInfo(s), weapons = slots(s), wall = turretInfo(s);
  /** The option taken at a fork, once the robot got there. */
  const path = currentPath(s), forked = (i: 1 | 2): Choice => path && robot.level >= path.forks[i]!.level ? (s.forks[path.id]?.[i] ?? 0) === 0 ? 1 : 2 : 0;
  const affordable = (cost: number | null) => cost !== null && cost <= s.coins;
  const gear = byPart(slot => tierOf(s.parts[slot].gear));
  return {
    features: Object.fromEntries(FEATURES.map(f => [f, hasFeature(s, f)])) as Record<Feature, boolean>,
    stages: STAGES.map(d => ({
      id: d.id, won: s.stagesWon.includes(d.id), open: d.id === 1 || s.stagesWon.includes(d.id - 1), best: s.bestWave[d.id] ?? 0,
      stars: STAR_GOALS.map((_, i) => s.stars[d.id]?.includes(i) ?? false),
    })),
    power: power(s),
    powerAfter(action) {
      const next = apply(s, action);
      return next && power(next);
    },
    robot, paths: PATHS.map(p => pathInfo(s, p)),
    parts: byPart(slot => {
      const def = PARTS.find(p => p.slot === slot)!, part = s.parts[slot];
      return {
        ...part, max: PART_MAX, cost: partPrice(s, slot), better: best(s, slot) !== part.gear,
        now: bonus(def, part.level, gear[slot]), after: bonus(def, Math.min(part.level + 1, PART_MAX), gear[slot]), top: bonus(def, PART_MAX, gear[slot]),
      };
    }),
    ...wall,
    outfit: { robot: robot.id, level: robot.level, gear, weapons: weapons.slice(1).map(w => w.weapon), rebuild: forked(1), purpose: forked(2) },
    slots: weapons, sideChoices: sideChoices(s), weaponCost: id => weaponPrice(s, id),
    canMerge: key => canMerge(s, key), merges: mergeCount(s),
    crateCost: { salvage: CRATES.salvage.cost, prime: CRATES.prime.cost },
    pity: CRATES.prime.pity! - s.sinceEpic, patrol: now => patrol(s, now), milestones: stage => milestones(s, stage),
    orders: s.orders.map(o => {
      const { text, need, coins } = orderById.get(o.id)!;
      return { ...o, text, need, coins };
    }),
    achievements: ACHIEVEMENTS.map(({ count, ...a }) => {
      const done = s.achievements.includes(a.id);
      return { ...a, done, have: done ? a.need : Math.min(a.need, achievementCount(s, count)) };
    }),
    affordable: {
      robot: affordable(robot.cost),
      parts: PARTS.filter(p => affordable(partPrice(s, p.slot))).map(p => p.slot),
      weapons: weapons.flatMap(({ weapon }) => weapon && affordable(weaponPrice(s, weapon)) ? [weapon] : []),
      turrets: hasFeature(s, 'turrets') ? wall.turrets.filter(t => affordable(t.cost)).map(t => t.id) : [],
    },
    next: nextGoal(s),
  };
}
