import type { CardDef, CardId, Colour, SimState, Visitor, WeaponId } from '../../contracts';
import { CARDS, DRAFT, ENEMIES, PAIRS, STAGES, TUNING, typeOf, WEAPONS } from '../../data';
import { applyEffect, createBuild, weaponStats } from '../build';
import type { Draft, Run } from '../run';

const history = new WeakMap<SimState, { first: boolean; core: boolean; bonus: number; shown: CardId[]; banned: Set<CardId> }>();
const weapons = new Map(WEAPONS.map(w => [w.id, w]));
const cards = new Map(CARDS.map(c => [c.id, c]));

function record(s: SimState) {
  let entry = history.get(s);
  if (!entry) {
    entry = { first: true, core: false, bonus: 0, shown: [], banned: new Set() };
    history.set(s, entry);
  }
  return entry;
}

const pairs = new Set(PAIRS.map(c => c.id));
const fusions = CARDS.filter(c => c.effect.kind === 'fusion');
/** A card that makes this weapon better, or puts it on the robot. */
const about = ({ effect: e, needs }: CardDef, weapon: WeaponId) =>
  'weapon' in e ? e.weapon === weapon : e.kind !== 'all' && !!needs?.weapons?.includes(weapon);
const growth = (c: CardDef) => c.effect.kind === 'build' || c.effect.kind === 'rank';
const personal = (c: CardDef) => !growth(c) && !!c.needs?.weapons?.length;
const fits = (c: CardDef) => c.effect.kind === 'fusion' || personal(c);

// Armour can disappear from a stage before the final draft. Surviving
// enemies from earlier waves are still valid targets.
const lastArmour = new Map(STAGES.map(stage => [stage.id, stage.waves.reduce((last, wave, i) => {
  const armoured = ENEMIES.some(e => e.armour > 0 && (wave.enemies[e.id] || wave.elite?.enemy === e.id || wave.boss === e.id));
  return armoured ? i + 1 : last;
}, 0)]));
function hasArmour(s: SimState) {
  if (s.config.endless || s.wave < lastArmour.get(s.config.stage)!) return true;
  for (let i = 0; i < s.enemies.count; i++) if (ENEMIES[s.enemies.kind[i]!]!.armour > 0) return true;
  return false;
}

function eligible({ state: s, build }: Run) {
  const { banned, core } = record(s);
  const ranks = new Map(s.weapons.map(w => [w.weapon, w.rank]));
  const colours = new Map<Colour, number>();
  let freeze = build.hooks.has('blackout') || s.skill?.id === 'deep-freeze';
  let direct = false;
  for (const { weapon, rank } of s.weapons) {
    const colour = weapons.get(weapon)!.colour;
    colours.set(colour, Math.max(rank, colours.get(colour) ?? 0));
    freeze ||= !!weaponStats(build, weapon, rank).freezeEvery;
    direct ||= weapon !== 'shield-pylon' && weapon !== 'gravity-charge';
  }
  const copies = new Map<CardId, number>();
  for (const id of s.cards) copies.set(id, (copies.get(id) ?? 0) + 1);
  const final = !s.config.endless && s.wave >= TUNING.waves - 1;

  const pool = CARDS.filter(({ id, effect, needs, maxCopies, rarity, visitor }) => {
    if (visitor || (s.config.robot === 'rusty' && (rarity === 'epic' || rarity === 'legendary'))) return false;
    if (core && rarity === 'common') return false;
    if (banned.has(id) || (copies.get(id) ?? 0) >= maxCopies) return false;
    if (s.level < (needs?.minLevel ?? 0) || needs?.cards?.some(c => !copies.has(c))) return false;
    const required = pairs.has(id) ? DRAFT.pairRank : 1;
    if (needs?.weapons?.some(w => !s.config.loadout.includes(w) || (ranks.get(w) ?? 0) < required)) return false;
    const colourRank = effect.kind === 'fusion' ? TUNING.fusion.rank : 1;
    if (needs?.colours?.some(c => (colours.get(c) ?? 0) < colourRank)) return false;

    switch (effect.kind) {
      case 'build': return s.config.loadout.includes(effect.weapon) && !ranks.has(effect.weapon);
      case 'rank': return ranks.has(effect.weapon) && ranks.get(effect.weapon)! < weapons.get(effect.weapon)!.ranks.length;
      case 'fusion': return !s.fusions.includes(effect.colour);
      case 'weapon': {
        const stats = weaponStats(build, effect.weapon, ranks.get(effect.weapon)!);
        return !effect.add?.pierce || (stats.pierce ?? 0) < TUNING.maxEnemies;
      }
      case 'stat': return (effect.stat !== 'energy' || !final) && (effect.stat !== 'skill-rate' || !!s.skill);
      case 'behaviour': {
        const h = effect.hook;
        if (h === 'armour-break' && !hasArmour(s)) return false;
        if (h === 'salvage' && final) return false;
        if ((h === 'ice-shards' || h === 'thermal-debt') && !freeze) return false;
        if (h === 'tenth-shot' && !s.weapons.some(w => w.weapon !== 'shield-pylon')) return false;
        if (!direct && (h === 'lock-blast' || h === 'hunter')) return false;
        // Permanent copies can make one-shot rules redundant or average away a threshold.
        if (build.hooks.has(h) && ['armour-break', 'spare-heart', 'repulse', 'last-stand', 'execute',
          'blackout', 'hunter', 'salvage', 'reserve-rack', 'tenth-shot'].includes(h)) return false;
        return true;
      }
      default: return true;
    }
  });

  // Only boost the last missing rank, once per card even if it opens two recipes.
  const ready = new Set<Colour>();
  for (const c of fusions) {
    if (banned.has(c.id) || copies.has(c.id) || (c.effect.kind === 'fusion' && s.fusions.includes(c.effect.colour))) continue;
    const missing = c.needs!.colours!.filter(k => (colours.get(k) ?? 0) < TUNING.fusion.rank);
    if (missing.length === 1) ready.add(missing[0]!);
  }
  function weight({ effect, weight }: CardDef) {
    return effect.kind === 'rank' && ranks.get(effect.weapon) === TUNING.fusion.rank - 1
      && ready.has(weapons.get(effect.weapon)!.colour) ? weight * DRAFT.fusionWeight : weight;
  }
  return { pool, weight };
}

function deal(run: Run, avoid: readonly CardId[] = [], keep: CardId[] = []): CardId[] {
  const { pool, weight } = eligible(run);
  const entry = record(run.state);
  const limit = Math.min(DRAFT.maxOffers, TUNING.offers + Math.max(0, run.build.flats.offers));
  const offers = keep.map(id => cards.get(id)!);
  const available = pool.filter(c => c.weight > 0 && !keep.includes(c.id));

  function draw(matches: (card: CardDef) => boolean) {
    const choices = available.filter(matches);
    if (!choices.length || offers.length >= limit) return;
    const fresh = choices.filter(c => !avoid.includes(c.id));
    const seen = fresh.length ? fresh : choices, kinds = new Set(offers.map(typeOf)), other = seen.filter(c => !kinds.has(typeOf(c)));
    // Three cards that do three different kinds of thing.
    const candidates = other.length ? other : seen;
    let roll = run.draftRng.float() * candidates.reduce((sum, c) => sum + weight(c), 0);
    const card = candidates.find(c => (roll -= weight(c)) < 0)!;
    offers.push(card);
    available.splice(available.indexOf(card), 1);
  }

  // Keep a progression slot even when several recipes unlock together. Rotate
  // overflow in least-recently-shown order so an ignored recipe cannot starve another.
  const needGrowth = !offers.some(growth) && available.some(growth);
  const recipes = pool.filter(c => !c.weight && !keep.includes(c.id))
    .sort((a, b) => entry.shown.indexOf(a.id) - entry.shown.indexOf(b.id));
  function offerRecipe(card: CardDef) {
    offers.push(card);
    entry.shown = entry.shown.filter(id => id !== card.id);
    entry.shown.push(card.id);
  }
  const { focus } = run.state;
  const focused = (c: CardDef) => focus !== null && about(c, focus);
  const needFocus = !offers.some(focused) && available.some(focused);
  /** Places to keep free for a card of this kind and one for the focus. One card can be both. */
  const room = (kind: ((c: CardDef) => boolean) | null) => kind ? 1 + Number(needFocus && !available.some(c => kind(c) && focused(c))) : Number(needFocus);
  const pair = recipes.find(c => pairs.has(c.id));
  if (pair && !offers.some(c => pairs.has(c.id)) && offers.length < limit - room(needGrowth ? growth : null)) offerRecipe(pair);
  const needPersonal = !needGrowth && !offers.some(growth) && !offers.some(personal) && available.some(personal);
  const kind = needGrowth ? growth : needPersonal ? personal : null, reserve = room(kind);
  for (const c of recipes) {
    if (offers.length >= limit - reserve) break;
    if (c.effect.kind === 'fusion') offerRecipe(c);
  }
  if (entry.first && !avoid.length && !recipes.length) {
    const build = (c: CardDef) => c.effect.kind === 'build';
    const reservedFit = Number(!offers.some(fits) && available.some(fits));
    for (let n = offers.filter(build).length; n < DRAFT.openingBuilds && offers.length < limit - reservedFit; n++) draw(build);
  }
  if (needFocus && !offers.some(focused)) {
    const both = kind && offers.length === limit - 1 && available.some(c => kind(c) && focused(c));
    draw(c => focused(c) && (!both || kind(c)));
  }
  if (!offers.some(growth)) draw(growth);
  if (needPersonal) draw(personal);
  if (!offers.some(fits)) draw(fits);
  while (offers.length < limit && available.length) draw(() => true);
  return offers.map(c => c.id);
}

function pick(run: Run, id: CardId) {
  const { state: s, build } = run;
  const effect = cards.get(id)!.effect;
  s.cards.push(id);
  switch (effect.kind) {
    case 'build':
      s.weapons.push({ weapon: effect.weapon, rank: 1, cooldown: 0, ramp: 0, targets: [], end: null });
      break;
    case 'rank':
      s.weapons.find(w => w.weapon === effect.weapon)!.rank++;
      break;
    case 'fusion':
      s.fusions.push(effect.colour);
      run.emit({ tick: s.tick, kind: 'fusion', colour: effect.colour });
      break;
    case 'deal': {
      const change = Math.round(s.maxHp * (effect.max ?? 0));
      const heal = Math.round(s.maxHp * (effect.heal ?? 0));
      s.maxHp = Math.max(1, s.maxHp + change);
      s.hp = Math.min(s.maxHp, Math.max(1, s.hp + change + heal));
      s.coins += effect.coins ?? 0;
      s.picksOwed += effect.picks ?? 0;
      s.cores += effect.rare ?? 0;
      record(s).bonus += Math.max(0, (effect.picks ?? 0) - (effect.rare ?? 0));
      break;
    }
    case 'behaviour': {
      applyEffect(build, effect);
      if (effect.hook === 'repair') {
        s.maxHp += effect.params.max!;
        s.hp += effect.params.max!;
      }
      break;
    }
    default: applyEffect(build, effect);
  }
}

function skip(s: SimState) {
  s.hp = Math.min(s.maxHp, s.hp + TUNING.skipRepair);
}

function show(run: Run, level: number, offers: CardId[], visitor: Visitor | null) {
  const s = run.state;
  s.phase = 'draft';
  s.draft = { level, offers, visitor };
  run.emit({ kind: 'draft-open', tick: s.tick, level, visitor });
}

function open(run: Run, visitor?: Visitor) {
  const s = run.state;
  if (visitor) return show(run, s.level, CARDS.filter(c => c.visitor === visitor).map(c => c.id), visitor);
  while (s.picksOwed > 0) {
    // Cores and visitor picks come first and do not advance the Energy level.
    const entry = record(s);
    const free = s.cores + entry.bonus;
    const level = s.level - s.picksOwed + Math.max(1, free);
    entry.core = s.cores > 0;
    if (entry.core) s.cores--;
    else if (entry.bonus) entry.bonus--;
    const offers = deal(run);
    if (offers.length) return show(run, level, offers, null);
    skip(s);
    record(s).first = false;
    s.picksOwed--;
  }
  s.draft = null;
  s.phase = 'combat';
  run.emit({ kind: 'draft-close', tick: s.tick });
}

export const draft: Draft = {
  createBuild(config) {
    const build = createBuild(config);
    build.flats.rerolls = Math.max(-TUNING.rerolls, build.flats.rerolls);
    build.flats.bans = Math.max(-TUNING.bans, build.flats.bans);
    return build;
  },

  gainEnergy({ state: s, build }, points) {
    s.light += points * TUNING.energyPerPoint * build.stats.energy;
    s.lightNeeded = TUNING.energyFirstLevel + TUNING.energyPerLevel * s.level;
    while (s.light >= s.lightNeeded) {
      s.light -= s.lightNeeded;
      s.level++;
      s.picksOwed++;
      s.lightNeeded = TUNING.energyFirstLevel + TUNING.energyPerLevel * s.level;
    }
  },

  open,

  command(run, command) {
    const s = run.state;
    const current = s.draft;
    if (s.phase !== 'draft' || !current) return;
    const { offers, visitor } = current;
    if (command.kind === 'focus') {
      if (command.weapon === null || s.config.loadout.includes(command.weapon)) s.focus = command.weapon;
      return;
    }
    if (visitor && (command.kind === 'ban' || command.kind === 'reroll')) return;
    switch (command.kind) {
      case 'reroll':
        if (s.rerollsLeft <= 0) return;
        s.rerollsLeft--;
        current.offers = deal(run, offers);
        return;
      case 'ban': {
        if (s.bansLeft <= 0 || !offers.includes(command.card)) return;
        s.bansLeft--;
        record(s).banned.add(command.card);
        const kept = offers.filter(id => id !== command.card);
        const replacement = deal(run, [], kept)[kept.length];
        if (replacement) kept.splice(offers.indexOf(command.card), 0, replacement);
        current.offers = kept;
        if (kept.length) return;
        skip(s);
        break;
      }
      case 'pick':
        if (!offers.includes(command.card)) return;
        pick(run, command.card);
        break;
      case 'skip':
        skip(s);
        break;
      default: return;
    }
    if (!visitor) {
      record(s).first = false;
      s.picksOwed--;
    }
    open(run);
  },

  hash({ state }, h) {
    const entry = history.get(state);
    if (!entry) return h;
    if (!entry.first) h = Math.imul(h ^ -1, 16777619);
    if (entry.core) h = Math.imul(h ^ -2, 16777619);
    h = Math.imul(h ^ entry.bonus, 16777619);
    for (const id of entry.shown) h = Math.imul(h ^ ~CARDS.indexOf(cards.get(id)!), 16777619);
    for (const id of entry.banned) {
      h = Math.imul(h ^ (CARDS.indexOf(cards.get(id)!) + 1), 16777619);
    }
    return h >>> 0;
  },
};
