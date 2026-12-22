import { LETTERS, type Atlas } from './atlas';
import type { Painter, Pic } from './paint';

/** Writes words with the letters of the atlas. The small set is for 14 to 22 units, the big one for shouts. */
export class Lettering {
  private readonly big: (Pic | undefined)[] = [];
  private readonly small: (Pic | undefined)[] = [];

  constructor(atlas: Atlas) {
    for (const letter of LETTERS) {
      this.big[letter.charCodeAt(0)] = atlas[`big:${letter}`];
      this.small[letter.charCodeAt(0)] = atlas[`small:${letter}`];
    }
  }

  /** Width in units of upper-case text at this scale. */
  width(text: string, scale: number, small = false): number {
    const set = small ? this.small : this.big, tight = small ? 3 : 6, space = small ? 6 : 15;
    let width = 0;
    for (let i = 0; i < text.length; i++) width += (set[text.charCodeAt(i)]?.w ?? space + tight) - tight;
    return width * scale;
  }

  /** Centred on x and y. `spread` is extra room between letters. */
  write(on: Painter, text: string, x: number, y: number, scale: number, tint: number, alpha: number, small = false, spread = 0): void {
    const set = small ? this.small : this.big, tight = small ? 3 : 6, space = small ? 6 : 15;
    let at = x - this.width(text, scale, small) / 2 - (spread * (text.length - 1)) / 2;
    for (let i = 0; i < text.length; i++) {
      const pic = set[text.charCodeAt(i)], step = ((pic?.w ?? space + tight) - tight) * scale;
      if (pic) on.sprite(pic, at + step / 2, y, scale, scale, 0, tint, alpha);
      at += step + spread;
    }
  }
}
