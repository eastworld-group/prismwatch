import type { WeaponId, WeaponSlot } from '../../contracts';
import { WEAPON_MAX } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS, effectIcon } from '../game/icons';
import { LETTERS } from './growth';
import { SIDE_SLOT } from './gearIcons';
import { branchOf, mark, nextTrait, traitRows, unexplained, weaponAt, weaponDef, weaponsOf, WEAPON_GAIN } from './logic';
import { buyButton, group, introLine, keyed, levelTrack, weaponName, weaponPic, type Ctx, type Drawn, type Screen, type Sheet } from './parts';

const KINDS: Record<WeaponSlot['kind'], string> = { main: 'Main gun, fires where you aim', path: 'Finds its own targets', side: 'From another path' };

export function createWeapons(ctx: Ctx): Screen {
  const { meta } = ctx;
  let open: WeaponId | null = null, intro: ReturnType<typeof unexplained> = null;
  const show = (id: WeaponId | null) => { open = id; ctx.sound(id ? 'tap' : 'back'); ctx.toTop(); ctx.refresh(); };

  function levelUp(id: WeaponId): void {
    ctx.burst(`weapon-${id}`);
    if (!ctx.act({ kind: 'level-weapon', weapon: id }, 'level-up')) return;
    const level = meta.save.weapons[id]!.level, trait = traitRows(meta.save, id).find((t) => t.level === level);
    if (!trait) return;
    ctx.sound('unlock');
    ctx.moment({
      size: 'thing', eyebrow: `${weaponDef(id).name} ${mark(level)}`, title: 'Choose a trait', text: 'You can switch later for free.', art: weaponPic(id), button: '',
      choices: trait.options.map((o, i) => ({ letter: LETTERS[i]!, name: o.name, text: o.text, art: pic(effectIcon(o.effect)), pick: () => { ctx.act({ kind: 'trait', weapon: id, index: trait.index, option: i as 0 | 1 }, 'tap'); } })),
    });
  }

  const sides = () => meta.info.slots.filter((s) => s.kind === 'side' && s.opensAt === null).map((s) => s.weapon);
  /** Puts a weapon into one side slot. One that is already in the other changes places. */
  function carry(at: number, weapon: WeaponId): void {
    const now = sides(), from = now.indexOf(weapon);
    if (from >= 0) now[from] = now[at]!;
    now[at] = weapon;
    ctx.sheet(null);
    ctx.burst(`weapon-${weapon}`);
    ctx.act({ kind: 'sides', weapons: now.filter((w) => w !== null) }, 'tap');
  }
  const chooser = (at: number): Sheet => ({
    id: `side-${at}`, title: 'Carry which weapon?',
    draw: () => [h('ul', 'pm-rows', ...meta.info.sideChoices.map((id) => {
      const on = sides()[at] === id;
      const el = keyed(button('pm-row-main', () => carry(at, id), weaponPic(id), h('span', 'pm-row-words', weaponName(id), h('span', 'pm-dim', `${mark(meta.save.weapons[id]?.level ?? 1)}. ${weaponDef(id).job}`))), `side-${id}`);
      el.setAttribute('aria-pressed', String(on));
      return h('li', `pm-row ${on ? 'on' : ''}`, el, on ? h('span', 'pm-yours', pic(ICONS.check), 'Carried') : null);
    }))],
  });

  function row(slot: WeaponSlot, side: number, at: number): HTMLElement {
    const { save, info } = meta, { path } = save;
    // A closed slot of the robot's own path still says what will come.
    const id = slot.weapon ?? (slot.kind === 'path' && path ? weaponsOf(path, branchOf(save, path))[at] ?? null : null);
    if (slot.opensAt !== null) {
      return h('li', 'pm-row locked', h('span', 'pm-row-main', id ? weaponPic(id) : pic(SIDE_SLOT), h('span', 'pm-row-words', id ? weaponName(id) : h('strong', 'pm-name', 'Side slot'), h('span', 'pm-dim', id ? weaponDef(id).job : 'Carry a weapon from another path'))),
        h('span', 'pm-how', pic(ICONS.padlock), `${slot.opensAt - info.robot.level} ${slot.opensAt - info.robot.level === 1 ? 'upgrade' : 'upgrades'} away`));
    }
    const change = slot.kind === 'side' && info.sideChoices.length > (id ? 1 : 0) ? keyed(button('pw-plate pw-side pm-swap', () => { ctx.sound('tap'); ctx.sheet(chooser(side)); }, id ? 'Change' : 'Choose'), `change-${side}`) : null;
    if (!id) return h('li', 'pm-row', h('span', 'pm-row-main', pic(SIDE_SLOT), h('span', 'pm-row-words', h('strong', 'pm-name', 'Side slot, empty'), h('span', 'pm-dim', change ? 'Room for one more weapon' : 'Buy another path to fill it'))), change);
    const level = save.weapons[id]?.level ?? null, cost = info.weaponCost(id), trait = level === null ? null : nextTrait(id, level), def = weaponDef(id);
    const main = keyed(button('pm-row-main', () => show(id), weaponPic(id), h('span', 'pm-row-words', weaponName(id), h('span', 'pm-dim', KINDS[slot.kind]),
      level === null ? h('span', 'pm-dim', 'Grows with the robot and its Barrel') : levelTrack(level, WEAPON_MAX, traitRows(save, id).map((t) => t.level)),
      level === null ? null : h('span', '', trait ? `${mark(level)}. New trait at ${mark(trait)}` : mark(level)))), `weapon-${id}`);
    main.disabled = level === null;
    const buy = cost !== null && level !== null ? buyButton(ctx, 'Upgrade', `Upgrade ${def.name} to ${mark(level + 1)}`, cost, () => levelUp(id), `buy-${id}`) : null;
    return h('li', 'pm-row', main, h('span', 'pm-row-acts', buy, change));
  }

  function list(): Drawn {
    const { slots } = meta.info, first = slots.findIndex((s) => s.kind === 'side');
    return { body: [introLine(intro), h('ul', 'pm-rows', ...slots.map((s, i) => row(s, i - first, i))), h('p', 'pm-dim', `Every upgrade: ${WEAPON_GAIN}. A weapon keeps its upgrades when you switch paths.`)] };
  }

  function page(id: WeaponId): Drawn {
    const { save, info } = meta, def = weaponDef(id), { level } = save.weapons[id]!, cost = info.weaponCost(id), rows = traitRows(save, id), next = nextTrait(id, level);
    const traits = rows.map((t) => h('section', `pm-trait ${t.open ? '' : 'later'}`, h('h3', '', `${mark(t.level)} trait`, h('span', 'pm-dim', t.open ? 'Tap to switch' : `${t.level - level} to go`)),
      h('div', 'pm-pair', ...t.options.map((o, i) => {
        const on = t.chosen === i;
        const el = keyed(button(`pm-option ${on ? 'on' : ''}`, () => { if (!on) ctx.act({ kind: 'trait', weapon: id, index: t.index, option: i as 0 | 1 }, 'tap'); },
          h('span', 'pm-option-head', h('span', 'pm-letter', LETTERS[i]!), h('strong', '', o.name), on ? pic(ICONS.check) : null), h('span', 'pm-option-text', o.text)), `trait-${t.index}-${i}`);
        el.disabled = !t.open;
        el.setAttribute('aria-pressed', String(on));
        return el;
      }))));
    return {
      body: [
        keyed(button('pm-back', () => show(null), pic(ICONS.left), 'All weapons'), 'back'),
        h('div', 'pm-weapon-head', keyed(weaponPic(id), `weapon-${id}`), h('div', '', h('h2', '', weaponName(id)), h('p', '', def.job), h('p', 'pm-level', h('strong', '', mark(level)), ` of ${WEAPON_MAX}`))),
        levelTrack(level, WEAPON_MAX, rows.map((t) => t.level)),
        h('p', 'pm-top', h('span', '', 'Now'), h('strong', '', weaponAt(level)), h('span', '', mark(WEAPON_MAX)), h('strong', 'after', weaponAt(WEAPON_MAX))),
        ...traits,
        group('Ranks in a run', h('ol', 'pm-ranks', ...def.ranks.map((r) => h('li', '', r.text)))),
        level > 1 ? keyed(button('pm-quiet', () => ctx.ask({ title: `Reset ${def.name}?`, text: `It goes back to ${mark(1)}, and every coin you put in comes back.`, yes: 'Reset', no: 'Keep' },
          () => ctx.act({ kind: 'refund', what: { weapon: id } }, 'back')), 'Reset and get the coins back'), 'refund') : null,
      ],
      foot: cost === null ? null : h('div', 'pm-foot', h('p', 'pm-gain', `${mark(level + 1)}: ${WEAPON_GAIN}${next === level + 1 ? ' and a new trait' : ''}`),
        h('div', 'pm-foot-row', buyButton(ctx, 'Upgrade', `Upgrade ${def.name} to ${mark(level + 1)}`, cost, () => levelUp(id), 'buy-weapon'))),
    };
  }

  return {
    title: 'Weapons',
    enter() { open = null; intro = unexplained(meta, 'weapons'); },
    draw: () => (open && meta.save.weapons[open] ? page(open) : list()),
  };
}
