import type { CardEffect, PartDef, RunConfig, Save } from '../contracts';
import { CHAPTERS, ECONOMY, FINAL_DAMAGE, PARTS, PATH_AT, PATHS, PERK_TIERS, lessonOf, STAGES, STARTERS, TRAITS, TUNING, TURRET, robotLevelEffect, weaponLevelEffect } from '../data';
import { pieces } from './gear';
import { currentPath, robotInfo, slots } from './progression';
import { armed } from './turrets';

function scaled(effect: CardEffect, times: number): CardEffect {
  switch (effect.kind) {
    case 'all': return { kind: 'all', effects: effect.effects.map(e => scaled(e, times)) };
    case 'stat': case 'flat': return { ...effect, amount: effect.amount * times };
    default: throw new Error('Part levels must add stats or flat bonuses');
  }
}

function primary(effect: CardEffect): number {
  if (effect.kind === 'all') return primary(effect.effects[0]!);
  if (effect.kind === 'stat') return effect.amount * (effect.stat === 'lock-bonus' ? TUNING.lock.bonus : 1);
  if (effect.kind === 'flat') return effect.amount;
  return 0;
}

export function bonus(part: PartDef, level: number, tier: number) {
  const value = primary(part.perLevel) * (level - 1) + (tier ? primary(part.perTier[tier - 1]!) : 0);
  const percent = part.step.endsWith('%');
  return percent ? `+${Math.round(value * 100)}%` : `+${value}`;
}

const damageIn = (e: CardEffect): number => e.kind === 'all' ? e.effects.reduce((sum, x) => sum + damageIn(x), 0) : e.kind === 'stat' && e.stat === 'damage' ? e.amount : 0;

function build(s: Save) {
  const { id: robot, level: robotLevel } = robotInfo(s), path = currentPath(s);
  const effects: CardEffect[] = [robotLevelEffect(robotLevel)];
  path?.forks.forEach(({ level, options }, i) => { if (robotLevel >= level) effects.push(options[s.forks[path.id]?.[i] ?? 0].effect); });
  const loadout = slots(s).flatMap(slot => slot.weapon ?? []);
  for (const id of loadout) {
    const w = s.weapons[id];
    if (!w || id === 'popgun') continue;
    if (w.level > 1) effects.push(weaponLevelEffect(id, w.level));
    TRAITS[id].forEach((trait, i) => {
      if (trait.level <= w.level) effects.push(trait.options[w.traits[i] ?? 0].effect);
    });
  }
  for (const part of PARTS) {
    const { level, gear } = s.parts[part.slot];
    if (level > 1) effects.push(scaled(part.perLevel, level - 1));
    for (const mark of part.marks) if (level >= mark.level) effects.push(mark.effect);
    if (!gear) continue;
    const { family, tier } = pieces.get(gear)!;
    effects.push(part.perTier[tier - 1]!);
    if (tier >= PERK_TIERS[0]) effects.push(family.perks[tier >= PERK_TIERS[1] ? 1 : 0].effect);
  }
  for (const { id, trophy } of STAGES) if (s.stagesWon.includes(id)) effects.push(trophy.effect);
  // A share of everything bought, so it is what it says at any level.
  if (path && robotLevel >= PATH_AT.final) effects.push({ kind: 'stat', stat: 'damage', amount: FINAL_DAMAGE * (1 + effects.reduce((sum, e) => sum + damageIn(e), 0)) });
  return { robot, robotLevel, loadout, effects, turrets: armed(s) };
}

export function runConfig(s: Save, options: Pick<RunConfig, 'seed' | 'stage' | 'endless'>): RunConfig {
  // One card of the chosen colour for each finished chapter, two at most.
  const start = s.colour ? STARTERS[s.colour].filter((_, i) => s.stagesWon.includes(CHAPTERS[i]!.last)) : [];
  const made = build(s), lesson = options.endless ? 0 : lessonOf(s.losses[options.stage]);
  // A share of everything bought, like the final machine.
  const effects = lesson ? [...made.effects, { kind: 'stat', stat: 'damage', amount: lesson * (1 + made.effects.reduce((sum, e) => sum + damageIn(e), 0)) } as const] : made.effects;
  return { ...options, ...made, effects, start, ascension: options.endless ? 0 : s.ascension };
}

function loadoutPower(s: Save): number {
  const { effects, loadout, turrets } = build(s);
  let damage = 1, rate = 1, support = 1, weapons = loadout.length;
  function add(e: CardEffect) {
    switch (e.kind) {
      case 'all': e.effects.forEach(add); break;
      case 'stat':
        if (e.stat === 'damage') damage += e.amount;
        else if (e.stat === 'fire-rate') rate += e.amount;
        else support += primary(e) / 4;
        break;
      case 'flat':
        support += e.amount / (e.flat === 'base-hp' ? TUNING.baseHp * 2 : TUNING.waves);
        break;
      case 'weapon': weapons += e.add?.power ?? ECONOMY.weaponPower; break;
      case 'behaviour': support += ECONOMY.weaponPower; break;
    }
  }
  effects.forEach(add);
  for (const { level } of turrets) support += ECONOMY.turretShare * (1 + TURRET.power * (level - 1));
  return Math.round(10 * damage * rate * support * weapons);
}

/** Opening a new path equips a weaker robot. Keep credit for the strongest path
 * and give even a stored upgrade or a gain lost to rounding one whole point. */
export function power(s: Save): number {
  let best = loadoutPower(s);
  let points = (s.counts.merges ?? 0) + s.opened + s.crates.salvage + s.crates.prime;
  for (const { id } of PATHS) {
    const level = s.paths[id];
    if (!level) continue;
    points += level - PATH_AT.evolve + 1;
    if (id !== s.path) best = Math.max(best, loadoutPower({ ...s, path: id }));
  }
  for (const level of Object.values(s.turrets)) points += level;
  for (const { slot, marks } of PARTS) {
    const { level, gear } = s.parts[slot];
    points += level - 1 + (gear ? pieces.get(gear)!.tier : 0);
    for (const mark of marks) if (level >= mark.level) points += ECONOMY.partMarkPower;
  }
  for (const w of Object.values(s.weapons)) points += w.level - 1;
  return best + points;
}
