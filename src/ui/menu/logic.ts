import type { BossDef, Feature, Meta, Save, StageDef, StageId, WeaponId } from '../../contracts';
import * as data from '../../data';

/** Reads the save and the rules for the screens. No page here, so it can be tested on its own. Prices and limits come from `meta.info`. */

export type Tab = 'home' | 'robots' | 'weapons' | 'base' | 'modules' | 'goals';
type Known = Pick<Meta, 'save' | 'info'>;

/** Which features live on which tab. A tab shows once one of them is open. */
const TAB_FEATURES: Readonly<Record<Tab, readonly Feature[]>> = {
  home: ['endless', 'ascension'], robots: ['upgrades'], weapons: ['upgrades', 'loadout'], base: ['base'], modules: ['modules'], goals: ['orders', 'mastery'],
};
export const openTabs = ({ info }: Known): Tab[] => (Object.keys(TAB_FEATURES) as Tab[]).filter((t) => t === 'home' || TAB_FEATURES[t].some((f) => info.features[f]));

export const seenId = (feature: Feature) => `feature-${feature}`;
/** The first open feature of a tab that was never explained. */
export function unexplained({ save, info }: Known, tab: Tab): { feature: Feature; title: string; text: string } | null {
  const feature = TAB_FEATURES[tab].find((f) => info.features[f] && !save.seen.includes(seenId(f)));
  return feature ? { feature, ...data.FEATURE_UNLOCK[feature] } : null;
}

/** How many things on a tab can be had right now. The same things `info.affordable` counts. */
export function badge({ save, info }: Known, tab: Tab): number {
  const canPay = (cost: number | null) => cost !== null && cost <= save.scrap;
  if (tab === 'modules') return save.moduleOffer ? 1 : 0;
  if (!info.features.upgrades) return 0;
  if (tab === 'robots') return canPay(info.robotCost(save.robot)) ? 1 : 0;
  if (tab === 'weapons') return save.loadout.filter((id) => canPay(info.weaponCost(id))).length;
  return tab === 'base' && info.features.base ? data.TREE.filter((n) => info.nodeBlocked(n.id) === null).length : 0;
}
/** Where "Upgrade" leads: something waiting to be taken, else the first tab with something to buy. */
export const upgradeTab = (known: Known): Tab => (['modules', 'robots', 'weapons', 'base'] as const).find((t) => openTabs(known).includes(t) && badge(known, t) > 0) ?? 'weapons';

// ---------- Stages ----------

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const stageDef = (id: StageId): StageDef | undefined => data.STAGES.find((s) => s.id === id);
export const stageName = (id: StageId): string => stageDef(id)?.name ?? `Stage ${id}`;
export const stageLook = (id: StageId): StageDef['look'] => stageDef(id)?.look ?? 'night';
export function stageBoss(id: StageId): string | null {
  const boss = [...(stageDef(id)?.waves ?? [])].reverse().find((w) => w.boss)?.boss;
  if (!boss) return null;
  // The boss list joins src/data with the bosses themselves.
  const { BOSSES } = data as { BOSSES?: readonly BossDef[] };
  return BOSSES?.find((b) => b.id === boss)?.name ?? boss.split('-').map(capital).join(' ');
}
/** The stage to play next: the newest one not won yet, or the last. */
export const frontier = ({ info }: Known): StageId => (info.stages.find((s) => s.open && !s.won) ?? info.stages.filter((s) => s.open).at(-1))?.id ?? 1;

// ---------- Loadout ----------

/** One weapon out, another in. A weapon already in the loadout changes places instead. */
export function swapped(loadout: readonly WeaponId[], slot: number, weapon: WeaponId): WeaponId[] {
  const next = [...loadout], from = next.indexOf(weapon), out = next[slot];
  if (from >= 0 && out) next[from] = out;
  next[slot] = weapon;
  return next;
}

// ---------- Traits and mastery ----------

export function traitRows(save: Save, weapon: WeaponId) {
  const level = save.weapons[weapon]?.level ?? 0, picked = save.weapons[weapon]?.traits ?? [];
  return data.TRAITS[weapon].map((t, index) => ({ index, level: t.level, options: t.options, open: level >= t.level, chosen: level >= t.level ? picked[index] ?? 0 : null }));
}
/** The next trait level above this one, or null. */
export const nextTrait = (weapon: WeaponId, level: number): number | null => data.TRAITS[weapon].find((t) => t.level > level)?.level ?? null;

export function masteryView(save: Save, id: string) {
  const waves = save.mastery[id] ?? 0, marks = data.MASTERY.filter((m) => waves >= m.waves).length;
  const next = data.MASTERY[marks];
  return { waves, marks, name: marks ? data.MASTERY[marks - 1]!.name : null, next: next ?? null };
}
