import { ART_H, ART_W, PART_NAMES, REQUIRED_PARTS, type CharacterArt } from '../contracts/art';

export const MAX_BYTES = 110_000;
export const MAX_ITEM_BYTES = 24_000;

const bleedLimits: Partial<Record<CharacterArt['parts'][number]['name'], number>> = {
  wings: 45, back: 18, legs: 11, head: 4, prop: 10,
};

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

  const used = new Set<string>();
  const encoder = new TextEncoder();
  let bytes = 0;
  for (const p of art.parts) {
    bytes += encoder.encode(p.svg).length;
    if (!PART_NAMES.includes(p.name)) problems.push(`unknown part: ${p.name}`);
    if (p.svg.trim() === '') problems.push(`${p.name}: empty`);
    if (/<svg|<script|<image|<text|<foreignObject|<style|<animate|<use/i.test(p.svg)) problems.push(`${p.name}: forbidden tag`);
    if (/\son\w+=|https?:|data:|NaN|Infinity|undefined/i.test(p.svg)) problems.push(`${p.name}: forbidden content`);
    const allowance = bleedLimits[p.name] ?? 0;
    const bleed = p.bleed ?? 0;
    if (!(bleed >= 0 && bleed <= allowance)) problems.push(`${p.name}: bleed outside 0..${allowance}`);
    if (!(p.pivot.x >= 0 && p.pivot.x <= ART_W && p.pivot.y >= 0 && p.pivot.y <= ART_H)) problems.push(`${p.name}: pivot outside the canvas`);
    const ids = [...p.svg.matchAll(/\sid=["']([^"']+)["']/g)].map((m) => m[1] ?? '');
    for (const id of ids) {
      if (!id.startsWith(art.id)) problems.push(`${p.name}: id "${id}" must start with "${art.id}"`);
      if (used.has(id)) problems.push(`${p.name}: duplicate id "${id}"`);
      used.add(id);
    }
    // Parts become separate textures, so a reference must resolve inside its own part.
    for (const m of p.svg.matchAll(/url\(\s*['"]?([^'")]*)['"]?\s*\)/g)) {
      const target = m[1] ?? '';
      if (!target.startsWith('#') || !ids.includes(target.slice(1))) problems.push(`${p.name}: url(${target}) is not defined in this part`);
    }
    if ([...p.svg.matchAll(/\sd="([^"]*)"/g)].some(([, d = '']) => /[^\dMLHVCSQTAZeE\s,.+-]|[+-]\s*[+-]|[+-](?![\d.])|\.\.|\.(?!\d)/i.test(d))) problems.push(`${p.name}: broken path`);
    for (const [tag] of p.svg.matchAll(/<[a-zA-Z]+[^>]*>/g)) {
      const attributes = [...tag.matchAll(/\s([\w:-]+)=/g)].map((m) => m[1]!), twice = attributes.find((a, i) => attributes.indexOf(a) < i);
      if (twice) { problems.push(`${p.name}: doubled attribute ${twice}`); break; }
    }
    const open = firstUnbalancedTag(p.svg);
    if (open) problems.push(`${p.name}: <${open}> is not closed properly`);
  }
  if (bytes > limit) problems.push(`too big: ${bytes} of ${limit} bytes`);
  if (art.parts.find((p) => p.name === 'glow')?.blend !== 'add') problems.push('glow must use blend "add"');
  return problems;
}
