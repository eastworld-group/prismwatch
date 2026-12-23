import type { CreateSim } from '../../contracts';
import type { Draft } from '../run';
import { createBattle, type Battle } from './battle';
import { hash } from './hash';
import { send, step } from './step';

export function createSimWith(draft: Draft, slugs?: Battle['slugs']): CreateSim {
  return config => {
    const run = createBattle(config, draft);
    run.slugs = slugs;
    if (config.start) draft.begin(run, config.start);
    const { state, events } = run;
    return {
      state,
      send(command) { send(run, command); },
      step() { step(run); },
      drainEvents(into) {
        for (let i = 0; i < events.length; i++) into.push(events[i]!);
        events.length = 0;
      },
      hash() { return hash(run); },
      result() {
        if (state.phase !== 'won' && state.phase !== 'lost') return null;
        const won = state.phase === 'won';
        return {
          won, wavesCleared: won ? state.wave : state.wave - 1,
          ticks: state.tick, level: state.level, kills: state.kills, hp: state.hp, maxHp: state.maxHp, hurtBy: { ...run.hurtBy }, bombs: { ...run.bombs }, perfects: run.perfects, powerDamage: run.powerDamage,
          config: state.config, fusions: [...state.fusions], cards: [...state.cards],
          coins: state.coins, elites: run.elites, bosses: [...run.bosses], blocked: run.blocked, damageByWeapon: { ...run.damage },
          damageByTurret: { ...run.turretDamage },
        };
      },
    };
  };
}
