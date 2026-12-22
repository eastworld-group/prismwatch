import { FIELD_W, type CardId, type CommandBody, type SimState } from '../../src/contracts';
import { CARDS, TUNING, WEAPONS } from '../../src/data';

const cards = new Map(CARDS.map(c => [c.id, c]));
const colours = new Map(WEAPONS.map(w => [w.id, w.colour]));

// Prefer a new colour at fusion rank over maxing out a single weapon.
// All three sensible players use the same fallback order, including for lock cards.
const priority = [
  'free-missile', 'cluster', 'laser-split', 'tenth-shot', 'extra-missiles', 'shatter',
  'execute', 'last-stand', 'power', 'fast-loader', 'scavenger', 'green-core', 'red-core',
  'repair', 'repulse', 'wide-blast', 'blue-core', 'lock-blast', 'armour-break', 'sharp-lock', 'big-battery',
];

export function sensible(s: Readonly<SimState>, offers: readonly CardId[]): CardId {
  function value(id: CardId) {
    const effect = cards.get(id)!.effect;
    switch (effect.kind) {
      case 'build': return 100;
      case 'fusion': return 90;
      case 'rank': {
        const weapon = s.weapons.find(w => w.weapon === effect.weapon)!;
        const ready = s.weapons.some(w => w.rank >= TUNING.fusion.rank && colours.get(w.weapon) === colours.get(effect.weapon));
        return ready ? 50 : 60 + weapon.rank;
      }
      default:
        if (id === 'repair' && s.hp < s.maxHp / 2) return 40;
        return priority.length - priority.indexOf(id);
    }
  }
  return offers.reduce((best, id) => value(id) > value(best) ? id : best);
}

const half = Math.acos(TUNING.focus.halfAngleCos);
const gun = TUNING.gun;
// Match the touch control's limit of 60 units above the gun.
const left = Math.atan2(-gun.x, 60);
const right = Math.atan2(FIELD_W - gun.x, 60);

export function aim({ focus, enemies: e }: Readonly<SimState>): CommandBody | undefined {
  if (!focus.active && focus.light < focus.capacity * TUNING.focus.restartShare) return;
  const targets = [];
  for (let i = 0; i < e.count; i++) {
    if (e.y[i]! < 0) continue;
    const angle = Math.atan2(e.x[i]! - gun.x, gun.y - e.y[i]!);
    if (angle >= left - half && angle <= right + half) {
      targets.push({ angle, hp: e.hp[i]!, elite: e.elite[i]! });
    }
  }
  // Slide a beam-width window over bearings. Its best centre can lie between enemies.
  targets.sort((a, b) => a.angle - b.angle);
  let start = 0, hp = 0, elites = 0, best = 0, centre = 0;
  for (let end = 0; end < targets.length; end++) {
    const target = targets[end]!;
    hp += target.hp;
    elites += target.elite;
    while (target.angle - targets[start]!.angle > 2 * half) {
      hp -= targets[start]!.hp;
      elites -= targets[start++]!.elite;
    }
    if (hp > best && (elites || end - start + 1 >= 3)) {
      best = hp;
      centre = Math.max(left, Math.min(right, (targets[start]!.angle + target.angle) / 2));
    }
  }
  if (!best) return focus.active ? { kind: 'focus-end' } : undefined;
  const slope = Math.tan(centre);
  const height = Math.min(gun.y, (slope < 0 ? -gun.x : FIELD_W - gun.x) / slope);
  return {
    kind: focus.active ? 'focus-aim' : 'focus-start',
    x: Math.round(gun.x + slope * height), y: Math.round(gun.y - height),
  };
}
