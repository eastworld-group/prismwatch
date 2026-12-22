import type { Command } from '../../contracts';
import { TUNING, WAVE } from '../../data';
import { baseHits, resolveDeaths } from '../combat/deaths';
import { finishFocus, focusCommand, releaseFinger, updateFocus } from '../combat/focus';
import { burn } from '../combat/ground';
import { flyProjectiles } from '../combat/projectiles';
import { advanceEnemies, expireSlows } from '../combat/statuses';
import { fireWeapons } from '../combat/weapons';
import type { Battle } from './battle';
import { aimBoss, startBoss, tickBoss } from '../foes/boss';
import { flyBolts, parkBolts, restoreBolts } from '../foes/bolts';
import { moveFoes, support } from '../foes/enemies';
import { scheduleEndless, spawnDue } from './spawning';

export function send(run: Battle, command: Command) {
  if (command.tick < run.state.tick) throw new Error('Command stamped for a past tick');
  // Earliest command at the end so consumption is just pop().
  const queue = run.commands;
  let i = queue.length;
  while (i > 0) {
    const other = queue[i - 1]!;
    if (other.tick > command.tick || (other.tick === command.tick && other.seq > command.seq)) break;
    queue[i] = other;
    i--;
  }
  queue[i] = command;
}

function applyCommands(run: Battle, drafting: boolean) {
  const { state, commands } = run;
  while (commands.length && commands[commands.length - 1]!.tick === state.tick) {
    const c = commands.pop()!;
    if (!drafting) {
      // weapons: if (c.kind === 'skill' && !state.skill.cooldown) useSkill(run);
      focusCommand(run, c);
    } else if (state.phase === 'draft' && (c.kind === 'pick' || c.kind === 'skip' || c.kind === 'ban' || c.kind === 'reroll')) {
      run.draft.command(run, c);
    }
  }
}

function hitBase(run: Battle, amount: number, x: number) {
  const s = run.state;
  if (!s.hp) return;
  // weapons: amount = absorb(run, amount, x); apply the same in combat/deaths.baseHits.
  if (amount <= 0) return;
  s.hp = Math.max(0, s.hp - amount);
  run.emit({ tick: s.tick, kind: 'base-hit', x, amount, hp: s.hp });
  // weapons: onBaseHit(run); also call after contact damage in combat/deaths.baseHits.
}

function nextWave(run: Battle) {
  const s = run.state;
  if (s.phase !== 'combat') return;
  s.wave++;
  s.waveTick = 0;
  if (s.config.endless) run.growth *= WAVE.endlessGrowth;
}

function finishTick(run: Battle, bossWave: boolean, cleared: boolean) {
  const s = run.state;
  s.tick++;
  s.waveTick++;
  if (!s.hp || (cleared && !s.config.endless)) {
    s.phase = s.hp ? 'won' : 'lost';
    run.emit({ tick: s.tick, kind: 'run-end', won: s.phase === 'won' });
    return;
  }
  if (bossWave ? !cleared : s.waveTick < TUNING.waveTicks) return;
  const repair = run.build.hooks.get('repair');
  const amount = run.build.flats.repair + (repair ? repair.params.perWave! * repair.copies : 0);
  s.hp = Math.min(s.maxHp, s.hp + amount * run.rules.repair);
  if (s.picksOwed > 0) {
    releaseFinger(run);
    run.draft.open(run);
  }
  nextWave(run);
}

export function step(run: Battle) {
  const s = run.state;
  if (s.phase === 'won' || s.phase === 'lost') return;
  if (s.phase === 'draft') {
    applyCommands(run, true);
    nextWave(run);
    return;
  }

  parkBolts(run);
  applyCommands(run, false);
  const bossWave = s.wave % TUNING.waves === 0;
  if (!s.waveTick) {
    run.emit({ tick: s.tick, kind: 'wave-start', wave: s.wave });
    if (s.config.endless && !bossWave) scheduleEndless(run);
  }
  if (bossWave && !s.boss) startBoss(run);
  spawnDue(run);
  run.grid.rebuild();
  // weapons: if (!s.waveTick) onWaveStart(run);
  updateFocus(run);
  aimBoss(run);
  expireSlows(run);
  support(run);
  // weapons: tickSkill(run);
  // weapons: in fireWeapons skip slots where isJammed(run, slot) is true.
  fireWeapons(run);
  flyProjectiles(run);
  burn(run);
  const hadBoss = !!s.boss;
  resolveDeaths(run);
  const cleared = hadBoss && !s.boss;
  if (!cleared) {
    advanceEnemies(run);
    flyBolts(run, hitBase);
    moveFoes(run);
    baseHits(run);
    if (s.hp) tickBoss(run, hitBase);
  }
  restoreBolts(run);
  finishFocus(run);
  finishTick(run, bossWave, cleared);
}
