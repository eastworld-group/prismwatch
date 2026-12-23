import type { FamilyId, SimState } from '../../contracts';
import { FAMILIES, familyCounts } from '../../data';
import { h, pic } from './dom';
import { familySign } from './pictures';

const SHOW_MS = 3200;

/** Says it once, in big letters, when the third or sixth card of a family has been taken. */
export function createUnlock() {
  const el = h('div', 'pw-unlock');
  el.setAttribute('role', 'status');
  el.hidden = true;
  let known: Record<FamilyId, number> | null = null, seen = -1, until = 0;
  const waiting: { family: FamilyId; name: string; text: string }[] = [];
  return {
    el,
    /** True while it is on the screen. */
    update({ cards }: Pick<SimState, 'cards'>, now: number, covered: boolean): boolean {
      if (cards.length !== seen) {
        const counts = familyCounts(cards);
        // A run that is picked up again has nothing new to say.
        if (known && cards.length > seen) for (const f of FAMILIES) for (const s of f.steps) if (counts[f.id] >= s.at && known[f.id] < s.at) waiting.push({ family: f.id, name: s.name, text: s.text });
        known = counts;
        seen = cards.length;
      }
      if (covered) { el.hidden = true; until = 0; return false; }
      if (now < until) return true;
      const next = waiting.shift();
      el.hidden = !next;
      if (!next) return false;
      el.dataset['family'] = next.family;
      el.replaceChildren(pic(familySign(next.family)), h('strong', '', next.name), h('span', '', next.text));
      until = now + SHOW_MS;
      return true;
    },
    reset() { el.hidden = true; known = null; seen = -1; until = 0; waiting.length = 0; },
  };
}
