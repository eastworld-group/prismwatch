import { SETS, SLOTS, type CardEffect, type Outfit, type RunConfig, type Save, type SlotDef, type StageId, type WeaponId } from '../contracts';
import { CHAPTERS, ECONOMY, EVEN, FORMS, GUN_AT, HERO, lessonOf, OWN_SLOTS, perksOf, PLANS_FROM, SET_DEFS, SIDE_POWER, SLOT_DEFS, STAGES, STARTERS, THIRD_POWER, TUNING, TURRET } from '../data';
import { pieces, ranks, setOf, tierOf } from './items';
import { buildDef, ownSet, sideWay } from './road';
import { bySlot } from './progression';
import { armed } from './turrets';

const sets = new Map(SET_DEFS.map(d => [d.id, d]));
export function wornSets(s: Save) {
  const worn = SLOTS.filter(slot => !OWN_SLOTS.includes(slot)).map(slot => setOf(s.worn[slot]));
  return SET_DEFS.map(({ id: set }) => ({ set, pieces: worn.filter(id => id === set).length }))
    .filter(d => d.pieces).sort((a, b) => b.pieces - a.pieces);
}

export function outfit(s: Save): Outfit {
  const items = bySlot(slot => {
    const key = s.worn[slot];
    if (!key) return null;
    const { set, tier } = pieces.get(key)!;
    return { set, tier };
  });
  const own = items.gun && sets.get(items.gun.set)!.weapons, swap = !!buildDef(s)?.swap;
  // His backpack always belongs to the robot that he is, so gun and backpack can change places.
  const pack = items.pack && sets.get(items.pack.set)!.weapons[swap ? 0 : 1];
  const third = own && items.gun!.tier >= GUN_AT.third ? own.slice(2).find(id => id !== pack)! : null;
  const side = sideWay(s);
  return { form: s.form, robot: ownSet(s), side: sideWay(s)?.id ?? null, build: s.build, items, weapons: [pack, third, side && side.side.weapon], partner: s.partner && { set: s.partner, rank: s.heroes[s.partner]! } };
}

export function arsenal({ items, weapons, partner, robot: own, build }: Outfit) {
  const robot: RunConfig['robot'] = items.gun?.set ?? 'rusty', gunTier = items.gun?.tier ?? 0;
  const loadout: WeaponId[] = [items.gun ? sets.get(items.gun.set)!.weapons[own && build !== null && sets.get(own)!.builds[build].swap ? 1 : 0] : 'popgun'];
  const ready: { weapon: WeaponId; rank: number }[] = [];
  weapons.forEach((weapon, i) => {
    if (!weapon) return;
    loadout.push(weapon);
    ready.push({ weapon, rank: i === 1 && gunTier >= GUN_AT.headStart ? 2 : 1 });
  });
  if (partner) {
    const weapon = sets.get(partner.set)!.weapons.find(id => !loadout.includes(id))!;
    loadout.push(weapon);
    ready.push({ weapon, rank: 1 });
  }
  return { robot, gunTier, loadout, ready } as const;
}

function scaled(effect: CardEffect, times: number): CardEffect {
  switch (effect.kind) {
    case 'all': return { kind: 'all', effects: effect.effects.map(e => scaled(e, times)) };
    case 'stat': case 'flat': return { ...effect, amount: effect.amount * times };
    default: throw new Error('Slot levels must add stats or flat bonuses');
  }
}

function primary(effect: CardEffect): number {
  if (effect.kind === 'all') return primary(effect.effects[0]!);
  if (effect.kind === 'stat') return effect.amount * (effect.stat === 'lock-bonus' ? TUNING.lock.bonus : 1);
  if (effect.kind === 'flat') return effect.amount;
  return 0;
}

export function bonus(def: SlotDef, level: number, tier: number) {
  const value = primary(def.perLevel) * (level - 1) + (tier ? primary(def.perTier[tier - 1]!) : 0);
  return def.step.endsWith('%') ? `+${Math.round(value * 100)}%` : `+${value}`;
}

const damageIn = (e: CardEffect): number => e.kind === 'all' ? e.effects.reduce((sum, x) => sum + damageIn(x), 0) : e.kind === 'stat' && e.stat === 'damage' ? e.amount : 0;

function build(s: Save, lesson = 0, rating = false) {
  // The rating also counts a wingmate who has to stay at home, because Rusty became his suit.
  // It counts the backpack weapon where he bought it, also when a build makes it the main gun.
  const look = outfit(rating ? { ...s, build: null, partner: s.partner ?? SETS.find(set => s.heroes[set]) ?? null } : s), guns = arsenal(look), effects: CardEffect[] = [], end = buildDef(s), side = look.weapons[2];
  if (side) effects.push({ kind: 'weapon', weapon: side, mul: { power: SIDE_POWER } });
  if (end && look.items.gun && !rating) effects.push(end.effect);
  // A wingmate brings his own weapon and strength, even if it is one of this suit's.
  const own = look.partner ? guns.loadout.slice(0, -1) : guns.loadout;
  if (look.items.gun && !rating) {
    const { set, tier } = look.items.gun, even = EVEN[set][s.build ?? 0][tier - 1]!;
    if (even !== 1) for (const weapon of sets.get(set)!.weapons.slice(0, 2)) if (own.includes(weapon)) effects.push({ kind: 'weapon', weapon, mul: { power: even } });
    const third = THIRD_POWER[set], weapon = sets.get(set)!.weapons[2];
    if (third && tier >= GUN_AT.third && own.includes(weapon)) effects.push({ kind: 'weapon', weapon, mul: { power: third } });
  }
  let share = lesson + ranks(s) * HERO.share;
  // Perks on the four support items and set bonuses vary by set. In the
  // rating, give each one credit as an ability, independent of its effect.
  // Otherwise swapping to a higher tier can cost more than the upgrade adds.
  let abilities = 0;
  if (look.partner) effects.push({ kind: 'weapon', weapon: guns.loadout.at(-1)!, mul: { power: HERO.power[look.partner.rank - 1]! } });
  for (const def of SLOT_DEFS) {
    const level = s.levels[def.slot], key = s.worn[def.slot];
    if (level > 1) effects.push(scaled(def.perLevel, level - 1));
    for (const mark of def.marks) if (level >= mark.level) effects.push(mark.effect);
    if (!key) continue;
    const item = pieces.get(key)!, { tier } = item, perks = perksOf(item, rating ? null : s.build);
    effects.push(def.perTier[tier - 1]!);
    for (const [i, perk] of perks.entries()) {
      if (perk.tier > tier) break;
      const next = perks[i + 1];
      if (next?.better && next.tier <= tier) continue;
      if (rating && def.slot !== 'gun' && def.slot !== 'pack') { abilities++; continue; }
      if (perk.effect) effects.push(perk.effect);
      share += perk.share ?? 0;
    }
  }
  for (const { set, pieces } of wornSets(s)) {
    for (const bonus of sets.get(set)!.bonuses) if (pieces >= bonus.pieces) {
      if (rating) { abilities++; continue; }
      effects.push(bonus.effect);
      share += bonus.share ?? 0;
    }
  }
  for (const form of FORMS.slice(0, s.form)) {
    if (form.effect) effects.push(form.effect);
    share += form.share;
  }
  for (const { id, trophy } of STAGES) if (s.stagesWon.includes(id)) effects.push(trophy.effect);
  if (share) effects.push({ kind: 'stat', stat: 'damage', amount: share * (1 + effects.reduce((sum, e) => sum + damageIn(e), 0)) });
  return { config: { ...guns, effects, turrets: armed(s) }, abilities };
}

export function runConfig(s: Save, options: Pick<RunConfig, 'seed' | 'stage' | 'endless'>): RunConfig {
  const lesson = options.endless || s.ascension ? 0 : lessonOf(s.losses[options.stage]);
  const start = s.colour ? STARTERS[s.colour].filter((_, i) => s.stagesWon.includes(CHAPTERS[i]!.last)) : [];
  const stage = options.endless ? Math.max(1, ...s.stagesWon) as StageId : options.stage;
  return { ...options, stage, plans: !!s.way && s.runs >= PLANS_FROM, bossScar: options.endless || s.ascension ? 0 : s.scars[options.stage] ?? 0, ...build(s, lesson).config, start, ascension: options.endless ? 0 : s.ascension };
}

export function power(s: Save): number {
  const { config: { effects, ready, turrets }, abilities } = build(s, 0, true);
  let damage = 1, rate = 1, support = 1, weapons = 1;
  const mods = new Map(ready.map(({ weapon, rank }) => [weapon, { add: 1 + (rank - 1) * ECONOMY.weaponPower, mul: 1 }]));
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
      case 'weapon': {
        const mod = mods.get(e.weapon);
        if (mod && (e.mul?.power || e.add?.power)) {
          mod.add += e.add?.power ?? 0;
          mod.mul *= e.mul?.power ?? 1;
        } else weapons += ECONOMY.weaponPower;
        break;
      }
      case 'behaviour': support += ECONOMY.weaponPower; break;
    }
  }
  effects.forEach(add);
  for (const { add, mul } of mods.values()) weapons += add * mul;
  for (const { level } of turrets) support += ECONOMY.turretShare * (1 + TURRET.power * (level - 1));
  let points = abilities + (s.counts.merges ?? 0) + s.opened + s.crates.salvage + s.crates.prime + ranks(s);
  for (const level of Object.values(s.turrets)) points += level;
  for (const { slot, marks } of SLOT_DEFS) {
    points += s.levels[slot] - 1 + tierOf(s.worn[slot]) * ECONOMY.markPower;
    for (const mark of marks) if (s.levels[slot] >= mark.level) points += ECONOMY.markPower;
  }
  return points + Math.round(10 * damage * rate * support * weapons);
}
