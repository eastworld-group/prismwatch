import type { Save } from '../../src/contracts';
import { ECONOMY, MODULES, ROBOT_MAX, TREE, WEAPONS, WEAPON_MAX, WEAPON_UNLOCK } from '../../src/data';
import { runConfig } from '../../src/meta';
import { newSave } from '../../src/meta/save';
import { Rng } from '../../src/sim/rng';

export interface Options {
  save?: 'fresh' | 'mid' | 'max';
  loadout?: 'default' | 'random';
  endless?: boolean;
}

export function botConfig(seed: number, stage: number, options: Options = {}) {
  let save: Save = newSave();
  const { save: tier = 'fresh', loadout = 'default', endless = false } = options;
  if (tier !== 'fresh' || loadout === 'random') {
    const level = tier === 'fresh' ? 1 : tier === 'mid' ? WEAPON_MAX / 2 : WEAPON_MAX;
    const ids = WEAPONS.map(w => w.id);
    // Synthetic loadout experiments have access to the full arsenal at the selected level.
    if (loadout === 'random') {
      const rng = new Rng(seed ^ 0x7259abef);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = rng.int(i + 1);
        [ids[i], ids[j]] = [ids[j]!, ids[i]!];
      }
    } else ids.sort((a, b) => WEAPON_UNLOCK[a] - WEAPON_UNLOCK[b]);
    const equipped = tier === 'fresh' ? [] : ['war-drum', 'giant-killer', 'hair-trigger'].slice(0, tier === 'mid' ? 2 : 3);
    save = {
      ...save, robots: { rook: tier === 'fresh' ? 1 : tier === 'mid' ? ROBOT_MAX / 2 : ROBOT_MAX },
      weapons: Object.fromEntries(ids.map(id => [id, { level, traits: Array(Math.floor(level / 5)).fill(0) }])),
      loadout: ids.slice(0, ECONOMY.slots), equipped, modules: tier === 'fresh' ? [] : MODULES.map(m => m.id),
      tree: TREE.filter(n => tier === 'max' || (tier === 'mid' && n.step <= 4)).map(n => n.id),
    };
  }
  return runConfig(save, { seed, stage, endless });
}
