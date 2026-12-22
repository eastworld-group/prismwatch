import { FIELD_W, type StageDef } from '../../contracts';
import { ELITE, ENEMIES, TUNING } from '../../data';
import type { Rng } from '../rng';
import type { Battle } from './battle';

interface Spawn {
  tick: number;
  kind: number;
  points: number;
  elite: boolean;
  x: number;
  hp: number;
}

// Prepare the whole timeline once. If a wave backs up, its remaining entries stay at the front.
export function schedule(stage: StageDef, rng: Rng): Spawn[] {
  const plan: Spawn[] = [];
  let growth = 1;
  for (let i = 1; i < stage.id; i++) growth *= TUNING.hpGrowthPerStage;

  stage.waves.forEach((wave, index) => {
    const groups = [];
    for (const [kind, enemy] of ENEMIES.entries()) {
      let remaining = wave.enemies[enemy.id] ?? 0;
      while (remaining > 0) {
        const size = enemy.id === 'swarmer' ? Math.min(2, remaining) : 1;
        groups.push({ kind, size, points: enemy.points, elite: false });
        remaining -= size;
      }
    }
    if (wave.elite) {
      const kind = ENEMIES.findIndex(e => e.id === wave.elite!.enemy);
      groups.push({ kind, size: 1, points: wave.elite.points, elite: true });
    }
    for (let i = groups.length - 1; i > 0; i--) {
      const other = rng.int(i + 1);
      [groups[i], groups[other]] = [groups[other]!, groups[i]!];
    }
    groups.forEach(({ kind, size, points, elite }, j) => {
      const tick = index * TUNING.waveTicks + Math.floor(j * TUNING.spawnTicks / groups.length);
      const spacing = 2 * ENEMIES[kind]!.radius;
      const margin = 40;
      const x = margin + rng.int(FIELD_W - 2 * margin - (size - 1) * spacing + 1);
      const hp = points * TUNING.hpPerPoint * growth * (wave.elite ? TUNING.eliteWaveHp : 1);
      for (let k = 0; k < size; k++) plan.push({ tick, kind, points, elite, x: x + k * spacing, hp });
    });
    growth *= TUNING.hpGrowthPerWave;
  });
  return plan;
}

export function spawnDue(run: Battle) {
  const { enemies: e, tick } = run.state;
  while (e.count < e.capacity && run.cursor < run.plan.length) {
    const entry = run.plan[run.cursor]!;
    if (entry.tick > tick) break;
    run.cursor++;
    const i = e.count++;
    const def = ENEMIES[entry.kind]!;
    e.id[i] = run.nextId++;
    e.kind[i] = entry.kind;
    e.elite[i] = Number(entry.elite);
    e.points[i] = entry.points;
    e.hp[i] = e.maxHp[i] = entry.hp;
    e.shield[i] = entry.hp * def.shieldShare;
    e.x[i] = e.prevX[i] = entry.x;
    e.y[i] = e.prevY[i] = -def.radius * (entry.elite ? ELITE.radius : 1);
    e.lit[i] = e.cryoUntil[i] = e.frozenUntil[i] = e.cyanUntil[i] = 0;
    e.slow[i] = e.cryoSlow[i] = 1;
    run.emit({ kind: 'spawn', tick, id: e.id[i]!, enemy: def.id });
  }
}
