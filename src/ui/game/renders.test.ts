import { describe, expect, it } from 'vitest';
import { CARDS } from '../../data';
import { renderName } from './pictures';
import { renderOf } from './renders';
import { targetOf } from './preview';

describe('rendered cards', () => {
  it('has a picture for every card. If this fails, run tools/cards/render.mjs', () => {
    expect(CARDS.filter((c) => !renderOf(c)).map((c) => c.id)).toEqual([]);
  });
  it('never shows two cards with the same word, picture and weapon', () => {
    const faces = CARDS.map((c) => `${c.word} ${targetOf(c)} ${renderName(c)}`);
    expect(faces.filter((f, i) => faces.indexOf(f) !== i)).toEqual([]);
  });
});
