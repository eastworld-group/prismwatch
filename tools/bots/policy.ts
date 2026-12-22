import { FIELD_W, type CardId, type CommandBody, type SimState } from '../../src/contracts';
import { CARDS, TUNING, WEAPONS } from '../../src/data';

const cards = new Map(CARDS.map(c => [c.id, c]));
const weapons = new Map(WEAPONS.map(w => [w.id, w]));
const rarity = { common: 10, rare: 18, epic: 30, legendary: 46 };
const role = { damage: 12, control: 6, defence: 3 };

export function sensible(s: Readonly<SimState>, offers: readonly CardId[]): CardId {
  function value(id: CardId) {
    const card = cards.get(id)!;
    const { effect } = card;
    const base = rarity[card.rarity];
    switch (effect.kind) {
      case 'build': return 80 + role[weapons.get(effect.weapon)!.role];
      case 'fusion': return 100;
      case 'rank': {
        const rank = s.weapons.find(w => w.weapon === effect.weapon)!.rank;
        const def = weapons.get(effect.weapon)!;
        const ready = s.weapons.some(w => w.rank >= TUNING.fusion.rank && weapons.get(w.weapon)!.colour === def.colour);
        return (ready ? 27 : 55) + role[def.role] + rank;
      }
      case 'all': return base + 28;
      case 'stat': return base + (effect.stat === 'damage' || effect.stat === 'fire-rate' ? 16 : 0);
      case 'behaviour':
        if (s.hp < s.maxHp / 2 && ['repair', 'spare-heart', 'last-stand'].includes(effect.hook)) return 72;
        break;
    }
    const weapon = card.needs?.weapons?.[0];
    return base + (weapon ? role[weapons.get(weapon)!.role] : 0);
  }
  return offers.reduce((best, id) => value(id) > value(best) ? id : best);
}

export function useSkill({ skill, enemies, boss }: Readonly<SimState>) {
  if (skill.cooldown > 0) return false;
  if (boss) return true;
  let near = 0;
  for (let i = 0; i < enemies.count; i++) {
    if (enemies.y[i]! >= TUNING.baseLine / 2 && ++near >= 8) return true;
  }
  return false;
}

const half = Math.acos(TUNING.focus.halfAngleCos);
const gun = TUNING.gun;
// Match the touch control's limit of 60 units above the gun.
const left = Math.atan2(-gun.x, 60);
const right = Math.atan2(FIELD_W - gun.x, 60);

export function aim({ focus, enemies: e, boss }: Readonly<SimState>): CommandBody | undefined {
  if (!focus.active && focus.light < focus.capacity * TUNING.focus.restartShare) return;
  if (boss) {
    const mark = boss.attack?.marks.find(m => m.lit < m.need);
    if (!mark) return focus.active ? { kind: 'focus-end' } : undefined;
    return { kind: focus.active ? 'focus-aim' : 'focus-start', x: Math.round(mark.x), y: Math.round(mark.y) };
  }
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
