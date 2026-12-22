import { ART_H, ART_W, type ArtPart, type CharacterArt } from '../contracts/art';

export interface SvgOptions {
  /** Solid black shapes with no light, to test whether the outline reads. */
  readonly silhouette?: boolean;
}

export function sortedParts(art: CharacterArt): ArtPart[] {
  return [...art.parts].sort((a, b) => a.z - b.z);
}

export function wrapSvg(inner: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART_W} ${ART_H}" width="${ART_W}" height="${ART_H}">${inner}</svg>`;
}

export function toSvg(art: CharacterArt, options: SvgOptions = {}): string {
  const parts = sortedParts(art).filter((p) => !(options.silhouette && p.blend === 'add'));
  const inner = parts
    .map((p) => `<g data-part="${p.name}"${p.blend === 'add' ? ' style="mix-blend-mode:screen"' : ''}>${p.svg}</g>`)
    .join('');
  if (!options.silhouette) return wrapSvg(inner);
  const id = `${art.id}-sil`;
  return wrapSvg(
    `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter><g filter="url(#${id})">${inner}</g>`,
  );
}

export function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
