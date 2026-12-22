import { FIELD_W, type BossDef, type EnemyId } from '../../contracts';
import { BOSS, BOSSES, ENEMIES, FOES, STAGES, TUNING, WAVE } from '../../data';
import type { Battle } from '../core/battle';
import { kinds, spawnEnemy } from '../core/spawning';
import { triangle } from './enemies';

const definitions = new Map(BOSSES.map(b => [b.id, b]));
const { focus, gun } = TUNING;

export function startBoss(run: Battle) {
  const { state: s, combatRng } = run;
  if (s.enemies.count === s.enemies.capacity) return;
  const def = s.config.endless
    ? BOSSES[combatRng.int(BOSSES.length)]!
    : definitions.get(STAGES.find(stage => stage.id === s.config.stage)!.waves[s.wave - 1]!.boss!)!;
  let hp = def.hp * run.rules.hp;
  if (s.config.endless) {
    // The first boss already includes 14 waves of growth.
    for (let n = TUNING.waves; n < s.wave; n++) hp *= WAVE.endlessGrowth;
  } else hp *= TUNING.stageHp[s.config.stage - 1]!;
  const i = spawnEnemy(run, kinds.get(def.id)!, hp, FIELD_W / 2);
  const id = s.enemies.id[i]!;
  s.boss = { id, boss: def.id, attack: null, stunned: 0, second: false };
  const clock = run.bossClock;
  clock.start = s.tick;
  clock.rest = clock.sway = clock.next = 0;
  s.focus.light = s.focus.capacity;
  run.depleted = false;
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

function covers(x: number, y: number, ax: number, ay: number, threshold: number) {
  const dx = x - gun.x, dy = y - gun.y;
  const dot = ax * dx + ay * dy;
  return y >= 0 && dot > 0 && dot * dot >= threshold * (dx * dx + dy * dy);
}

// updateFocus owns charge and manual priority. During a warning, redirect its
// automatic aim and the corresponding lit flags before any weapon selects a target.
export function aimBoss(run: Battle) {
  const { boss, focus: f, enemies: e } = run.state;
  if (!boss?.attack || !f.active) return;
  const marks = boss.attack.marks;
  if (f.byAuto) {
    for (const mark of marks) {
      if (mark.lit >= mark.need) continue;
      f.x = mark.x;
      f.y = mark.y;
      break;
    }
  }
  const ax = f.x - gun.x, ay = f.y - gun.y;
  const threshold = (ax * ax + ay * ay) * focus.halfAngleCos * focus.halfAngleCos;
  if (f.byAuto) {
    for (let i = 0; i < e.count; i++) e.lit[i] = Number(covers(e.x[i]!, e.y[i]!, ax, ay, threshold));
  }
  for (const mark of marks) {
    if (!covers(mark.x, mark.y, ax, ay, threshold)) continue;
    mark.lit = Math.min(mark.need, mark.lit + (f.byAuto ? BOSS.autoFill : 1));
    e.lit[e.id.indexOf(boss.id)] = 1;
  }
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

function resolve(run: Battle, i: number, def: BossDef, stopped: boolean,
  hitBase: (run: Battle, amount: number, x: number) => void) {
  const { state: s, bossClock: clock } = run;
  const { enemies: e, boss, tick } = s;
  if (!boss?.attack) return;
  const { hit, restTicks, id } = current(def, clock.next);
  run.emit({ tick, kind: 'boss-attack', attack: id, stopped, x: e.x[i]!, y: e.y[i]! });
  clock.rest = Math.round(restTicks * (boss.second ? def.second.rest : 1));
  clock.next = (clock.next + 1) % (def.attacks.length + (boss.second ? def.second.attacks.length : 0));
  if (stopped) {
    run.blocked++;
    boss.stunned = BOSS.stun;
    clock.rest = Math.max(BOSS.stun, clock.rest + boss.attack.warnTicks - boss.attack.tick);
    s.focus.light = Math.min(s.focus.capacity, s.focus.light + BOSS.refund);
  } else {
    if (hit.damage) hitBase(run, hit.damage * run.rules.bossDamage, e.x[i]!);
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
export function tickBoss(run: Battle, hitBase: (run: Battle, amount: number, x: number) => void) {
  const { state: s, bossClock: clock } = run;
  const { boss, tick, enemies: e } = s;
  if (!boss) return;
  const i = e.id.indexOf(boss.id), def = definitions.get(boss.boss)!;
  const age = tick - clock.start + 1;
  if (!boss.second && e.hp[i]! < BOSS.secondAt * e.maxHp[i]!) {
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
  e.y[i] = age >= BOSS.arrival ? def.y : -def.radius + (def.y + def.radius) * age / BOSS.arrival;
  if (age < BOSS.arrival) return;

  const overtime = age - run.rules.overtime;
  if (overtime >= 0 && overtime % BOSS.escortInterval === 0) escorts(run, i, BOSS.escort, BOSS.escortCount);
  const rage = overtime - BOSS.rage;
  if (rage >= 0 && rage % BOSS.escortInterval === 0) hitBase(run, BOSS.rageDamage * (1 + rage / BOSS.escortInterval), e.x[i]!);
  if (boss.stunned) boss.stunned--;
  if (clock.rest > 0 && --clock.rest > 0) return;
  const attack = current(def, clock.next);
  if (!boss.attack) {
    const warnTicks = attack.warnTicks - run.rules.warningCut;
    boss.attack = {
      id: attack.id, tick: 0, warnTicks,
      marks: attack.marks.map(m => ({
        x: e.x[i]! + (boss.second ? -m.x : m.x), y: e.y[i]! + m.y, radius: m.radius, need: m.need, lit: 0,
      })),
    };
    run.emit({ tick, kind: 'boss-warning', attack: attack.id, ticks: warnTicks });
    return;
  }
  const warning = boss.attack;
  warning.tick++;
  let stopped = true;
  // Keep the side chosen at warning time, even if the phase changes mid-sweep.
  for (const mark of warning.marks) {
    mark.x += e.x[i]! - e.prevX[i]!;
    if (mark.lit < mark.need) stopped = false;
  }
  if (stopped || warning.tick >= warning.warnTicks) resolve(run, i, def, stopped, hitBase);
}
