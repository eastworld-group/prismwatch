import { ART_H, ART_W, type ArtPart, type CharacterArt } from '../contracts/art';

export interface SvgOptions {
  /** Solid black shapes with no light, to test whether the outline reads. */
  readonly silhouette?: boolean;
}

export function sortedParts(art: CharacterArt): ArtPart[] {
  return [...art.parts].sort((a, b) => a.z - b.z);
}

/** `bleed` widens the picture on every side, for a part that leaves the canvas. */
export function wrapSvg(inner: string, bleed = 0): string {
  const w = ART_W + 2 * bleed, h = ART_H + 2 * bleed;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-bleed} ${-bleed} ${w} ${h}" width="${w}" height="${h}"${bleed ? '' : ' overflow="visible"'}>${inner}</svg>`;
}

export function toSvg(art: CharacterArt, options: SvgOptions = {}): string {
  const parts = sortedParts(art).filter((p) => !(options.silhouette && p.blend === 'add'));
  const inner = parts
    .map((p) => `<g data-part="${p.name}"${p.blend === 'add' ? ' style="mix-blend-mode:screen"' : ''}>${p.svg}</g>`)
    .join('');
  const bleed = Math.max(0, ...art.parts.map((p) => p.bleed ?? 0));
  if (!options.silhouette) return wrapSvg(inner, bleed);
  const id = `${art.id}-sil`;
  return wrapSvg(
    `<filter id="${id}" filterUnits="userSpaceOnUse" x="${-bleed}" y="${-bleed}" width="${ART_W + 2 * bleed}" height="${ART_H + 2 * bleed}" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter><g filter="url(#${id})">${inner}</g>`, bleed,
  );
}

export function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
