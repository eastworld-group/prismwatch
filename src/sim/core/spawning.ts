import { FIELD_W, type EnemyId, type StageDef } from '../../contracts';
import { ELITE, ENEMIES, FOES, STAGES, TUNING, WAVE, waveBudget } from '../../data';
import { fallVelocity } from '../foes/fall';
import { shelter, trio } from '../foes/tricks';
import type { Rng } from '../rng';
import type { Battle } from './battle';

export interface Spawn {
  tick: number;
  kind: number;
  points: number;
  elite: boolean;
  x: number;
  y?: number;
  hp: number;
}

type Wave = StageDef['waves'][number];
export const kinds = new Map(ENEMIES.map((def, i) => [def.id, i]));
const regular = ENEMIES.filter(def => def.points > 0);

/** How much tougher enemies get from this wave to the next. */
export const waveGrowth = (stage: number, wave: number) => wave < TUNING.hpGrowth.lateFrom ? TUNING.hpGrowth.early : TUNING.hpGrowth.late[Math.floor((stage - 1) / TUNING.hpGrowth.stages)]!;

type Crowd = Pick<Battle['rules'], 'horde' | 'hordeHp' | 'elites'>;
function appendWave(plan: Spawn[], rng: Rng, wave: Wave, start: number, growth: number, crowd?: Crowd) {
  const groups = [];
  for (const [kind, enemy] of ENEMIES.entries()) {
    let remaining = Math.ceil((wave.enemies[enemy.id] ?? 0) * (crowd?.horde ?? 1));
    while (remaining > 0) {
      const size = enemy.id === 'swarmer' ? Math.min(FOES.pack, remaining) : 1;
      groups.push({ kind, size, points: enemy.points, elite: false });
      remaining -= size;
    }
  }
  // Where elites lead every wave, it is the toughest machine of that wave.
  const leader = !wave.elite && !wave.boss && crowd?.elites ? groups.reduce((a, b) => b.points > a.points ? b : a).kind : -1;
  if (wave.elite) groups.push({ kind: kinds.get(wave.elite.enemy)!, size: 1, points: wave.elite.points, elite: true });
  else if (leader >= 0) groups.push({ kind: leader, size: 1, points: WAVE.elitePoints, elite: true });
  for (let i = groups.length - 1; i > 0; i--) {
    const other = rng.int(i + 1);
    [groups[i], groups[other]] = [groups[other]!, groups[i]!];
  }
  groups.forEach(({ kind, size, points, elite }, j) => {
    const tick = start + Math.floor(j * TUNING.spawnTicks / groups.length);
    const spacing = 2 * ENEMIES[kind]!.radius;
    const x = FOES.margin + rng.int(FIELD_W - 2 * FOES.margin - (size - 1) * spacing + 1);
    const hp = points * TUNING.hpPerPoint * growth * (wave.elite ? TUNING.eliteWaveHp : 1) * (crowd?.hordeHp ?? 1);
    for (let k = 0; k < size; k++) plan.push({ tick, kind, points, elite, x: x + k * spacing, hp });
  });
}

/** Health of machines on this wave, before the road and Ascension. */
export function stageGrowth(stage: number, wave: number) {
  let growth: number = TUNING.stageHp[stage - 1]!;
  if (stage === 1) growth *= TUNING.welcome[wave - 1] ?? 1;
  for (let w = 1; w < wave; w++) growth *= waveGrowth(stage, w);
  return growth;
}

/** Plans the wave that starts now. The road can have changed it a moment ago. */
export function scheduleWave(run: Battle) {
  const { state: s, combatRng: rng, plan } = run;
  plan.splice(0, run.cursor);
  run.cursor = 0;
  if (run.empty) return;
  appendWave(plan, rng, STAGES.find(d => d.id === s.config.stage)!.waves[s.wave - 1]!, s.tick, stageGrowth(s.config.stage, s.wave) * run.rules.hp, run.rules);
}

// Plan just one endless wave at its actual start tick. Overtime has no fixed length.
export function scheduleEndless(run: Battle) {
  const { state: s, combatRng: rng, plan } = run;
  plan.splice(0, run.cursor);
  run.cursor = 0;
  const elite = s.wave % WAVE.eliteEvery === 0
    ? { enemy: regular[rng.int(regular.length)]!.id, points: WAVE.elitePoints } : undefined;
  const enemies: Partial<Record<EnemyId, number>> = {};
  let budget = waveBudget(s.wave) - (elite?.points ?? 0);
  while (budget > 0) {
    let def = regular[rng.int(regular.length)]!;
    if (def.points * (def.points % 2 ? FOES.pack : 1) > budget) def = ENEMIES[kinds.get('scout')!]!;
    const count = def.points % 2 ? FOES.pack : 1;
    enemies[def.id] = (enemies[def.id] ?? 0) + count;
    budget -= count * def.points;
  }
  appendWave(plan, rng, { enemies, elite }, s.tick, run.growth * run.rules.hp, run.rules);
}

export function spawnEnemy(run: Battle, kind: number, hp: number, x: number, points = 0, elite = false,
  y = -ENEMIES[kind]!.radius * (elite ? ELITE.radius : 1)) {
  const { enemies: e, tick } = run.state;
  if (e.count >= e.capacity) return -1;
  const i = e.count++;
  const def = ENEMIES[kind]!;
  if (def.id === 'lodestone') hp *= FOES.lodestoneHp;
  e.id[i] = run.nextId++;
  e.kind[i] = kind;
  e.elite[i] = Number(elite);
  e.points[i] = points;
  e.shield[i] = hp * def.shieldShare;
  e.hp[i] = e.maxHp[i] = hp - e.shield[i]!;
  if (def.points > 0) e.shield[i]! += hp * run.rules.shield;
  e.x[i] = e.prevX[i] = x;
  e.y[i] = e.prevY[i] = y;
  e.slow[i] = e.cryoSlow[i] = 1;
  e.vx[i] = e.lockUntil[i] = 0;
  e.landingX[i] = x;
  if (def.id === 'warhead' || def.id === 'dart') {
    const left = Math.max(FOES.margin, x - FOES.slant);
    const right = Math.min(FIELD_W - FOES.margin, x + FOES.slant);
    e.landingX[i] = left + run.combatRng.float() * (right - left);
    fallVelocity(run, i);
  } else if (def.id === 'skipper') {
    // The side it goes to first.
    e.landingX[i] = run.combatRng.int(2) * FIELD_W;
  }
  e.lit[i] = e.cryoUntil[i] = e.frozenUntil[i] = e.cyanUntil[i] = e.timer[i] = e.held[i] = e.sheltered[i] = e.link[i] = 0;
  run.emit({ kind: 'spawn', tick, id: e.id[i]!, enemy: def.id });
  return i;
}

export function spawnDue(run: Battle) {
  const { enemies: e, tick } = run.state;
  while (e.count < e.capacity && run.cursor < run.plan.length) {
    const entry = run.plan[run.cursor]!;
    if (entry.tick > tick) break;
    run.cursor++;
    if (ENEMIES[entry.kind]!.id === 'triplets') trio(run, entry);
    else spawnEnemy(run, entry.kind, entry.hp, entry.x, entry.points, entry.elite, entry.y);
  }
  shelter(run);
}
