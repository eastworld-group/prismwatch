import { ART_H, ART_W, PART_NAMES, REQUIRED_PARTS, type CharacterArt } from '../contracts/art';

/** A final machine has more than twice the plates of a new robot. Only one is ever loaded. */
export const MAX_BYTES = 40_000;
/** What six pieces of Legendary gear may add. */
export const MAX_GEAR_BYTES = 16_000;
/** What four carried weapons and a badge may add. */
export const MAX_CARRIED_BYTES = 10_000;

/** A broken tag would only show up as a texture that fails to load on the phone. */
function firstUnbalancedTag(svg: string): string | null {
  const stack: string[] = [];
  for (const m of svg.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<(\/?)([a-zA-Z]+)(?:"[^"]*"|'[^']*'|[^>"'])*?(\/?)>/g)) {
    const [, close, tag = '', self] = m;
    if (close) {
      if (stack.pop() !== tag) return tag;
    } else if (!self) stack.push(tag);
  }
  return stack.pop() ?? null;
}

/** Returns every problem found. An empty list means the art can ship. */
export function validateArt(art: CharacterArt, limit = MAX_BYTES): string[] {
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
    if (p.bleed && p.name !== 'wings') problems.push(`${p.name}: only the wings may leave the canvas`);
    if ((p.bleed ?? 0) > 45) problems.push(`${p.name}: bleed over 45`);
    if (p.pivot.x < 0 || p.pivot.x > ART_W || p.pivot.y < 0 || p.pivot.y > ART_H) problems.push(`${p.name}: pivot outside the canvas`);
    const ids = [...p.svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1] ?? '');
    for (const id of ids) if (!id.startsWith(art.id)) problems.push(`${p.name}: id "${id}" must start with "${art.id}"`);
    // Parts become separate textures, so a reference must resolve inside its own part.
    for (const m of p.svg.matchAll(/url\(\s*['"]?([^'")]*)['"]?\s*\)/g)) {
      const target = m[1] ?? '';
      if (!target.startsWith('#') || !ids.includes(target.slice(1))) problems.push(`${p.name}: url(${target}) is not defined in this part`);
    }
    const open = firstUnbalancedTag(p.svg);
    if (open) problems.push(`${p.name}: <${open}> is not closed properly`);
  }
  if (bytes > limit) problems.push(`too big: ${bytes} of ${limit} bytes`);
  if (art.parts.find((p) => p.name === 'glow')?.blend !== 'add') problems.push('glow must use blend "add"');
  return problems;
}
