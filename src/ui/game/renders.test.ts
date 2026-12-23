import { describe, expect, it } from 'vitest';
import { CARDS } from '../../data';
import { cardIcon } from './icons';
import { cardPicture, renderName } from './pictures';
import { renderOf } from './renders';
import { targetOf } from './preview';

describe('rendered cards', () => {
  it('has a picture for every card. If this fails, run tools/cards/render.mjs', () => {
    expect(CARDS.filter((c) => !renderOf(c)).map((c) => c.id)).toEqual([]);
  });
  it('gives each plan and wreck offer its own art, icon and stable render name', () => {
    const cards = CARDS.filter((c) => c.visitor === 'planner' || c.visitor === 'wreck');
    for (const c of cards) expect(renderName(c)).toBe(c.id);
    expect(new Set(cards.map(cardPicture)).size).toBe(cards.length);
    expect(new Set(cards.map(cardIcon)).size).toBe(cards.length);
  });
  it('has distinct SVGs for each road and each spare, with stable road filenames', () => {
    const specials = CARDS.filter((c) => c.spare || c.effect.kind === 'road');
    for (const c of specials) {
      if (c.effect.kind === 'road') expect(renderName(c)).toBe(`road-${c.effect.road}`);
      expect(cardPicture(c)).toContain('<svg');
    }
    expect(new Set(specials.map(cardPicture)).size).toBe(specials.length);
  });
  it('never shows two cards with the same word, picture and weapon', () => {
    const faces = CARDS.map((c) => `${c.word} ${targetOf(c)} ${renderName(c)}`);
    expect(faces.filter((f, i) => faces.indexOf(f) !== i)).toEqual([]);
  });
});
