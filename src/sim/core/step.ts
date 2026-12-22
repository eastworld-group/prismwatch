import type { Command } from '../../contracts';
import { TUNING } from '../../data';
import { baseHits, resolveDeaths } from '../combat/deaths';
import { finishFocus, focusCommand, releaseFinger, updateFocus } from '../combat/focus';
import { burn } from '../combat/ground';
import { flyProjectiles } from '../combat/projectiles';
import { advanceEnemies, expireSlows } from '../combat/statuses';
import { fireWeapons } from '../combat/weapons';
import type { Battle } from './battle';
import { spawnDue } from './spawning';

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
    if (!drafting) focusCommand(run, c);
    else if (state.phase === 'draft' && (c.kind === 'pick' || c.kind === 'skip' || c.kind === 'ban' || c.kind === 'reroll')) {
      run.draft.command(run, c);
    }
  }
}

function nextWave(run: Battle) {
  const s = run.state;
  if (s.phase === 'combat' && s.waveTick === TUNING.waveTicks && s.wave < TUNING.waves) {
    s.wave++;
    s.waveTick = 0;
  }
}

function finishTick(run: Battle) {
  const s = run.state;
  s.tick++;
  // Keep the final wave bar full while stragglers are alive, paying the wave break only once.
  const endOfWave = s.waveTick === TUNING.waveTicks - 1;
  if (s.waveTick < TUNING.waveTicks) s.waveTick++;
  if (endOfWave && s.hp > 0) {
    const repair = run.build.hooks.get('repair');
    s.hp = Math.min(s.maxHp, s.hp + run.build.flats.repair + (repair ? repair.params.perWave! * repair.copies : 0));
  }
  const cleared = s.wave === TUNING.waves && s.waveTick >= TUNING.waveTicks
    && !s.enemies.count && run.cursor === run.plan.length;
  if (!s.hp || cleared) {
    s.phase = s.hp ? 'won' : 'lost';
    run.emit({ tick: s.tick, kind: 'run-end', won: s.phase === 'won' });
    return;
  }
  if (endOfWave && s.picksOwed > 0) {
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

  applyCommands(run, false);
  if (!s.waveTick) run.emit({ tick: s.tick, kind: 'wave-start', wave: s.wave });
  spawnDue(run);
  run.grid.rebuild();
  updateFocus(run);
  expireSlows(run);
  fireWeapons(run);
  flyProjectiles(run);
  burn(run);
  resolveDeaths(run);
  advanceEnemies(run);
  baseHits(run);
  finishFocus(run);
  finishTick(run);
}
