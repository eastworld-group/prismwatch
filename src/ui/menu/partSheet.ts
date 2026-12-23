import type { GearKey, PartSlot } from '../../contracts';
import { MERGE } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { PART_ICONS } from './gearIcons';
import { buyPart } from './growth';
import { families } from './guide';
import { alike, mergedKey, partDef, piecesOf, pieceView, tierOf } from './logic';
import { buyButton, gearArt, gearTile, keyed, levelTrack, powerGain, type Ctx, type Sheet } from './parts';

/** From this tier on a merge is worth the whole screen. */
const BIG_TIER = 3;

export function merge(ctx: Ctx, key: GearKey): GearKey | null {
  const made = mergedKey(key);
  ctx.burst(`gear-${made}`, `slot-${pieceView(key).slot}`);
  if (!ctx.act({ kind: 'merge', gear: key }, 'merge')) return null;
  const v = pieceView(made);
  if (v.tier >= BIG_TIER) ctx.moment({ size: 'thing', tier: v.tier, eyebrow: `Merged into ${v.tierName}`, title: v.name, text: v.perk.from ? v.stat : `${v.stat}. ${v.perk.text}`, art: gearArt(made), button: 'Continue' });
  return made;
}

/** One place on the robot: its level on top, what it wears below. */
export function partSheet(ctx: Ctx, slot: PartSlot, start: GearKey | null = null): Sheet {
  const { meta } = ctx, def = partDef(slot);
  let chosen = start;

  function piece(key: GearKey): HTMLElement {
    const { save, info } = meta, v = pieceView(key), worn = info.parts[slot].gear === key, have = alike(save, key), next = mergedKey(key);
    const wear = keyed(button(`pw-plate ${worn ? 'pw-side' : 'pw-main'}`, () => {
      ctx.burst(`slot-${slot}`, `gear-${key}`);
      ctx.act({ kind: 'wear', slot, gear: worn ? null : key }, worn ? 'back' : 'tap');
    }, h('span', '', worn ? 'Take off' : 'Wear'), worn ? null : powerGain(meta, { kind: 'wear', slot, gear: key })), 'wear');
    const joins = info.canMerge(key), top = tierOf(key) === 5;
    const join = top ? null : keyed(button(`pw-plate ${joins ? 'pw-main' : 'pw-side'}`, () => { chosen = merge(ctx, key) ?? chosen; ctx.refresh(); ctx.guard(); }, h('span', '', 'Merge'), h('span', 'pm-by', `${Math.min(have, MERGE)} of ${MERGE}`)), 'merge');
    if (join) {
      join.disabled = !joins;
      join.setAttribute('aria-label', joins ? `Merge ${MERGE} into ${pieceView(next).tierName} ${v.name}` : `Merge needs ${MERGE} alike. You have ${have}`);
    }
    const title = h('p', '', h('strong', 'pm-tier-name', `${v.tierName} ${v.name}`), ` ${v.stat}`);
    const el = h('div', 'pm-piece', h('div', 'pm-piece-words', title, h('span', v.perk.from ? 'pm-dim' : 'pm-perk', v.perk.from ? `From ${v.perk.from}: ${v.perk.text.toLowerCase()}` : v.perk.text)), h('div', 'pm-two', wear, join));
    el.dataset['tier'] = String(v.tier);
    return el;
  }

  return {
    id: `part-${slot}`, title: def.name,
    head() {
      const { gear, level, max } = meta.info.parts[slot];
      return { art: gear ? gearArt(gear) : h('span', 'pm-gear', pic(PART_ICONS[slot])), line: h('p', '', `Level ${level} of ${max}. `, h('span', 'pm-dim', def.text)) };
    },
    draw() {
      const { save, info } = meta, part = info.parts[slot], pieces = piecesOf(save, slot);
      if (!pieces.some((p) => p.key === chosen)) chosen = part.gear ?? pieces[0]?.key ?? null;
      const upgrade = part.cost === null ? h('p', 'pm-state', 'Fully upgraded') : buyButton(ctx, 'Upgrade', `Upgrade ${def.name} to level ${part.level + 1}`, part.cost,
        () => { ctx.burst(`slot-${slot}`, 'change'); buyPart(ctx, slot); }, 'upgrade');
      return [
        h('div', 'pm-up',
          keyed(h('div', 'pm-change', h('span', 'pm-dim', def.stat), h('strong', '', part.now), ...(part.cost === null ? [] : [pic(ICONS.right), h('strong', 'after', part.after)])), 'change'), upgrade),
        part.cost === null ? null : h('p', 'pm-top', h('span', '', `Level ${part.max}`), h('strong', '', `${def.stat} ${part.top}`), levelTrack(part.level, part.max, def.marks.map(m => m.level))),
        h('ul', 'pm-part-skills', ...def.marks.map(m => h('li', m.level <= part.level ? 'owned' : '',
          h('strong', '', `Lv ${m.level}`), h('span', '', m.text), m.level <= part.level ? pic(ICONS.check) : null))),
        pieces.length
          ? h('section', 'pm-group',
            h('div', 'pm-tiles row', ...pieces.map((p) => gearTile(p.key, { count: p.count, worn: p.key === part.gear, on: p.key === chosen, merges: info.canMerge(p.key), press: () => { chosen = p.key; ctx.sound('tap'); ctx.refresh(); } }))),
            chosen ? piece(chosen) : null)
          : h('p', 'pm-empty', pic(PART_ICONS[slot]), 'Nothing to wear here yet. Crates and long runs hold gear, and it shows on your robot.'),
        families(slot),
      ];
    },
  };
}
