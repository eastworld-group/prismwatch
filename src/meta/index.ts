import { FEATURES, type CardEffect, type Feature, type Goal, type Meta, type MetaAction, type MetaInfo, type OrderState, type Rewards, type RobotId, type RunConfig, type RunResult, type Save, type Unlock, type WeaponId } from '../contracts';
import {
  ACHIEVEMENTS, ECONOMY, FEATURE_UNLOCK, MASTERY, MODULES, ORDERS, ROBOTS, ROBOT_MAX, ROBOT_UNLOCK, STAGES, TRAITS, TREE, WEAPONS, WEAPON_MAX, WEAPON_UNLOCK,
  robotCost, robotLevelEffect, weaponCost, weaponLevelEffect,
} from '../data';
import { Rng } from '../sim/rng';
import { achievementCount, countRun, waveReached } from './counts';
import { cleanSettings, fromText, newSave, readSave, storeSave, toText, type Box } from './save';

type Draftable = { -readonly [K in keyof Save]: Save[K] };
const moduleById = new Map(MODULES.map((m) => [m.id, m])), nodeById = new Map(TREE.map((n) => [n.id, n])), orderById = new Map(ORDERS.map((o) => [o.id, o]));
const weaponName = (id: string) => WEAPONS.find((w) => w.id === id)?.name ?? id, robotName = (id: string) => ROBOTS.find((r) => r.id === id)?.name ?? id;
const spent = (from: (to: number) => number, level: number) => { let total = 0; for (let to = 2; to <= level; to++) total += from(to); return total; };

const hasFeature = (s: Save, f: Feature) => { const u = FEATURE_UNLOCK[f]; return s.runs >= (u.runs ?? 0) && (u.stage === undefined || s.stagesWon.includes(u.stage)); };
const newest = (s: Save) => STAGES.find((d) => !s.stagesWon.includes(d.id))?.id ?? null;
const slotsFor = (s: Save) => ECONOMY.modules.slotsAt.filter((n) => s.modules.length >= n).length;
const traitsAt = (level: number) => Math.floor(level / 5);

/** Hands out orders until three are active. The same save always gets the same ones. */
function fillOrders(s: Draftable): void {
  if (!hasFeature(s, 'orders')) return;
  const orders = [...s.orders];
  for (let i = 0; orders.length < 3 && i < ORDERS.length; i++) {
    const def = ORDERS[(s.ordersDone + orders.length + i) % ORDERS.length]!;
    if (orders.some((o) => o.id === def.id) || (def.weapon && !s.loadout.includes(def.weapon)) || (def.stage && !s.stagesWon.includes(def.stage))) continue;
    orders.push({ id: def.id, progress: 0 });
  }
  s.orders = orders;
}

export function loadoutProblem(s: Save, loadout: readonly WeaponId[]): string | null {
  const size = Math.min(ECONOMY.slots, Object.keys(s.weapons).length);
  if (new Set(loadout).size !== loadout.length || loadout.some((id) => !s.weapons[id])) return 'Choose weapons you own';
  if (loadout.length < size) return `Choose ${size - loadout.length} more`;
  if (loadout.length > size) return `Only ${size} fit`;
  if (new Set(loadout.map((id) => WEAPONS.find((w) => w.id === id)!.colour)).size < 2) return 'Pick at least 2 colours';
  return null;
}

function nextGoal(s: Save): Goal {
  const stage = newest(s);
  const prices = affordables(s);
  const cheapest = prices[0];
  if (cheapest && s.scrap < cheapest.cost) return { text: cheapest.text, have: s.scrap, need: cheapest.cost };
  const soon = FEATURES.map((f) => FEATURE_UNLOCK[f]).find((u) => u.runs !== undefined && u.runs > s.runs && u.runs - s.runs <= 2);
  if (soon) return { text: `Next to open: ${soon.title}`, have: s.runs, need: soon.runs! };
  if (stage) {
    const reward = [...ROBOTS.filter((r) => ROBOT_UNLOCK[r.id] === stage).map((r) => r.name), ...WEAPONS.filter((w) => WEAPON_UNLOCK[w.id] === stage).map((w) => w.name)];
    return { text: `Win stage ${stage}${reward.length ? ` to get ${reward.join(' and ')}` : ''}`, have: s.bestWave[stage] ?? 0, need: 15 };
  }
  return { text: `Clear Ascension ${Math.min(10, s.ascensionBest + 1)}`, have: s.ascensionBest, need: 10 };
}

/** Everything that can be bought next, cheapest first. */
function affordables(s: Save): { cost: number; text: string }[] {
  if (!hasFeature(s, 'upgrades')) return [];
  const list: { cost: number; text: string }[] = [];
  const level = s.robots[s.robot] ?? 1;
  if (level < ROBOT_MAX) list.push({ cost: robotCost(level + 1), text: `${robotName(s.robot)} level ${level + 1}` });
  for (const id of s.loadout) { const l = s.weapons[id]?.level ?? 1; if (l < WEAPON_MAX) list.push({ cost: weaponCost(l + 1), text: `${weaponName(id)} level ${l + 1}` }); }
  if (hasFeature(s, 'base')) for (const n of TREE) if (!s.tree.includes(n.id) && (n.step === 1 || s.tree.includes(`${n.branch}-${n.step - 1}`))) list.push({ cost: n.cost, text: n.name });
  return list.sort((a, b) => a.cost - b.cost);
}

function infoFor(s: Save): MetaInfo {
  return {
    features: Object.fromEntries(FEATURES.map((f) => [f, hasFeature(s, f)])) as Record<Feature, boolean>,
    stages: STAGES.map((d) => ({ id: d.id, won: s.stagesWon.includes(d.id), open: d.id === 1 || s.stagesWon.includes(d.id - 1), best: s.bestWave[d.id] ?? 0 })),
    robotCost: (id) => { const l = s.robots[id]; return l === undefined || l >= ROBOT_MAX ? null : robotCost(l + 1); },
    weaponCost: (id) => { const l = s.weapons[id]?.level; return l === undefined || l >= WEAPON_MAX ? null : weaponCost(l + 1); },
    nodeBlocked: (id) => {
      const n = nodeById.get(id);
      if (!n) return 'order';
      if (s.tree.includes(id)) return 'owned';
      if (n.step > 1 && !s.tree.includes(`${n.branch}-${n.step - 1}`)) return 'order';
      return s.scrap < n.cost ? 'scrap' : null;
    },
    howToUnlock: (id) => `Win stage ${ROBOT_UNLOCK[id as RobotId] ?? WEAPON_UNLOCK[id as WeaponId]}`,
    moduleSlots: slotsFor(s),
    loadoutProblem: (loadout) => loadoutProblem(s, loadout),
    orders: s.orders.map((o) => { const d = orderById.get(o.id)!; return { id: d.id, text: d.text, progress: Math.min(o.progress, d.need), need: d.need, scrap: d.scrap }; }),
    achievements: ACHIEVEMENTS.map((a) => ({ id: a.id, name: a.name, text: a.text, need: a.need, scrap: a.scrap, have: Math.min(a.need, achievementCount(s, a.count)), done: s.achievements.includes(a.id) })),
    affordable: affordables(s).filter((a) => a.cost <= s.scrap).length,
    next: nextGoal(s),
  };
}

/** The new save after an action, or null when it is not allowed. */
export function apply(save: Save, action: MetaAction): Save | null {
  const s: Draftable = { ...save };
  const pay = (cost: number) => { if (s.scrap < cost) return false; s.scrap -= cost; return true; };
  switch (action.kind) {
    case 'pick-robot': if (!s.robots[action.robot]) return null; s.robot = action.robot; break;
    case 'level-robot': {
      const level = s.robots[action.robot];
      if (!hasFeature(s, 'upgrades') || level === undefined || level >= ROBOT_MAX || !pay(robotCost(level + 1))) return null;
      s.robots = { ...s.robots, [action.robot]: level + 1 };
      break;
    }
    case 'level-weapon': {
      const w = s.weapons[action.weapon];
      if (!hasFeature(s, 'upgrades') || !w || w.level >= WEAPON_MAX || !pay(weaponCost(w.level + 1))) return null;
      const level = w.level + 1;
      s.weapons = { ...s.weapons, [action.weapon]: { level, traits: traitsAt(level) > w.traits.length ? [...w.traits, 0] : w.traits } };
      break;
    }
    case 'trait': {
      const w = s.weapons[action.weapon];
      if (!w || action.index < 0 || action.index >= traitsAt(w.level)) return null;
      const traits = Array.from({ length: traitsAt(w.level) }, (_, i) => w.traits[i] ?? 0);
      traits[action.index] = action.option;
      s.weapons = { ...s.weapons, [action.weapon]: { ...w, traits } };
      break;
    }
    case 'loadout': if (loadoutProblem(s, action.loadout)) return null; s.loadout = [...action.loadout]; break;
    case 'buy-node': {
      const node = nodeById.get(action.node);
      if (!node || !hasFeature(s, 'base') || infoFor(s).nodeBlocked(action.node) || !pay(node.cost)) return null;
      s.tree = [...s.tree, node.id];
      break;
    }
    case 'refund': {
      const { what } = action;
      if (what === 'tree') { s.scrap += s.tree.reduce((sum, id) => sum + nodeById.get(id)!.cost, 0); s.tree = []; }
      else if ('robot' in what) { const l = s.robots[what.robot]; if (l === undefined) return null; s.scrap += spent(robotCost, l); s.robots = { ...s.robots, [what.robot]: 1 }; }
      else { const w = s.weapons[what.weapon]; if (!w) return null; s.scrap += spent(weaponCost, w.level); s.weapons = { ...s.weapons, [what.weapon]: { level: 1, traits: [] } }; }
      break;
    }
    case 'take-module': {
      if (!s.moduleOffer?.includes(action.module) || s.modules.includes(action.module)) return null;
      s.modules = [...s.modules, action.module];
      s.moduleOffer = null;
      // A free slot fills itself, so a new module works at once.
      if (s.equipped.length < slotsFor(s)) s.equipped = [...s.equipped, action.module];
      break;
    }
    case 'equip': {
      const set = new Set(action.modules);
      if (set.size !== action.modules.length || set.size > slotsFor(s) || action.modules.some((m) => !s.modules.includes(m))) return null;
      s.equipped = [...action.modules];
      break;
    }
    case 'ascension': if (!hasFeature(s, 'ascension') || !Number.isInteger(action.level) || action.level < 0 || action.level > Math.min(10, s.ascensionBest + 1)) return null; s.ascension = action.level; break;
    case 'settings': s.settings = cleanSettings({ ...s.settings, ...action.settings }); break;
    case 'seen': if (s.seen.includes(action.id)) return null; s.seen = [...s.seen, action.id]; break;
    case 'reset': return { ...newSave(), revision: save.revision, settings: save.settings };
  }
  fillOrders(s);
  return s;
}

export function runConfig(s: Save, { stage, endless, seed }: { stage: number; endless: boolean; seed: number }): RunConfig {
  const effects: CardEffect[] = [robotLevelEffect(s.robots[s.robot] ?? 1)];
  for (const id of s.loadout) {
    const w = s.weapons[id];
    if (!w) continue;
    if (w.level > 1) effects.push(weaponLevelEffect(id, w.level));
    for (let i = 0; i < traitsAt(w.level); i++) { const option = TRAITS[id][i]?.options[w.traits[i] ?? 0]; if (option) effects.push(option.effect); }
  }
  for (const id of s.tree) effects.push(nodeById.get(id)!.effect);
  for (const id of s.equipped) effects.push(moduleById.get(id)!.effect);
  if (!endless && s.losses && stage === newest(s)) effects.push({ kind: 'stat', stat: 'damage', amount: ECONOMY.comeback * Math.min(ECONOMY.comebackMax, s.losses) });
  return { seed, stage, endless, robot: s.robot, robotLevel: s.robots[s.robot] ?? 1, loadout: [...s.loadout], effects, ascension: endless ? 0 : s.ascension };
}

/** Pays out a run. Pure: the same save and result always give the same answer. */
export function finishRun(save: Save, r: RunResult): { save: Save; rewards: Rewards } {
  const s: Draftable = { ...save }, unlocks: Unlock[] = [], parts: { label: string; amount: number }[] = [];
  const { stage, endless, ascension } = r.config, before = FEATURES.filter((f) => hasFeature(save, f));
  const firstWin = r.won && !endless && !save.stagesWon.includes(stage), wasNewest = stage === newest(save);
  const waves = Math.min(r.wavesCleared, endless ? ECONOMY.endlessWaves : 15), furthest = Math.max(1, ...save.stagesWon);
  // Endless is equally hard wherever it is played, so it pays by how far the campaign has gone, not by the place.
  const scale = (1 + ECONOMY.perStage * ((endless ? furthest : stage) - 1)) * (1 + ECONOMY.perAscension * ascension);
  const add = (label: string, amount: number) => { const n = Math.round(amount); if (n > 0) parts.push({ label, amount: n }); };
  add('Run finished', ECONOMY.base * scale);
  add(`${waves} ${waves === 1 ? 'wave' : 'waves'}`, waves * ECONOMY.perWave * scale);
  if (r.blocked) add('Attacks stopped', r.blocked * ECONOMY.perBlocked * scale);
  if (r.won) add('Victory', ECONOMY.win * scale);
  if (firstWin) add('First win here', ECONOMY.firstWin * scale);

  s.runs++;
  let newBest: boolean;
  if (endless) { newBest = waveReached(r) > s.bestEndless; s.bestEndless = Math.max(s.bestEndless, waveReached(r)); }
  else { newBest = r.wavesCleared > (s.bestWave[stage] ?? 0); s.bestWave = { ...s.bestWave, [stage]: Math.max(s.bestWave[stage] ?? 0, r.wavesCleared) }; }
  if (!endless && wasNewest) s.losses = r.won ? 0 : s.losses + 1;
  if (firstWin) {
    s.stagesWon = [...s.stagesWon, stage].sort((a, b) => a - b);
    for (const robot of ROBOTS) if (ROBOT_UNLOCK[robot.id] === stage && !s.robots[robot.id]) {
      s.robots = { ...s.robots, [robot.id]: 1 };
      unlocks.push({ kind: 'robot', id: robot.id, title: robot.name, text: `${robot.personality} joins you. ${robot.passive.text}` });
    }
    for (const w of WEAPONS) if (WEAPON_UNLOCK[w.id] === stage && !s.weapons[w.id]) {
      s.weapons = { ...s.weapons, [w.id]: { level: 1, traits: [] } };
      if (s.loadout.length < ECONOMY.slots) s.loadout = [...s.loadout, w.id];
      unlocks.push({ kind: 'weapon', id: w.id, title: w.name, text: w.job });
    }
    const next = STAGES.find((d) => d.id === stage + 1);
    if (next) unlocks.push({ kind: 'stage', id: String(next.id), title: next.name, text: `Stage ${next.id} is open` });
  }
  if (r.won && !endless && stage === STAGES.length && ascension > s.ascensionBest) s.ascensionBest = ascension;

  const counts = countRun(r), life = { ...s.counts };
  for (const [k, v] of Object.entries(counts)) life[k] = (life[k] ?? 0) + v;
  s.counts = life;

  // Mastery counts from the first run, and shows once it opens.
  const mastery = { ...s.mastery }, showMastery = hasFeature(s, 'mastery');
  let marks = 0;
  const used = [r.config.robot, ...Object.keys(r.damageByWeapon)];
  for (const id of used) {
    const was = mastery[id] ?? 0, now = was + r.wavesCleared;
    mastery[id] = now;
    for (const m of MASTERY) if (was < m.waves && now >= m.waves) {
      marks += m.scrap;
      if (showMastery) unlocks.push({ kind: 'mastery', id, title: `${m.name} mark`, text: ROBOTS.some((x) => x.id === id) ? robotName(id) : weaponName(id) });
    }
  }
  s.mastery = mastery;
  add('Mastery marks', marks);

  let orderPay = 0;
  const left: OrderState[] = [];
  for (const o of s.orders) {
    const d = orderById.get(o.id)!, got = counts[d.count] ?? 0, progress = d.oneRun ? Math.max(o.progress, got) : o.progress + got;
    if (progress < d.need) { left.push({ id: o.id, progress }); continue; }
    orderPay += d.scrap; s.ordersDone++;
    unlocks.push({ kind: 'order', id: d.id, title: 'Order done', text: d.text });
  }
  s.orders = left;
  add('Orders', orderPay);

  if (hasFeature(s, 'modules') && !s.moduleOffer && (s.runs - ECONOMY.modules.firstRun) % ECONOMY.modules.everyRuns === 0) {
    const pool = MODULES.filter((m) => !s.modules.includes(m.id)).map((m) => m.id), rng = new Rng(Math.imul(s.runs, 2654435761) >>> 0), offer: string[] = [];
    while (offer.length < 3 && pool.length) offer.push(pool.splice(rng.int(pool.length), 1)[0]!);
    if (offer.length) { s.moduleOffer = offer; unlocks.push({ kind: 'module-offer', id: 'module', title: 'Module found', text: 'Pick one of three' }); }
  }
  for (const f of FEATURES) if (!before.includes(f) && hasFeature(s, f)) unlocks.push({ kind: 'feature', id: f, title: FEATURE_UNLOCK[f].title, text: FEATURE_UNLOCK[f].text });

  s.scrap += parts.reduce((sum, p) => sum + p.amount, 0);
  const done = payAchievements(s);
  if (done.length) { add('Achievements', done.reduce((sum, a) => sum + a.scrap, 0)); for (const a of done) unlocks.push({ kind: 'achievement', id: a.id, title: a.name, text: a.text }); }
  fillOrders(s);
  return { save: s, rewards: { scrap: parts.reduce((sum, p) => sum + p.amount, 0), parts, unlocks, newBest, next: nextGoal(s) } };
}

/** Marks and pays every goal reached. */
function payAchievements(s: Draftable) {
  const done = ACHIEVEMENTS.filter((a) => !s.achievements.includes(a.id) && achievementCount(s, a.count) >= a.need);
  if (done.length) { s.achievements = [...s.achievements, ...done.map((a) => a.id)]; s.scrap += done.reduce((sum, a) => sum + a.scrap, 0); }
  return done;
}

export function createMeta(box: Box): Meta {
  const first = readSave(box);
  let save = first.save ?? newSave(), info = infoFor(save), readable = first.readable, saved = readable;
  /** The number of the last save known to be on the device, and every change made since that is not there yet. */
  let stored = first.save?.revision ?? (readable ? 0 : -1), waiting: ((save: Save) => Save | null)[] = [];
  const use = (next: Save) => { save = { ...next, revision: Math.max(0, stored) + 1 }; };
  /** Another tab may have played on. Then its save is the base, and what could not be stored here is done again on top. */
  const sync = () => {
    const now = readSave(box);
    readable ||= now.readable;
    if (!now.save || now.save.revision <= stored) return;
    save = now.save;
    stored = now.save.revision;
    for (const change of waiting) { const next = change(save); if (next) use(next); }
    info = infoFor(save);
  };
  const commit = (change: (save: Save) => Save | null): boolean => {
    const next = change(save);
    if (!next) return false;
    use(next);
    info = infoFor(save);
    waiting.push(change);
    // Never write over something that could not be read.
    saved = readable && storeSave(box, save);
    if (saved) { stored = save.revision; waiting = []; }
    meta.onChange?.();
    return true;
  };
  const meta: Meta = {
    get save() { return save; },
    get info() { return info; },
    get saved() { return saved; },
    onChange: null,
    act(action) {
      sync();
      return commit((from) => {
        const next = apply(from, action);
        if (!next) return null;
        const s: Draftable = { ...next };
        if (action.kind !== 'reset') payAchievements(s);
        return s;
      });
    },
    runConfig: (options) => runConfig(save, options),
    finish(result) {
      sync();
      const { rewards } = finishRun(save, result);
      commit((from) => finishRun(from, result).save);
      return rewards;
    },
    exportText: () => toText(save),
    importText(text) {
      const found = fromText(text);
      if (!found) return false;
      // It takes the next number here, whatever number it had on the other device.
      sync();
      return commit(() => found);
    },
  };
  return meta;
}
