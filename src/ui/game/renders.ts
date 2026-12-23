import type { CardDef } from '../../contracts';
import { renderName } from './pictures';

/** Made by tools/cards/render.mjs. */
const files = import.meta.glob<string>('./renders/*.webp', { eager: true, query: '?url', import: 'default' });

export const renderOf = (card: CardDef | null): string | undefined => card ? files[`./renders/${renderName(card)}.webp`] : undefined;

let started = false;
/** Fetches every picture ahead of the first choice, a few at a time. The browser keeps the files, nothing stays unpacked in memory. */
export function fetchRenders(): void {
  if (started) return;
  started = true;
  const left = Object.values(files), next = () => {
    const src = left.pop();
    if (!src) return;
    const img = new Image();
    img.onload = img.onerror = next;
    img.src = src;
  };
  for (let i = 0; i < 4; i++) next();
}
