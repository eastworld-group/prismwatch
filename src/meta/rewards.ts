import { FEATURES, type CrateId, type OrderState, type Rewards, type RunResult, type Save, type Unlock } from '../contracts';
import { CHAPTERS, CRATES, ECONOMY, FEATURE_UNLOCK, LESSON, MILESTONES, STAGES, STAR_GOALS, starPay, TUNING, PROGRESSION } from '../data';
import { countRun, fillOrders, orderById, payAchievements, waveReached } from './counts';
import { looseGear, receive } from './gear';
import { nextGoal } from './info';
import { hasFeature, type Draft } from './progression';

export function finishRun(save: Save, r: RunResult): { save: Save; rewards: Rewards } {
  const s: Draft = { ...save, runs: save.runs + 1 };
  const unlocks: Unlock[] = [], parts: { label: string; amount: number }[] = [], crates: { crate: CrateId; why: string }[] = [];
  const { stage, endless, ascension, seed } = r.config;
  const firstWin = r.won && !endless && !save.stagesWon.includes(stage);
  const waves = Math.min(r.wavesCleared, endless ? ECONOMY.endlessWaves : TUNING.waves);
  const payingStage = endless ? Math.max(1, ...save.stagesWon) : stage;
  const scale = (1 + ECONOMY.perStage * (payingStage - 1)) * (1 + ECONOMY.perAscension * ascension);
  const add = (label: string, amount: number) => {
    if (Math.round(amount) > 0) parts.push({ label, amount: Math.round(amount) });
  };
  const award = (crate: CrateId, why: string) => {
    crates.push({ crate, why });
    s.crates = { ...s.crates, [crate]: s.crates[crate] + 1 };
    unlocks.push({ kind: 'crate', id: crate, title: CRATES[crate].name, text: why });
  };
  add('Run finished', ECONOMY.base * scale);
  add(`${waves} ${waves === 1 ? 'wave' : 'waves'}`, waves * ECONOMY.perWave * scale);
  add('Attacks stopped', r.blocked * ECONOMY.perBlocked * scale);
  if (r.won) add('Victory', ECONOMY.win * scale);
  if (firstWin) add('First win here', ECONOMY.firstWin * scale);
  add('Found in battle', r.coins);

  const stars = endless ? [] : STAR_GOALS.map(({ text, met }, i) => {
    const owned = save.stars[stage]?.includes(i) ?? false;
    const fresh = !owned && met(r);
    return { text, have: owned || fresh, fresh };
  });
  const earned = stars.filter(star => star.fresh).length;
  if (earned) {
    const owned = stars.flatMap((star, i) => star.have ? [i] : []);
    s.stars = { ...s.stars, [stage]: owned };
    add(earned === 1 ? '1 star' : `${earned} stars`, earned * starPay(stage));
    if (owned.length === STAR_GOALS.length) award('prime', `All stars on stage ${stage}`);
  }

  const gear = looseGear(seed, Math.floor(r.wavesCleared / ECONOMY.wavesPerPiece) + Math.min(r.elites, ECONOMY.piecesFromElites));
  receive(s, gear);
  let newBest: boolean;
  if (endless) {
    newBest = waveReached(r) > s.bestEndless;
    s.bestEndless = Math.max(s.bestEndless, waveReached(r));
  } else {
    const previous = s.bestWave[stage] ?? 0;
    newBest = r.wavesCleared > previous;
    s.bestWave = { ...s.bestWave, [stage]: Math.max(previous, r.wavesCleared) };
    if (r.won) s.losses = Object.fromEntries(Object.entries(s.losses).filter(([id]) => Number(id) !== stage));
    else if (!s.stagesWon.includes(stage) && r.wavesCleared >= LESSON.fromWave) s.losses = { ...s.losses, [stage]: (s.losses[stage] ?? 0) + 1 };
    for (const { wave, crate } of MILESTONES) {
      const id = `${stage}:${wave}`;
      if (wave > r.wavesCleared || s.milestones.includes(id)) continue;
      s.milestones = [...s.milestones, id];
      award(crate, `Wave ${wave}`);
    }
    if (firstWin) {
      s.stagesWon = [...s.stagesWon, stage].sort((a, b) => a - b);
      const { trophy } = STAGES.find(d => d.id === stage)!;
      unlocks.push({ kind: 'trophy', id: String(stage), title: 'Boss trophy', text: `${trophy.text}, for good` });
      const next = STAGES.find(d => d.id === stage + 1);
      if (next) unlocks.push({ kind: 'stage', id: String(next.id), title: next.name, text: `Stage ${next.id} is open` });
      if (CHAPTERS.some(c => c.last === stage)) award('prime', 'Chapter finished');
    }
    if (r.won && stage === STAGES.at(-1)!.id) s.ascensionBest = Math.max(s.ascensionBest, ascension);
  }

  const counts = countRun(r), life = { ...s.counts };
  for (const [key, value] of Object.entries(counts)) life[key] = (life[key] ?? 0) + value;
  s.counts = life;
  let orderPay = 0;
  const left: OrderState[] = [];
  for (const o of s.orders) {
    const d = orderById.get(o.id)!, got = counts[d.count] ?? 0;
    const progress = d.oneRun ? Math.max(o.progress, got) : o.progress + got;
    if (progress < d.need) { left.push({ id: o.id, progress }); continue; }
    orderPay += d.coins;
    s.ordersDone++;
    unlocks.push({ kind: 'order', id: d.id, title: 'Mission done', text: d.text });
    if (s.ordersDone % PROGRESSION.missionsPerCrate === 0) award('salvage', 'Missions');
  }
  s.orders = left;
  fillOrders(s, save.orders);
  add('Missions', orderPay);
  for (const f of FEATURES) {
    if (!hasFeature(save, f) && hasFeature(s, f)) {
      unlocks.push({ kind: 'feature', id: f, title: FEATURE_UNLOCK[f].title, text: FEATURE_UNLOCK[f].text });
    }
  }
  s.coins += parts.reduce((sum, p) => sum + p.amount, 0);
  const done = payAchievements(s);
  add('Achievements', done.reduce((sum, a) => sum + a.coins, 0));
  for (const a of done) unlocks.push({ kind: 'achievement', id: a.id, title: a.name, text: a.text });
  return { save: s, rewards: { coins: s.coins - save.coins, parts, gear, crates, unlocks, stars, newBest, next: nextGoal(s) } };
}
