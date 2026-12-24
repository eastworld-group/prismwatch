import type { SetId } from '../contracts/ids';
import type { Suit } from './steam/contract';

/**
 * STAND-IN, the only place for it: Cosmo borrows the drawings of another set in his own colours until his pixel art is there.
 * Remove a line here once a set has pictures of its own.
 */
export const STAND_IN: Partial<Readonly<Record<SetId, { readonly of: SetId; readonly colours: Readonly<Record<string, string>> }>>> = {
  // Padded silver grey, polished nickel, mint-green lamps.
  cosmo: { of: 'isla', colours: {
    '#7ccce5': '#b9c2c0', '#e4ffff': '#f2f6ee', '#285980': '#6b7674', '#193754': '#39443f', '#49ceff': '#6df0b4', '#b38fff': '#8df5c4', '#ff8272': '#d8b25c', '#76eeff': '#7dffc4',
  } },
};

const recolour = (svg: string, colours: Readonly<Record<string, string>>) => svg.replace(/#[0-9a-f]{6}\b/g, colour => colours[colour] ?? colour);

/** The same suit in other colours. */
export function recoloured(suit: Suit, set: SetId): Suit {
  const { colours } = STAND_IN[set]!;
  const entries = Object.entries(suit).map(([key, value]: [string, unknown]) => [key, typeof value !== 'function' ? value : (...args: unknown[]) => {
    const drawn: unknown = (value as (...a: unknown[]) => unknown)(...args);
    return typeof drawn === 'string' ? recolour(drawn, colours) : drawn;
  }]);
  return { ...Object.fromEntries(entries) as unknown as Suit, set, coat: suit.coat.map(c => colours[c] ?? c) as unknown as Suit['coat'] };
}
