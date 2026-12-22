import { ART_H, ART_W, PART_NAMES, REQUIRED_PARTS, type CharacterArt } from '../contracts/art';

const MAX_BYTES = 24_000;

/** Returns every problem found. An empty list means the art can ship. */
export function validateArt(art: CharacterArt): string[] {
  const problems: string[] = [];
  const names = art.parts.map((p) => p.name);
  for (const need of REQUIRED_PARTS) if (!names.includes(need)) problems.push(`missing part: ${need}`);
  if (new Set(names).size !== names.length) problems.push('duplicate part names');
  if (new Set(art.parts.map((p) => p.z)).size !== art.parts.length) problems.push('two parts share a z');

  let bytes = 0;
  for (const p of art.parts) {
    bytes += p.svg.length;
    if (!PART_NAMES.includes(p.name)) problems.push(`unknown part: ${p.name}`);
    if (p.svg.trim() === '') problems.push(`${p.name}: empty`);
    if (/<svg|<script|<image|<text|<foreignObject|<style|<animate|<use/i.test(p.svg)) problems.push(`${p.name}: forbidden tag`);
    if (/\son\w+=|https?:|data:|NaN|undefined/i.test(p.svg)) problems.push(`${p.name}: forbidden content`);
    if (p.pivot.x < 0 || p.pivot.x > ART_W || p.pivot.y < 0 || p.pivot.y > ART_H) problems.push(`${p.name}: pivot outside the canvas`);
    const ids = [...p.svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1] ?? '');
    for (const id of ids) if (!id.startsWith(art.id)) problems.push(`${p.name}: id "${id}" must start with "${art.id}"`);
    // Parts become separate textures, so a reference must resolve inside its own part.
    for (const m of p.svg.matchAll(/url\(#([^)]+)\)/g)) if (!ids.includes(m[1] ?? '')) problems.push(`${p.name}: url(#${m[1]}) is not defined in this part`);
  }
  if (bytes > MAX_BYTES) problems.push(`too big: ${bytes} of ${MAX_BYTES} bytes`);
  if (art.parts.find((p) => p.name === 'glow')?.blend !== 'add') problems.push('glow must use blend "add"');
  return problems;
}
