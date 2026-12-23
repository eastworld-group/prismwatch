import { getHeroArt } from '../registry';

// tools/icons.mjs and tools/sheet.mjs number their five poses from zero.
export default function rook(tier: 0 | 1 | 2 | 3 | 4) {
  return getHeroArt('rook', ([1, 2, 3, 4, 5] as const)[tier]);
}
