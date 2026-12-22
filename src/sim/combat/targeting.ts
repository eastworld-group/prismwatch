import type { WeaponDef, WeaponId } from '../../contracts';
import { ENEMIES, TUNING, WEAPONS } from '../../data';
import type { Battle } from '../core/battle';

export const definitions = new Map<WeaponId, WeaponDef>(WEAPONS.map(def => [def.id, def]));
export const seekers = definitions.get('seeker-missiles')!;
export const radii = ENEMIES.map(enemy => enemy.radius);
const { gun } = TUNING;

// Within the lit and unlit groups, higher scores win. Split beams and volleys exclude previous picks.
export function target(run: Battle, def: WeaponDef, used?: Uint8Array, radius = 0): number {
  const { enemies: e } = run.state;
  let best = -1, score = -Infinity;
  for (let i = 0; i < e.count; i++) {
    if (e.hp[i]! <= 0 || e.y[i]! < 0 || used?.[i]) continue;
    if (best >= 0 && e.lit[i]! < e.lit[best]!) continue;
    const dx = e.x[i]! - gun.x, dy = e.y[i]! - gun.y;
    if (dx * dx + dy * dy > def.range * def.range) continue;
    let value: number;
    switch (def.id) {
      case 'seeker-missiles': value = -e.hp[i]!; break;
      case 'cryo-beam': value = e.y[i]!; break;
      case 'gravity-charge':
      case 'siege-rocket': value = run.grid.circle(e.x[i]!, e.y[i]!, radius); break;
      case 'scorch-jet':
      case 'rail-driver':
      case 'arc-coil': value = -(dx * dx + dy * dy); break;
      default: value = e.hp[i]!;
    }
    if (best < 0 || e.lit[i]! > e.lit[best]! || value > score || (value === score && e.id[i]! < e.id[best]!)) {
      best = i;
      score = value;
    }
  }
  return best;
}
