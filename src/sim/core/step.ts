import type { Command } from '../../contracts';
import { TUNING, WAVE } from '../../data';
import { baseHits, resolveDeaths } from '../combat/deaths';
import { finishFocus, focusCommand, releaseFinger, updateFocus } from '../combat/focus';
import { burn } from '../combat/ground';
import { flyProjectiles } from '../combat/projectiles';
import { advanceEnemies, expireSlows } from '../combat/statuses';
import { absorb, fireWeapons, onBaseHit } from '../combat/weapons';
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

const forDraft = (c: Command) => c.kind === 'pick' || c.kind === 'skip' || c.kind === 'ban' || c.kind === 'reroll';

function applyCommands(run: Battle) {
  const { state, commands } = run;
  while (commands.length && commands[commands.length - 1]!.tick === state.tick) focusCommand(run, commands.pop()!);
}

// The tick stands still in a draft and combat goes on from the same one, so stop as soon as the draft closes.
// A touch during a draft must not reach the battle, but switching Auto-Lock on is a setting and counts.
function applyDraft(run: Battle) {
  const { state, commands } = run;
  while (state.phase === 'draft' && commands.length && commands[commands.length - 1]!.tick === state.tick) {
    const c = commands.pop()!;
    if (forDraft(c)) run.draft.command(run, c);
    else if (c.kind === 'auto-focus') focusCommand(run, c);
  }
}

function hitBase(run: Battle, amount: number, x: number) {
  const s = run.state;
  if (!s.hp) return;
  amount = absorb(run, amount, x);
  if (amount <= 0) return;
  s.hp = Math.max(0, s.hp - amount);
  onBaseHit(run);
  run.emit({ tick: s.tick, kind: 'base-hit', x, amount, hp: s.hp });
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
    applyDraft(run);
    nextWave(run);
    return;
  }

  parkBolts(run);
  applyCommands(run);
  const bossWave = s.wave % TUNING.waves === 0;
  if (!s.waveTick) {
    run.emit({ tick: s.tick, kind: 'wave-start', wave: s.wave });
    if (s.config.endless && !bossWave) scheduleEndless(run);
  }
  if (bossWave && !s.boss) startBoss(run);
  spawnDue(run);
  run.grid.rebuild();
  updateFocus(run);
  aimBoss(run);
  expireSlows(run);
  support(run);
  fireWeapons(run);
  flyProjectiles(run);
  burn(run);
  const hadBoss = !!s.boss;
  resolveDeaths(run);
  if (!hadBoss || s.boss) {
    advanceEnemies(run);
    flyBolts(run, hitBase);
    // A bolt can break the barrier, and its burst can kill. Settle that before anything moves in the pool.
    resolveDeaths(run);
    moveFoes(run);
    baseHits(run);
    if (s.hp) tickBoss(run, hitBase);
  }
  // Before the bolts return, because a skill can still launch missiles and bolts must stay last in the pool.
  finishFocus(run);
  restoreBolts(run);
  // Read last: a burst or a skill can kill the boss after the main round of deaths.
  finishTick(run, bossWave, hadBoss && !s.boss);
}
