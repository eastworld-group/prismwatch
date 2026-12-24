import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const css = readFileSync('src/ui/menu/items.css', 'utf8'), page = readFileSync('src/ui/page.css', 'utf8');
const narrow = css.slice(css.indexOf('@container (max-width: 318px)')).split('\n}')[0]!;
/** The rows of the nine tier buttons as shares of the full width. */
function rows(...sheets: string[]): number[][] {
  let columns = 0;
  const spans = Array<number>(9).fill(1);
  for (const sheet of sheets) for (const line of sheet.split('\n')) {
    columns = Number(/^\s*\.pm-tier-strip \{.*repeat\((\d+), minmax\(0, 1fr\)\)/.exec(line)?.[1] ?? columns);
    const span = /pm-tier(?:-strip > \*|\S*:nth-child\((?:n \+ )?(\d)\)|-strip > :nth-child\((?:n \+ )?(\d)\)) \{.*grid-column: span (\d+)/.exec(line);
    if (span) for (let i = Number(span[1] ?? span[2] ?? 1) - 1; i < 9; i++) spans[i] = Number(span[3]);
  }
  const all: number[][] = [[]];
  for (const span of spans) {
    if (all.at(-1)!.reduce((a, b) => a + b, 0) + span > columns) all.push([]);
    all.at(-1)!.push(span);
  }
  return all.map((row) => row.map((span) => span / columns));
}

it('gives the long names of the tiers room, with the lock below them', () => {
  const wide = rows(css.slice(0, css.indexOf('@container (max-width: 354px)')));
  expect(wide.map((row) => row.length)).toEqual([5, 4]);
  expect(rows(css.slice(0, css.indexOf('@container (max-width: 354px)')), narrow).map((row) => row.length)).toEqual([4, 3, 2]);
  // The strip is about 290 wide on a screen of 320. "Legendary" needs 65 in large text, a finger 44.
  for (const row of [...wide, ...rows(css.slice(0, css.indexOf('@container (max-width: 354px)')), narrow)]) {
    expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    for (const share of row) expect(share * 290).toBeGreaterThan(44);
  }
  for (const row of [wide, rows(css.slice(0, css.indexOf('@container (max-width: 354px)')), narrow)]) for (const share of row.at(-1)!) expect(share * 290).toBeGreaterThan(65);
  expect(css).not.toMatch(/pm-tier\b[^\n]*grid-auto-flow: column/);
  expect(css).toMatch(/\.pm-ui \.pm-tier \{[^}]*min-height: 44px/);
});

it('lets a swipe that starts on a picture in a menu scroll', () => {
  const rules = [...page.matchAll(/([^{}]+)\{([^}]*touch-action: none[^}]*)\}/g)].map((m) => m[1]!.split('*/').at(-1)!.trim());
  expect(rules).toEqual(['#stage', '#stage > canvas']);
});
