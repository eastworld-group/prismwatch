import type { WeaponId } from '../../contracts';
import { ECONOMY, WEAPONS, WEAPON_MAX } from '../../data';
import { button, h, pic } from '../game/dom';
import { FUSION_ICONS, ICONS, effectIcon, shapeSvg } from '../game/icons';
import { FUSIONS, fusionProgress, weaponDef } from '../game/logic';
import { nextTrait, swapped, traitRows, unexplained } from './logic';
import { buyButton, group, introLine, keyed, levelTrack, weaponName, weaponPic, type Ctx, type Screen } from './parts';

const LETTERS = ['A', 'B'] as const;
const GAIN = `+${Math.round(ECONOMY.weaponPower * 100)}% damage`;

export function createWeapons(ctx: Ctx): Screen & { show(id: WeaponId | null): void } {
  const { meta } = ctx;
  /** The weapon whose page is open, and the one waiting for a slot. */
  let open: WeaponId | null = null, incoming: WeaponId | null = null, problem = '', intro: ReturnType<typeof unexplained> = null;

  function levelUp(id: WeaponId): void {
    ctx.burst(`weapon-${id}`);
    if (!ctx.act({ kind: 'level-weapon', weapon: id }, 'level-up')) return;
    const level = meta.save.weapons[id]!.level, trait = traitRows(meta.save, id).find((t) => t.level === level), name = weaponDef(id)?.name ?? id;
    if (!trait) return;
    ctx.sound('unlock');
    ctx.moment({
      size: 'thing', eyebrow: `${name}, level ${level}`, title: 'Choose a trait', text: 'You can switch later for free.', art: weaponPic(id), button: '',
      choices: trait.options.map((o, i) => ({ letter: LETTERS[i]!, name: o.name, text: o.text, icon: effectIcon(o.effect), pick: () => { ctx.act({ kind: 'trait', weapon: id, index: trait.index, option: i as 0 | 1 }, 'tap'); } })),
    });
  }

  function place(slot: number, weapon: WeaponId): void {
    const next = swapped(meta.save.loadout, slot, weapon);
    problem = meta.info.loadoutProblem(next) ?? '';
    if (!problem) incoming = null;
    ctx.burst(`slot-${slot}`);
    if (problem) { ctx.sound('refuse'); ctx.refresh(); } else ctx.act({ kind: 'loadout', loadout: next }, 'tap');
  }

  function slots(): HTMLElement {
    const { save } = meta;
    const list = h('div', `pm-slots ${incoming ? 'choosing' : ''}`, ...save.loadout.map((id, i) => {
      const name = weaponDef(id)?.name ?? id;
      const el = keyed(button('pm-slot', () => {
        if (incoming) place(i, incoming);
        else { open = id; ctx.sound('tap'); ctx.toTop(); ctx.refresh(); }
      }, weaponPic(id), h('span', 'pm-slot-tag', pic(shapeSvg(weaponDef(id)?.colour ?? 'red')), i === 0 ? 'First' : null)), `slot-${i}`);
      el.setAttribute('aria-label', incoming ? `Replace ${name}` : `${name}${i === 0 ? ', in hand when a run starts' : ''}`);
      return el;
    }));
    return list;
  }

  function fusions(): HTMLElement {
    const reach = new Set(fusionProgress({ weapons: [], cards: [], fusions: [], config: { loadout: meta.save.loadout } }).map((f) => f.recipe.colour));
    return h('ul', 'pm-fusions', ...FUSIONS.map((f) => {
      const can = reach.has(f.colour), missing = f.parts.filter((c) => !meta.save.loadout.some((id) => weaponDef(id)?.colour === c));
      return h('li', can ? 'can' : '', pic(FUSION_ICONS[f.colour]), h('span', '', h('strong', '', f.name), h('span', 'pm-dim', can ? f.text : `Needs ${missing.join(' and ')}`)));
    }));
  }

  function row(id: WeaponId, spare: boolean): HTMLElement {
    const { save, info } = meta, level = save.weapons[id]!.level, cost = info.weaponCost(id), trait = nextTrait(id, level);
    const next = cost === null ? 'Top level' : trait === level + 1 ? `Next: ${GAIN} and a trait` : `Next: ${GAIN}`;
    const main = keyed(button('pm-row-main', () => { open = id; ctx.sound('tap'); ctx.toTop(); ctx.refresh(); }, weaponPic(id),
      h('span', 'pm-row-words', weaponName(id), levelTrack(level, WEAPON_MAX, []), h('span', 'pm-dim', next))), `weapon-${id}`);
    const swap = spare && info.features.loadout ? keyed(button('pw-plate pm-swap', () => { incoming = incoming === id ? null : id; problem = ''; ctx.sound('tap'); ctx.toTop(); ctx.refresh(); }, incoming === id ? 'Cancel' : 'Use'), `swap-${id}`) : null;
    const buy = cost !== null && info.features.upgrades ? buyButton(`Lv ${level + 1}`, cost, save.scrap, () => levelUp(id), () => ctx.sound('refuse'), `buy-${id}`) : null;
    if (buy) buy.setAttribute('aria-label', `${weaponDef(id)?.name} level ${level + 1}, ${cost} Scrap`);
    return h('li', 'pm-row', main, h('span', 'pm-row-acts', swap, buy));
  }

  function list(): (HTMLElement | null)[] {
    const { save, info } = meta, owned = WEAPONS.filter((w) => save.weapons[w.id]), spare = owned.filter((w) => !save.loadout.includes(w.id)), locked = WEAPONS.filter((w) => !save.weapons[w.id]);
    const line = incoming ? (problem || `Tap the weapon that ${weaponDef(incoming)?.name} should replace`) : '';
    return [
      introLine(intro),
      info.features.loadout ? h('section', 'pm-group pm-loadout', h('h2', 'pm-group-title', 'Loadout'), slots(), line ? h('p', `pm-note ${problem ? 'bad' : ''}`, line) : null) : null,
      group('Fusions you can make', fusions()),
      group(info.features.loadout ? 'In your loadout' : 'Your weapons', h('ul', 'pm-rows', ...save.loadout.map((id) => row(id, false)))),
      spare.length ? group('Also yours', h('ul', 'pm-rows', ...spare.map((w) => row(w.id, true)))) : null,
      locked.length ? group('Still to find', h('ul', 'pm-rows', ...locked.map((w) => h('li', 'pm-row locked', h('span', 'pm-row-main', weaponPic(w.id), h('span', 'pm-row-words', weaponName(w.id), h('span', 'pm-dim', w.job))), h('span', 'pm-how', pic(ICONS.padlock), info.howToUnlock(w.id)))))) : null,
    ];
  }

  function page(id: WeaponId) {
    const { save, info } = meta, def = weaponDef(id)!, level = save.weapons[id]!.level, cost = info.weaponCost(id), rows = traitRows(save, id), slot = save.loadout.indexOf(id);
    const back = keyed(button('pm-back', () => { open = null; ctx.sound('back'); ctx.toTop(); ctx.refresh(); }, pic(ICONS.left), 'All weapons'), 'back');
    const traits = rows.map((t) => h('section', `pm-trait ${t.open ? '' : 'later'}`, h('h3', '', `Level ${t.level} trait`, h('span', 'pm-dim', t.open ? 'Tap to switch' : `${t.level - level} to go`)),
      h('div', 'pm-pair', ...t.options.map((o, i) => {
        const on = t.chosen === i;
        const el = keyed(button(`pm-option ${on ? 'on' : ''}`, () => { if (!on) ctx.act({ kind: 'trait', weapon: id, index: t.index, option: i as 0 | 1 }, 'tap'); },
          h('span', 'pm-option-head', h('span', 'pm-letter', LETTERS[i]!), h('strong', '', o.name), on ? pic(ICONS.check) : null), h('span', 'pm-option-text', o.text)), `trait-${t.index}-${i}`);
        el.disabled = !t.open;
        el.setAttribute('aria-pressed', String(on));
        return el;
      }))));
    const first = info.features.loadout && slot > 0 ? keyed(button('pw-plate pw-side', () => place(0, id), 'Start with it'), 'first') : null;
    const use = info.features.loadout && slot < 0 ? keyed(button('pw-plate pw-side', () => { incoming = id; open = null; ctx.sound('tap'); ctx.toTop(); ctx.refresh(); }, 'Use it'), 'use') : null;
    const buy = cost !== null && info.features.upgrades ? buyButton(`Level ${level + 1}`, cost, save.scrap, () => levelUp(id), () => ctx.sound('refuse'), 'buy-weapon') : null;
    const next = nextTrait(id, level);
    return {
      body: [
        back,
        h('div', 'pm-weapon-head', keyed(weaponPic(id), `weapon-${id}`), h('div', '', h('h2', '', weaponName(id)), h('p', '', def.job), h('p', 'pm-level', 'Level ', h('strong', '', String(level)), ` of ${WEAPON_MAX}`))),
        levelTrack(level, WEAPON_MAX, rows.map((t) => t.level)),
        slot === 0 ? h('p', 'pm-dim', 'In hand when a run starts') : null,
        ...traits,
        group('Ranks in a run', h('ol', 'pm-ranks', ...def.ranks.map((r) => h('li', '', r.text)))),
        level > 1 ? keyed(button('pm-quiet', () => ctx.ask({ title: `Reset ${def.name}?`, text: 'It goes back to level 1, and every Scrap you spent on it comes back.', yes: 'Reset', no: 'Keep' },
          () => ctx.act({ kind: 'refund', what: { weapon: id } }, 'back')), 'Reset and get the Scrap back'), 'refund') : null,
      ],
      foot: buy || first || use ? h('div', 'pm-foot', buy ? h('p', 'pm-gain', `Level ${level + 1}: ${GAIN}${next === level + 1 ? ' and a new trait' : ''}`) : null, h('div', 'pm-foot-row', use ?? first, buy)) : null,
    };
  }

  return {
    title: 'Weapons',
    show(id) { open = id; },
    enter() { open = incoming = null; problem = ''; intro = unexplained(meta, 'weapons'); },
    draw: () => (open && meta.save.weapons[open] ? page(open) : { body: list() }),
  };
}
