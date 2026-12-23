import type { Save, SimState } from '../../contracts';

type Playing = Pick<SimState, 'phase' | 'aim' | 'cards' | 'boss' | 'draft'>;
type Tip = 'tip-aim' | 'tip-pick' | 'tip-marks';

interface TipMemory {
  readonly save: Pick<Save, 'seen'>;
  act(action: { kind: 'seen'; id: Tip }): boolean;
}

export function createTips(memory?: TipMemory) {
  const learned = new Set<Tip>();
  const known = (id: Tip) => learned.has(id) || memory?.save.seen.includes(id);
  function learn(id: Tip) {
    learned.add(id);
    memory?.act({ kind: 'seen', id });
  }

  let firingUntil = 0;
  return {
    reset() { firingUntil = 0; },
    update(state: Playing, now: number): string {
      if (!known('tip-pick') && state.cards.length) learn('tip-pick');
      if (state.phase === 'draft') return state.draft?.visitor || known('tip-pick') ? '' : 'Tap one for this run';
      if (state.phase !== 'combat') return '';

      // Only a hand command sets this, even with Auto-aim switched on.
      if (!known('tip-aim') && state.aim.handUntil > 0) {
        learn('tip-aim');
        firingUntil = now + 3000;
      }
      if (state.boss) {
        const marks = state.boss.attack?.marks;
        if (known('tip-marks')) return '';
        if (state.boss.stunned > 0 || (marks?.length && marks.every(m => m.lit >= m.need))) {
          learn('tip-marks');
          return '';
        }
        return marks?.length ? 'Point at the marks' : '';
      }
      if (!known('tip-aim')) return state.aim.auto ? '' : 'Slide to turn the gun';
      return now < firingUntil ? 'It fires by itself' : '';
    },
  };
}
