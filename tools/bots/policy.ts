import type { CardId, CommandBody, SimState } from '../../src/contracts';
import { CARDS, TUNING, WEAPONS } from '../../src/data';
import type { Rng } from '../../src/sim/rng';

const cards = new Map(CARDS.map(c => [c.id, c]));
const weapons = new Map(WEAPONS.map(w => [w.id, w]));
const rarity = { common: 10, rare: 18, epic: 30, legendary: 46 };
const role = { damage: 12, control: 6, defence: 3 };
const { gun } = TUNING;

/** What a player who reads the cards would take. */
export function sensible(s: Readonly<SimState>, offers: readonly CardId[]): CardId {
  const weak = s.hp < s.maxHp * 0.6;
  function value(id: CardId) {
    const card = cards.get(id)!, { effect } = card, base = rarity[card.rarity];
    switch (effect.kind) {
      case 'deal': return id === 'patch-up' ? (weak ? 90 : 10) : id === 'open-hood' ? 60 : id === 'hot-goods' ? (weak ? 5 : 65) : 40;
      case 'build': return 80 + role[weapons.get(effect.weapon)!.role];
      case 'fusion': return 100;
      case 'rank': {
        const def = weapons.get(effect.weapon)!, main = s.weapons[0]!.weapon === effect.weapon;
        return 50 + role[def.role] + (main ? 12 : 0);
      }
      case 'all': return base + 28;
      case 'stat': return base + (effect.stat === 'damage' || effect.stat === 'fire-rate' ? 16 : 0);
      case 'behaviour': return weak && ['repair', 'spare-heart', 'last-stand'].includes(effect.hook) ? 72 : base;
      default: return base + 12;
    }
  }
  return offers.reduce((best, id) => value(id) > value(best) ? id : best);
}

export function useSkill({ skill, enemies, boss }: Readonly<SimState>) {
  if (!skill || !skill.uses || skill.active > 0) return false;
  if (boss) return true;
  let near = 0;
  for (let i = 0; i < enemies.count; i++) if (enemies.y[i]! >= TUNING.baseLine / 2 && ++near >= 6) return true;
  return false;
}

type Spot = { x: number; y: number };
/** The machine with the most others close to it. */
function crowd({ enemies: e }: Readonly<SimState>, reach = 100): Spot & { n: number } {
  let best = { x: 270, y: 380, n: 0 };
  for (let i = 0; i < e.count; i++) {
    if (e.y[i]! < 40) continue;
    let n = 0;
    for (let j = 0; j < e.count; j++) if (e.y[j]! > 0 && Math.hypot(e.x[i]! - e.x[j]!, e.y[i]! - e.y[j]!) < reach) n++;
    if (n > best.n) best = { x: e.x[i]!, y: e.y[i]!, n };
  }
  return best;
}
export const dropAt = (s: Readonly<SimState>): Spot => { const { x, y } = crowd(s, 130); return { x: Math.round(x), y: Math.round(y) }; };

/** What the next Power Shot is for, or null to save it. */
export function powerTarget(s: Readonly<SimState>): Spot | null {
  const low = s.threats.filter(t => t.kind === 'bomb' && t.y > 40).sort((a, b) => b.y - a.y)[0];
  if (low && low.y > 200) return low;
  const boss = s.boss && s.enemies.id.indexOf(s.boss.id);
  if (s.boss?.stunned && boss! >= 0) return { x: s.enemies.x[boss!]!, y: s.enemies.y[boss!]! };
  const other = s.threats.find(t => t.kind !== 'bomb' && t.x > 40 && t.x < 500);
  if (other) return other;
  const dense = crowd(s);
  return dense.n >= 4 || s.boss ? dense : null;
}

export function pointTo(x: number, y: number, rng: Rng, slip: number): CommandBody {
  const angle = Math.atan2(x - gun.x, gun.y - y) + (rng.float() * 2 - 1) * slip;
  const turn = Math.max(-1.35, Math.min(1.35, angle));
  return { kind: 'aim', x: Math.round(gun.x + Math.sin(turn) * 700), y: Math.round(gun.y - Math.cos(turn) * 700) };
}

/** Points at what lands soonest, a little ahead of it, with a thumb that is `slip` radians off. */
export function aim({ enemies: e, boss, weapons: [main] }: Readonly<SimState>, rng: Rng, slip: number): CommandBody | undefined {
  const attack = boss?.attack, mark = attack?.marks.find((m, i) => m.open && m.lit < m.need && (attack.rule !== 'true-one' || i === attack.real));
  let x: number, y: number;
  if (mark) {
    ({ x, y } = mark);
    // The mirror shows where not to look.
    if (attack!.rule === 'mirror') x = 2 * e.x[e.id.indexOf(boss!.id)]! - x;
  }
  else {
    let best = -1, soonest = Infinity;
    for (let i = 0; i < e.count; i++) {
      if (e.y[i]! < 0) continue;
      const fall = Math.max(0.2, e.y[i]! - e.prevY[i]!), wait = (TUNING.baseLine - e.y[i]!) / fall;
      if (wait < soonest) { soonest = wait; best = i; }
    }
    if (best < 0) return;
    x = e.x[best]!; y = e.y[best]!;
    if (main!.weapon === 'popgun') {
      const flight = Math.hypot(x - gun.x, y - gun.y) / 14;
      x += (x - e.prevX[best]!) * flight; y += (y - e.prevY[best]!) * flight;
    }
  }
  return pointTo(x, y, rng, slip);
}
