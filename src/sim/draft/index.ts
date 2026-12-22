import { STATS, type CardDef, type CardId, type Colour, type SimState, type StatId } from '../../contracts';
import { CARDS, ROBOTS, TUNING, WEAPONS } from '../../data';
import type { Draft, Run } from '../run';

const history = new WeakMap<SimState, { first: boolean; banned: Set<CardId> }>();
const weapons = new Map(WEAPONS.map(w => [w.id, w]));
const cards = new Map(CARDS.map(c => [c.id, c]));

function record(s: SimState) {
  let entry = history.get(s);
  if (!entry) {
    entry = { first: true, banned: new Set() };
    history.set(s, entry);
  }
  return entry;
}

function eligible(s: SimState): CardDef[] {
  const { banned } = record(s);
  const ranks = new Map(s.weapons.map(w => [w.weapon, w.rank]));
  const colours = new Map<Colour, number>();
  for (const { weapon, rank } of s.weapons) {
    const colour = weapons.get(weapon)!.colour;
    colours.set(colour, Math.max(rank, colours.get(colour) ?? 0));
  }
  const shots = ranks.has('seeker-missiles') || ranks.has('siege-rocket');
  const copies = new Map<CardId, number>();
  for (const id of s.cards) copies.set(id, (copies.get(id) ?? 0) + 1);

  return CARDS.filter(({ id, effect, needs, maxCopies }) => {
    if (banned.has(id) || (copies.get(id) ?? 0) >= maxCopies) return false;
    if (s.level < (needs?.minLevel ?? 0)) return false;
    if (needs?.weapons?.some(w => !ranks.has(w)) || needs?.cards?.some(c => !copies.has(c))) return false;
    const required = effect.kind === 'fusion' ? TUNING.fusion.rank : 1;
    if (needs?.colours?.some(c => (colours.get(c) ?? 0) < required)) return false;

    switch (effect.kind) {
      case 'build': return s.config.loadout.includes(effect.weapon) && !ranks.has(effect.weapon);
      case 'rank': return ranks.has(effect.weapon) && ranks.get(effect.weapon)! < weapons.get(effect.weapon)!.ranks.length;
      case 'fusion': return !s.fusions.includes(effect.colour);
      case 'stat': return effect.stat !== 'fire-rate' || shots;
      case 'behaviour': return effect.hook !== 'tenth-shot' || shots;
    }
  });
}

function deal(run: Run, avoid: readonly CardId[] = [], keep: CardId[] = []): CardId[] {
  const pool = eligible(run.state).filter(c => !keep.includes(c.id));
  const offers = [...keep];
  // Zero-weight fusions take priority even if all slots are guaranteed.
  for (const c of pool) {
    if (c.effect.kind === 'fusion' && offers.length < TUNING.offers) offers.push(c.id);
  }
  const required = record(run.state).first ? 2 : 1;
  let builds = keep.filter(id => cards.get(id)!.effect.kind === 'build').length;
  while (offers.length < TUNING.offers) {
    const choices = builds < required ? pool.filter(c => c.effect.kind === 'build') : [];
    const available = choices.length ? choices : pool.filter(c => c.weight > 0);
    if (!available.length) break;
    // Repeat only if the remaining choices for this slot were all on the old offer.
    const fresh = available.filter(c => !avoid.includes(c.id));
    const candidates = fresh.length ? fresh : available;
    let roll = run.draftRng.float() * candidates.reduce((sum, c) => sum + c.weight, 0);
    const card = candidates.find(c => (roll -= c.weight) < 0)!;
    if (card.effect.kind === 'build') builds++;
    offers.push(card.id);
    pool.splice(pool.indexOf(card), 1);
  }
  return offers;
}

function pick(run: Run, id: CardId) {
  const { state: s, build } = run;
  const effect = cards.get(id)!.effect;
  s.cards.push(id);
  switch (effect.kind) {
    case 'build':
      s.weapons.push({ weapon: effect.weapon, rank: 1, cooldown: 0, ramp: 0, targets: [] });
      break;
    case 'rank':
      s.weapons.find(w => w.weapon === effect.weapon)!.rank++;
      break;
    case 'fusion':
      s.fusions.push(effect.colour);
      run.emit({ tick: s.tick, kind: 'fusion', colour: effect.colour });
      break;
    case 'stat':
      build.stats[effect.stat] += effect.amount;
      if (effect.stat === 'focus-capacity') {
        const extra = TUNING.focus.capacity * effect.amount;
        s.focus.capacity += extra;
        s.focus.light += extra;
      }
      break;
    case 'behaviour': {
      const { hook, params } = effect;
      const copies = (build.hooks.get(hook)?.copies ?? 0) + 1;
      build.hooks.set(hook, { copies, params });
      if (hook === 'repair') {
        s.maxHp += params.max!;
        s.hp += params.max!;
      }
    }
  }
}

function skip(s: SimState) {
  s.hp = Math.min(s.maxHp, s.hp + TUNING.skipRepair);
}

function open(run: Run) {
  const s = run.state;
  while (s.picksOwed > 0) {
    const level = s.level - s.picksOwed + 1;
    const offers = deal(run);
    if (offers.length) {
      s.phase = 'draft';
      s.draft = { level, offers };
      run.emit({ kind: 'draft-open', tick: s.tick, level });
      return;
    }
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
    const passive = ROBOTS.find(r => r.id === config.robot)!.passive.modifiers;
    const stats = {} as Record<StatId, number>;
    for (const id of STATS) stats[id] = 1 + (passive[id] ?? 0) + (config.modifiers[id] ?? 0);
    return { stats, hooks: new Map() };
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
    const { offers } = current;
    switch (command.kind) {
      case 'reroll':
        if (!s.rerollsLeft) return;
        s.rerollsLeft--;
        current.offers = deal(run, offers);
        return;
      case 'ban': {
        if (!s.bansLeft || !offers.includes(command.card)) return;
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
    record(s).first = false;
    s.picksOwed--;
    open(run);
  },

  hash({ state }, h) {
    const entry = history.get(state);
    if (!entry) return h;
    if (!entry.first) h = Math.imul(h ^ -1, 16777619);
    for (const id of entry.banned) {
      h = Math.imul(h ^ (CARDS.indexOf(cards.get(id)!) + 1), 16777619);
    }
    return h >>> 0;
  },
};
