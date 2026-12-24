import { expect, it } from 'vitest';
import { SPRITES } from './manifest';
import { BOSS, BOSSES, bossFor, movesOf, REMATCHES } from '../../data';

/** Field units for one pixel of a sprite, as the battle draws it. */
const PIXEL = 1.35, MARGIN = 8;
/** What these throw really leaves the body: the net, the slag and the gate fall towards the city, and the lamps march in from the side. */
const LEAVES = new Set(['tangle', 'slag-bubbles', 'descent']), MARCHES = 'procession';

const all = [...BOSSES, ...Object.entries(REMATCHES).map(([stage, { id }]) => bossFor(Number(stage), id))];
type Spot = { readonly x: number; readonly y: number };
/** How far a place lies outside the sprite, in field units. Negative inside. */
function outside(name: string, { x, y }: Spot): number {
  const { box: [, , w, h], pivot: [px, py] } = SPRITES[name]!;
  return Math.max(-px! * PIXEL - x, x - (w! - px!) * PIXEL, -py! * PIXEL - y, y - (h! - py!) * PIXEL);
}

it.each(all)('$name has every mark, line and way of a mark on its picture', def => {
  for (const { id, marks } of movesOf(def)) for (const m of marks) {
    const way: Spot[] = [m, ...(m.path ?? []).map(p => ({ x: m.x + p.x, y: m.y + p.y })), ...(m.to && !LEAVES.has(id) ? [m.to] : [])];
    // The lamps of the procession wait beside the crown, one behind the other.
    for (const spot of way) expect(outside(`boss/${def.id}`, spot), `${id} at ${spot.x}, ${spot.y}`).toBeLessThanOrEqual(id === MARCHES ? 40 : MARGIN);
  }
});

it.each(BOSSES)('$name has the marks of its first attack on its small picture too', def => {
  const [{ id, marks }] = def.attacks as [typeof def.attacks[number]];
  for (const m of marks) {
    const spot = { x: m.x * BOSS.miniSize, y: m.y * BOSS.miniSize };
    expect(outside(`boss/${def.id}@small`, spot), id).toBeLessThanOrEqual(id === MARCHES ? 40 : MARGIN);
  }
});
