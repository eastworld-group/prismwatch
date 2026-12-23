import type { Save, SimState } from '../../contracts';
import { familyCounts, TUNING } from '../../data';

type Playing = Pick<SimState, 'phase' | 'cards' | 'draft'> & Partial<Pick<SimState, 'spared' | 'waveTick'>> & { readonly threats: readonly { readonly kind: string }[] };
type Tip = 'tip-pick' | 'tip-watch' | 'tip-family' | 'tip-bomb';

interface TipMemory {
  readonly save: Pick<Save, 'seen'>;
  act(action: { kind: 'seen'; id: Tip }): boolean;
}
const SHOW_MS = 4200;
const SPARE_TICKS = 420;

/** One short line at a time, each only once. */
export function createTips(memory?: TipMemory) {
  const learned = new Set<Tip>();
  const known = (id: Tip) => learned.has(id) || memory?.save.seen.includes(id);
  let line = '', until = 0;
  function say(id: Tip, text: string, now: number) {
    learned.add(id);
    memory?.act({ kind: 'seen', id });
    line = text;
    until = now + SHOW_MS;
    return text;
  }
  return {
    reset() { until = 0; },
    update(state: Playing, now: number): string {
      if (state.phase === 'draft') {
        if (state.draft?.visitor) return '';
        if (!state.cards.length) return known('tip-pick') ? '' : 'Tap one for this run';
        if (!known('tip-pick')) { learned.add('tip-pick'); memory?.act({ kind: 'seen', id: 'tip-pick' }); }
        // Stays for the whole of the first choice that can follow a plan.
        if (Object.values(familyCounts(state.cards)).some((n) => n === 1 || n === 2) && (!known('tip-family') || line === FAMILY)) { if (!known('tip-family')) say('tip-family', FAMILY, now); return FAMILY; }
        return '';
      }
      if (line === FAMILY) line = '';
      if (state.phase !== 'combat') return '';
      if (state.spared && (state.waveTick ?? 0) < SPARE_TICKS) return `${state.spared} spare ${state.spared === 1 ? 'card' : 'cards'}: +${Math.round(100 * state.spared * TUNING.spareCard)}% damage`;
      if (now < until && line) return line;
      if (!known('tip-watch')) return say('tip-watch', 'Rusty fights by himself. You choose his upgrades', now);
      if (!known('tip-bomb') && state.threats.some((t) => t.kind === 'bomb')) return say('tip-bomb', 'A bomb! Rusty saves his Power Shot for it', now);
      return '';
    },
  };
}
const FAMILY = 'Take 3 of one colour to unlock its power';
