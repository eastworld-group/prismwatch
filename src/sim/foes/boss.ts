import { FIELD_W, type BossAttackDef, type BossDef, type EnemyId, type HurtBy } from '../../contracts';
import { BOSS, BOSSES, ENEMIES, FOES, restingTrait, STAGES, TUNING, WAVE } from '../../data';
import type { Battle } from '../core/battle';
import { hasNest } from '../core/roads';
import { kinds, spawnEnemy } from '../core/spawning';
import { triangle } from './enemies';

const definitions = new Map(BOSSES.map(b => [b.id, b]));

// Keep warning orientation and the net timer in the replay hash.
type BossClock = Battle['bossClock'] & { tangleUntil?: number; flipped?: boolean };

export function tangled(run: Battle) {
  const clock: BossClock = run.bossClock;
  return run.state.tick < (clock.tangleUntil ?? 0);
}

// Reflect the target instead of the ray so steering and filling use the same geometry.
export function markTargetX(run: Battle, index: number) {
  const { boss, enemies: e } = run.state;
  if (!boss?.attack) return null;
  const attack = boss.attack, mark = attack.marks[index]!;
  if (mark.open === false || mark.lit >= mark.need || (attack.rule === 'true-one' && index !== attack.real)) return null;
  return attack.rule === 'mirror' ? 2 * e.x[e.id.indexOf(boss.id)]! - mark.x : mark.x;
}

export function startBoss(run: Battle) {
  const { state: s } = run;
  if (s.enemies.count === s.enemies.capacity) return;
  const wave = s.config.endless ? undefined : STAGES.find(stage => stage.id === s.config.stage)!.waves[s.wave - 1];
  const final = s.wave % TUNING.waves === 0, nest = !final && !wave?.mini && hasNest(run, s.wave);
  // A nest holds a boss this chapter has shown already.
  const known = s.config.endless ? BOSSES : BOSSES.slice(0, Math.max(1, s.config.stage - 1));
  const mini = !!wave?.mini || nest;
  const bossId = nest ? known[run.combatRng.int(known.length)]!.id : wave?.mini ?? wave?.boss;
  const def = s.config.endless && final ? BOSSES[(s.wave / TUNING.waves - 1) % BOSSES.length] : bossId && definitions.get(bossId);
  if (!def) return;
  let hp = def.hp * run.rules.hp * TUNING.bossHp;
  if (s.config.endless) {
    // The first boss already includes 14 waves of growth.
    for (let n = TUNING.waves; n < s.wave; n++) hp *= WAVE.endlessGrowth;
  } else hp *= TUNING.stageHp[s.config.stage - 1]!;
  if (mini) hp *= BOSS.miniHp;
  const i = spawnEnemy(run, kinds.get(def.id)!, hp, FIELD_W / 2, 0, mini, -def.radius * (mini ? BOSS.miniSize : 1));
  const id = s.enemies.id[i]!;
  s.boss = { id, boss: def.id, attack: null, stunned: 0, second: false, mini, trait: restingTrait() };
  const clock = run.bossClock;
  clock.start = s.tick;
  clock.rest = clock.sway = clock.next = 0;
  run.emit({ tick: s.tick, kind: 'boss-start', boss: def.id, id });
}

export function isBoss(run: Battle, i: number) {
  const boss = run.state.boss;
  return boss !== null && boss.id === run.state.enemies.id[i];
}

// Combat hooks. Scale raw hits before armour, and skip the jammed slot before firing.
export function hitScale(run: Battle, i: number) {
  if (!isBoss(run, i)) return 1;
  return run.build.stats['boss-damage'] * (run.state.boss!.stunned ? BOSS.exposed : 1);
}

export function isJammed(run: Battle, slot: number) {
  return run.bossClock.jamSlot === slot && run.state.tick < run.bossClock.jamUntil;
}

function escorts(run: Battle, i: number, enemy: EnemyId, count: number) {
  const kind = kinds.get(enemy)!, points = ENEMIES[kind]!.points;
  const hp = run.state.enemies.maxHp[i]! * points / BOSS.escortPoints;
  for (let j = 0; j < count; j++) {
    const x = FOES.margin + run.combatRng.int(FIELD_W - 2 * FOES.margin + 1);
    if (spawnEnemy(run, kind, hp, x, points) < 0) break;
  }
}

function current(def: BossDef, index: number) {
  return def.attacks[index] ?? def.second.attacks[index - def.attacks.length]!;
}

function isOpen(mark: BossAttackDef['marks'][number], progress: number) {
  return !mark.open || (progress >= mark.open[0] && progress < mark.open[1]);
}

function resolve(run: Battle, i: number, def: BossDef, stopped: boolean,
  hitBase: (run: Battle, amount: number, x: number, by: HurtBy) => void) {
  const s = run.state, clock: BossClock = run.bossClock;
  const { enemies: e, boss, tick } = s;
  if (!boss?.attack) return;
  const { hit, restTicks, id } = current(def, clock.next);
  run.emit({ tick, kind: 'boss-attack', attack: id, stopped, x: e.x[i]!, y: e.y[i]! });
  clock.rest = Math.round(restTicks * (boss.second ? def.second.rest : 1));
  if (!boss.mini) clock.next = (clock.next + 1) % (def.attacks.length + (boss.second ? def.second.attacks.length : 0));
  if (stopped) {
    run.blocked++;
    boss.stunned = boss.second && id === 'pour' ? BOSS.pourStun : BOSS.stun;
    clock.rest = Math.max(boss.stunned, clock.rest + boss.attack.warnTicks - boss.attack.tick);
  } else {
    if (hit.damage) {
      const mark = boss.attack.marks[0]!;
      const share = boss.attack.rule === 'part' ? 1 - mark.lit / mark.need : 1;
      hitBase(run, hit.damage * share * run.rules.bossDamage, e.x[i]!, 'boss');
    }
    if (hit.tangleTicks) clock.tangleUntil = tick + 1 + hit.tangleTicks;
    if (hit.spawn) escorts(run, i, hit.spawn.enemy, hit.spawn.count);
    // A boss that out-heals the player would stall the run, so overtime ends all mending.
    const mends = tick - clock.start < run.rules.overtime;
    if (hit.heal && mends) e.hp[i] = Math.min(e.maxHp[i]!, e.hp[i]! + e.maxHp[i]! * hit.heal);
    if (hit.shield && mends) e.shield[i]! += e.maxHp[i]! * hit.shield;
    if (hit.jamTicks) {
      clock.jamSlot = run.combatRng.int(s.weapons.length);
      clock.jamUntil = tick + 1 + hit.jamTicks;
      s.weapons[clock.jamSlot]!.targets.length = 0;
    }
  }
  boss.attack = null;
}

// Advance after deaths so a killing shot on the last warning tick cancels the attack.
// Warning tick zero is shown to the player before the first tick of aim is counted.
export function tickBoss(run: Battle, hitBase: (run: Battle, amount: number, x: number, by: HurtBy) => void) {
  const s = run.state, clock: BossClock = run.bossClock;
  const { boss, tick, enemies: e } = s;
  if (!boss) return;
  const i = e.id.indexOf(boss.id), def = definitions.get(boss.boss)!;
  const age = tick - clock.start + 1;
  if (boss.mini && age >= BOSS.miniTicks) {
    s.boss = null;
    run.removeEnemy(i);
    return;
  }
  if (!boss.mini && !boss.second && e.hp[i]! < BOSS.secondAt * e.maxHp[i]!) {
    boss.second = true;
    run.emit({ tick, kind: 'boss-second' });
  }
  // The boss cannot be displaced or frozen. Only its drift responds to slows.
  e.frozenUntil[i] = 0;
  const cryo = tick < e.cryoUntil[i]! ? 1 - e.cryoSlow[i]! : 0;
  const cyan = tick < e.cyanUntil[i]! ? TUNING.fusion.cyan.slow : 0;
  e.slow[i] = 1 - BOSS.slowShare * Math.max(cryo, cyan);
  if (age > BOSS.arrival && !boss.stunned) clock.sway += e.slow[i]!;
  e.x[i] = FIELD_W / 2 + def.sway * triangle(clock.sway, BOSS.swayTicks);
  const size = boss.mini ? BOSS.miniSize : 1;
  const radius = def.radius * size;
  e.y[i] = age >= BOSS.arrival ? def.y : -radius + (def.y + radius) * age / BOSS.arrival;
  if (age < BOSS.arrival) return;

  const overtime = boss.mini ? -1 : age - run.rules.overtime;
  if (overtime >= 0 && overtime % BOSS.escortInterval === 0) escorts(run, i, BOSS.escort, BOSS.escortCount);
  const rage = overtime - BOSS.rage;
  if (rage >= 0 && rage % BOSS.escortInterval === 0) hitBase(run, BOSS.rageDamage * (1 + rage / BOSS.escortInterval), e.x[i]!, 'boss');
  if (boss.stunned) boss.stunned--;
  if (clock.rest > 0 && --clock.rest > 0) return;
  const attack = current(def, clock.next);
  if (!boss.attack) {
    const warnTicks = attack.warnTicks - run.rules.warningCut;
    if (boss.mini && age + warnTicks >= BOSS.miniTicks) return;
    clock.flipped = boss.second;
    boss.attack = {
      id: attack.id, tick: 0, warnTicks, rule: attack.rule ?? 'all',
      real: attack.real ?? (attack.rule === 'true-one' ? run.combatRng.int(attack.marks.length) : 0),
      marks: attack.marks.map(m => ({
        x: e.x[i]! + (boss.second ? -m.x : m.x) * size, y: e.y[i]! + m.y * size,
        radius: m.radius * size, need: m.need, lit: 0, open: isOpen(m, 0),
      })),
    };
    run.emit({ tick, kind: 'boss-warning', attack: attack.id, ticks: warnTicks });
    return;
  }
  const warning = boss.attack;
  const progress = ++warning.tick / warning.warnTicks;
  let stopped = true;
  // Keep the side chosen at warning time, even if the phase changes mid-sweep.
  for (let j = 0; j < warning.marks.length; j++) {
    const mark = warning.marks[j]!, m = attack.marks[j]!;
    if (m.to) {
      mark.x = e.x[i]! + (m.x + (m.to.x - m.x) * progress) * (clock.flipped ? -size : size);
      mark.y = e.y[i]! + (m.y + (m.to.y - m.y) * progress) * size;
    } else mark.x += e.x[i]! - e.prevX[i]!;
    mark.open = isOpen(m, progress);
    if (mark.lit < mark.need && (warning.rule !== 'true-one' || j === warning.real)) stopped = false;
  }
  if (stopped || warning.tick >= warning.warnTicks) resolve(run, i, def, stopped, hitBase);
}
