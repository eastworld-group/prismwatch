import { TICKS_PER_SECOND, type CardDef, type Colour, type FocusState, type FusionColour, type Rarity, type RunResult, type SimState, type WeaponDef, type WeaponId } from '../../contracts';
import { CARDS, TUNING, WEAPONS } from '../../data';

/** Everything here is free of the page, so it can be tested on its own. */

// ---------- Presses ----------

export interface PressRules {
  /** Nothing counts until this many milliseconds after `open`. */
  readonly delay: number;
  /** True: a press only counts when no other finger is on the screen. */
  readonly alone: boolean;
}

/**
 * Decides which presses are meant. A press counts when it starts after the delay and ends on the control it
 * started on. A finger that was already down when the panel opened can never press anything.
 */
export class PressGuard<T> {
  private openedAt = -Infinity;
  private readonly held = new Set<number>();
  private readonly presses = new Map<number, T>();

  constructor(private readonly rules: PressRules) {}

  open(now: number): void {
    this.openedAt = now;
    this.presses.clear();
  }

  /** `first`: the browser says no other finger is down, which clears any lift it never told us about. */
  down(pointer: number, target: T | null, now: number, first: boolean): boolean {
    if (first) this.releaseAll();
    this.held.delete(pointer);
    const crowded = this.rules.alone && this.held.size > 0;
    if (crowded) this.presses.clear();
    this.held.add(pointer);
    if (target === null || crowded || !this.ready(now)) return false;
    this.presses.set(pointer, target);
    return true;
  }

  /** Returns the pressed control, or null when the press does not count. */
  up(pointer: number, target: T | null): T | null {
    const started = this.presses.get(pointer);
    this.cancel(pointer);
    return started !== undefined && started === target ? started : null;
  }

  cancel(pointer: number): void {
    this.held.delete(pointer);
    this.presses.delete(pointer);
  }

  releaseAll(): void {
    this.held.clear();
    this.presses.clear();
  }

  ready(now: number): boolean {
    return now - this.openedAt >= this.rules.delay;
  }

  get anyHeld(): boolean {
    return this.held.size > 0;
  }
}

// ---------- Fusions ----------

/** The rank both colours need. */
export const FUSION_RANK = TUNING.fusion.rank;

type Build = Pick<SimState, 'weapons' | 'cards' | 'fusions'> & { readonly config: Pick<SimState['config'], 'loadout'> };

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const cardById = new Map(CARDS.map((c) => [c.id, c]));
const weaponById = new Map(WEAPONS.map((w) => [w.id, w]));

export const weaponDef = (id: WeaponId): WeaponDef | undefined => weaponById.get(id);

export interface FusionRecipe {
  readonly colour: FusionColour;
  readonly name: string;
  readonly parts: readonly [Colour, Colour];
  readonly text: string;
}

export const FUSIONS: readonly FusionRecipe[] = CARDS.flatMap((c): FusionRecipe[] => {
  const [a, b] = c.needs?.colours ?? [];
  return c.effect.kind === 'fusion' && a && b ? [{ colour: c.effect.colour, name: capital(c.effect.colour), parts: [a, b], text: c.text }] : [];
});

const rankOf = (build: Build, id: WeaponId) => build.weapons.find((w) => w.weapon === id)?.rank ?? 0;

/** Highest rank among built weapons of one colour. */
export function bestRank(build: Build, colour: Colour): number {
  let best = 0;
  for (const w of build.weapons) if (weaponDef(w.weapon)?.colour === colour) best = Math.max(best, w.rank);
  return best;
}

export interface FusionHint {
  readonly recipe: FusionRecipe;
  /** This card is the last thing missing. */
  readonly completes: boolean;
  readonly text: string;
}

/** The fusion a weapon card brings closer, or null. Of two, the one that is nearer to done. */
export function fusionHint(card: CardDef, build: Build): FusionHint | null {
  if (card.effect.kind !== 'build' && card.effect.kind !== 'rank') return null;
  const weapon = weaponDef(card.effect.weapon);
  if (!weapon) return null;
  const next = rankOf(build, weapon.id) + 1;
  if (next > FUSION_RANK || next <= bestRank(build, weapon.colour)) return null;
  const inPlay = [...build.config.loadout, ...build.weapons.map((w) => w.weapon)];
  let found: FusionRecipe | null = null, foundRank = -1;
  for (const recipe of FUSIONS) {
    if (!recipe.parts.includes(weapon.colour) || build.fusions.includes(recipe.colour)) continue;
    const other = recipe.parts[0] === weapon.colour ? recipe.parts[1] : recipe.parts[0];
    if (!inPlay.some((id) => weaponDef(id)?.colour === other)) continue;
    const rank = bestRank(build, other);
    if (rank > foundRank) { found = recipe; foundRank = rank; }
  }
  if (!found) return null;
  const [a, b] = found.parts, completes = next === FUSION_RANK && foundRank >= FUSION_RANK;
  return {
    recipe: found,
    completes,
    text: completes ? `Unlocks ${found.name} (${a} + ${b})` : `${capital(a)} rank ${FUSION_RANK} + ${b} rank ${FUSION_RANK} = ${found.name}`,
  };
}

/** Fusions this loadout can reach, with how far each colour is. */
export function fusionProgress(build: Build): { recipe: FusionRecipe; done: boolean; ranks: [number, number] }[] {
  const colours = new Set([...build.config.loadout, ...build.weapons.map((w) => w.weapon)].map((id) => weaponDef(id)?.colour));
  return FUSIONS.filter((f) => build.fusions.includes(f.colour) || f.parts.every((c) => colours.has(c))).map((recipe) => ({
    recipe,
    done: build.fusions.includes(recipe.colour),
    ranks: [Math.min(FUSION_RANK, bestRank(build, recipe.parts[0])), Math.min(FUSION_RANK, bestRank(build, recipe.parts[1]))],
  }));
}

// ---------- Cards ----------

export const RARITIES: Readonly<Record<Rarity, { readonly label: string; readonly marks: number }>> = {
  common: { label: 'Common', marks: 1 }, rare: { label: 'Rare', marks: 2 }, epic: { label: 'Epic', marks: 3 }, legendary: { label: 'Legendary', marks: 4 },
};

export interface CardView {
  readonly id: string;
  readonly name: string;
  readonly text: string;
  /** Short line under the name: "Rank 2 to 3", "New weapon", "Have 1 of 4". */
  readonly note: string;
  readonly rarity: Rarity;
  readonly colours: readonly Colour[];
  readonly def: CardDef | null;
  readonly hint: FusionHint | null;
}

function cardColours(card: CardDef): readonly Colour[] {
  const e = card.effect;
  if (e.kind === 'build' || e.kind === 'rank') return [weaponDef(e.weapon)?.colour ?? []].flat();
  if (e.kind === 'fusion') return FUSIONS.find((f) => f.colour === e.colour)?.parts ?? [];
  if (e.kind === 'stat' && e.stat.startsWith('damage-')) return card.needs?.colours ?? [];
  if (e.kind === 'weapon') return [weaponDef(e.weapon)?.colour ?? []].flat();
  // A card that improves one weapon belongs to its colour.
  return [...new Set((card.needs?.weapons ?? []).flatMap((id) => weaponDef(id)?.colour ?? []))];
}

export function cardView(id: string, build: Build): CardView {
  const def = cardById.get(id);
  if (!def) return { id, name: capital(id.replaceAll('-', ' ')), text: '', note: '', rarity: 'common', colours: [], def: null, hint: null };
  const base = { id, name: def.name, text: def.text, rarity: def.rarity, colours: cardColours(def), def, hint: fusionHint(def, build) };
  const e = def.effect;
  if (e.kind === 'build') return { ...base, note: 'New weapon' };
  if (e.kind === 'rank') {
    const weapon = weaponDef(e.weapon), from = rankOf(build, e.weapon);
    return { ...base, name: weapon?.name ?? def.name, text: weapon?.ranks[from]?.text ?? def.text, note: `Rank ${from} to ${from + 1}` };
  }
  if (e.kind === 'fusion') return { ...base, note: `${base.colours.map((c, i) => (i ? c : capital(c))).join(' + ')}` };
  const have = build.cards.filter((c) => c === id).length;
  return { ...base, note: have ? `Have ${have} of ${def.maxCopies}` : '' };
}

/** Cards taken, with counts, in the order first taken. Weapon and fusion cards show elsewhere. */
export function takenCards(cards: readonly string[]): { id: string; name: string; count: number; def: CardDef | null }[] {
  const counts = new Map<string, number>();
  for (const id of cards) {
    const kind = cardById.get(id)?.effect.kind;
    if (kind !== 'build' && kind !== 'rank' && kind !== 'fusion') counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return [...counts].map(([id, count]) => ({ id, name: cardById.get(id)?.name ?? id, count, def: cardById.get(id) ?? null }));
}

// ---------- Readouts ----------

const share = (value: number, of: number) => (of > 0 ? Math.min(1, Math.max(0, value / of)) : 0);
/** Whole steps, so a bar only touches the page when it moves by something you can see. */
export const barSteps = (value: number, of: number, steps = 200): number => Math.round(share(value, of) * steps) / steps;

export const baseIsLow = (hp: number, maxHp: number): boolean => share(hp, maxHp) < 0.3;
/** Never shows 0 while the base still stands. */
export const shownHp = (hp: number): number => Math.max(0, Math.ceil(hp));

export type LockMode = 'on' | 'auto' | 'ready' | 'charging';
export function lockMode(focus: Pick<FocusState, 'active' | 'byAuto' | 'light' | 'capacity'>): LockMode {
  if (focus.active) return focus.byAuto ? 'auto' : 'on';
  return focus.light < focus.capacity * TUNING.focus.restartShare ? 'charging' : 'ready';
}

/** 950, 1.2k, 34k, 1.2m */
export function shortNumber(n: number): string {
  const cut = (v: number, unit: string) => `${v < 10 ? Math.floor(v * 10) / 10 : Math.floor(v)}${unit}`;
  const whole = Math.round(n);
  return whole < 1000 ? String(whole) : whole < 1e6 ? cut(whole / 1000, 'k') : cut(whole / 1e6, 'm');
}

export interface DamageRow { readonly weapon: WeaponId; readonly name: string; readonly amount: string; readonly percent: number; /** Against the longest bar. */ readonly bar: number }
export function damageRows(damage: RunResult['damageByWeapon']): DamageRow[] {
  const rows = (Object.entries(damage) as [WeaponId, number][]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  const total = rows.reduce((sum, [, n]) => sum + n, 0), top = rows[0]?.[1] ?? 0;
  return rows.map(([weapon, n]) => ({ weapon, name: weaponDef(weapon)?.name ?? weapon, amount: shortNumber(n), percent: Math.round((n / total) * 100), bar: n / top }));
}

/** Won or lost in one word. `line` never blames. */
export function resultText(result: Pick<RunResult, 'won' | 'wavesCleared'> & { readonly config: Pick<RunResult['config'], 'endless'> }): { title: string; line: string; wave: number } {
  if (result.config.endless) return { title: 'Lost', line: `Endless held for ${result.wavesCleared} ${result.wavesCleared === 1 ? 'wave' : 'waves'}`, wave: result.wavesCleared + 1 };
  const wave = Math.min(TUNING.waves, result.wavesCleared + (result.won ? 0 : 1));
  return result.won ? { title: 'Won', line: `All ${TUNING.waves} waves beaten`, wave } : { title: 'Lost', line: `You reached wave ${wave} of ${TUNING.waves}`, wave };
}

// ---------- First-run tips ----------

export type TipId = 'tip-ring' | 'tip-aim' | 'tip-pick';
type Playing = Pick<SimState, 'phase' | 'boss' | 'focus' | 'cards'>;
/** Shown one at a time until the player has done the thing once. */
export const TIPS: Readonly<Record<TipId, string>> = {
  'tip-ring': 'Hold on the ring to stop the attack',
  'tip-aim': 'Hold the sky to aim',
  'tip-pick': 'Tap one. It lasts for this run',
};
export function tipFor(state: Playing, seen: (id: TipId) => boolean): TipId | null {
  if (state.phase === 'draft') return seen('tip-pick') ? null : 'tip-pick';
  if (state.phase !== 'combat') return null;
  // The ring is only there while an attack is announced.
  if (state.boss) return state.boss.attack && !seen('tip-ring') ? 'tip-ring' : null;
  return seen('tip-aim') ? null : 'tip-aim';
}
/** What the player has just shown they can do. */
export function tipLearned(state: Playing, tip: TipId): boolean {
  if (tip === 'tip-aim') return state.focus.active && !state.focus.byAuto;
  if (tip === 'tip-pick') return state.cards.length > 0;
  const { boss } = state;
  return boss !== null && (boss.stunned > 0 || (boss.attack !== null && boss.attack.marks.length > 0 && boss.attack.marks.every((m) => m.lit >= m.need)));
}

// ---------- Robot skill ----------

/** `share` fills the ring: how ready it is. `seconds` is 0 when ready. */
export function skillView(skill: SimState['skill']): { mode: 'ready' | 'active' | 'charging'; share: number; seconds: number } {
  if (skill.active > 0) return { mode: 'active', share: 1, seconds: Math.ceil(skill.active / TICKS_PER_SECOND) };
  if (skill.cooldown <= 0) return { mode: 'ready', share: 1, seconds: 0 };
  return { mode: 'charging', share: barSteps(skill.cooldownMax - skill.cooldown, skill.cooldownMax, 100), seconds: Math.ceil(skill.cooldown / TICKS_PER_SECOND) };
}
