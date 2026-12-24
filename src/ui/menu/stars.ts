import type { Rewards } from '../../contracts';
import { h } from '../game/dom';
import { symbol } from './sprite';

const STAR = '<svg viewBox="0 0 24 24" focusable="false"><path d="M12 2 15 8.5 22 9.3 16.8 14.3 18.2 21.5 12 18 5.8 21.5 7.2 14.3 2 9.3 9 8.5Z" stroke="currentColor" stroke-linejoin="round" stroke-width="1.8"/></svg>';

function star(have: boolean, fresh = false) {
  return symbol(have ? 'star-full' : 'star-empty', STAR, `pm-star ${have ? 'have' : ''} ${fresh ? 'fresh' : ''}`);
}

export function stageStars(owned: readonly boolean[]): HTMLElement {
  const el = h('span', 'pm-stars', ...owned.map(have => star(have)));
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', `${owned.filter(Boolean).length} of ${owned.length} stars`);
  return el;
}

export function starGoals(goals: Rewards['stars']): HTMLElement {
  return h('ul', 'pm-star-goals', ...goals.map(({ text, have, fresh }) => {
    return h('li', '', star(have, fresh), h('span', '', text, h('span', 'pw-hear', `, ${fresh ? 'new star' : have ? 'star earned' : 'star not yet earned'}`)));
  }));
}
