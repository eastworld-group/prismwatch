import type { EnemyPool, WeaponDef, WeaponId } from '../../contracts';
import { bodyShare, BOSS, BOSSES, ELITE, ENEMIES, isShut, TUNING, WEAPONS } from '../../data';
import type { Battle } from '../core/battle';

export const definitions = new Map<WeaponId, WeaponDef>(WEAPONS.map(def => [def.id, def]));
export const seekers = definitions.get('seeker-missiles')!;
const { gun } = TUNING;

const lodestone = ENEMIES.findIndex(def => def.id === 'lodestone'), shutter = ENEMIES.findIndex(def => def.id === 'shutter');
const isBossKind = ENEMIES.map(def => BOSSES.some(b => b.id === def.id));
/** Elites are bigger. A boss marked as an elite is the small one. */
export function radiusOf(e: EnemyPool, i: number) {
  const kind = e.kind[i]!;
  return ENEMIES[kind]!.radius * bodyShare(kind, e.timer[i]!) * (e.elite[i] ? isBossKind[kind] ? BOSS.miniSize : ELITE.radius : 1);
}

/** A Shutter that is closed now, so hardly worth a shot. */
export const shut = (e: EnemyPool, i: number) => e.kind[i] === shutter && isShut(e.timer[i]!);

export function target(run: Battle, def: WeaponDef, used?: Uint8Array, radius = 0, aimed = false, range = def.range): number {
  const { enemies: e, aim } = run.state;
  const crowd = def.id === 'gravity-charge' || def.id === 'siege-rocket';
  const homing = def.id === seekers.id;
  const preferLock = !crowd && def.id !== 'cryo-beam' && !(aimed && def.id === 'lance-laser');
  let best = -1, score = -Infinity;
  for (let i = 0; i < e.count; i++) {
    if (e.hp[i]! <= 0 || e.y[i]! < 0 || used?.[i]) continue;
    const dx = e.x[i]! - gun.x, dy = e.y[i]! - gun.y;
    if (dx * dx + dy * dy > range * range) continue;
    // A Lodestone draws every homing shot, even past a locked machine.
    const drawn = homing && best >= 0 ? Number(e.kind[i] === lodestone) - Number(e.kind[best] === lodestone) : 0;
    // Whoever chooses for himself leaves a closed Shutter for later. A crowd, or where the hand points, counts for more.
    const open = best < 0 || crowd || aimed ? 0 : Number(shut(e, best)) - Number(shut(e, i));
    const priority = drawn || open || (preferLock && best >= 0 ? e.lit[i]! - e.lit[best]! : 0);
    if (priority < 0) continue;
    const value = crowd ? run.grid.circle(e.x[i]!, e.y[i]!, radius)
      : aimed ? -Math.abs(dx * (aim.y - gun.y) - dy * (aim.x - gun.x)) : e.y[i]!;
    if (best < 0 || priority > 0 || value > score || (value === score && e.id[i]! < e.id[best]!)) {
      best = i;
      score = value;
    }
  }
  return best;
}
