import { SETS, SLOTS, type SetId } from '../../contracts';
import { HERO, itemKey } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { itemArt, living, portrait } from './art';
import { huntStage, setDef, slotDef, tierName } from './inventory';
import { keyed, stepper, type Ctx, type Screen } from './parts';
import { stageStars } from './stars';
import type { Stages } from './stage';

export function createRobots(ctx: Ctx, stages: Stages): Screen {
  const { meta } = ctx;
  let set: SetId = meta.save.goal;
  function turn(by: number) {
    set = SETS[(SETS.indexOf(set) + by + SETS.length) % SETS.length]!;
    ctx.sound('tap');
    ctx.refresh();
  }
  return {
    title: 'Robots',
    enter() { set = meta.info.heroes.find(h => h.ready)?.set ?? meta.save.goal; },
    draw() {
      const { save, info } = meta, hero = info.heroes.find(h => h.set === set)!;
      const { name } = setDef(set), { rank, needs, have, done, ready } = hero, hunting = huntStage(info, set);
      const title = h('div', 'pm-chapter pm-roster',
        stepper('Previous robot', ICONS.left, true, () => turn(-1), 'robot-prev'),
        h('span', '', h('h2', '', name), stageStars(HERO.tiers.map((_, i) => rank > i))),
        stepper('Next robot', ICONS.right, true, () => turn(1), 'robot-next'));
      const pieces = SLOTS.map(slot => {
        const tier = have[slot], full = needs === null || tier >= needs;
        const label = `${tier ? tierName(tier) : '–'}${needs ? ` / ${tierName(needs)}` : ''}`;
        const tile = h('span', `pm-slot pm-required ${full ? 'full' : ''}`, itemArt(itemKey(set, slot, tier || needs || 1)),
          h('strong', 'pm-slot-level', label), full ? pic(ICONS.check) : null);
        tile.setAttribute('role', 'img');
        tile.setAttribute('aria-label', `${slotDef(slot).name} · ${label}`);
        return tile;
      });
      const rack = h('div', 'pm-rack', h('div', 'pm-stand', portrait(set, rank || 1, !rank)), ...pieces);
      const build = () => {
        if (!ctx.act({ kind: 'build-hero', set }, 'evolve', true)) return;
        const built = meta.info.heroes.find(h => h.set === set)!.rank;
        if (!built) return;
        ctx.moment({
          size: 'robot', eyebrow: `Rank ${built}`, title: rank ? `${name} grows stronger` : `${name} joins Rusty.`,
          text: `${meta.info.heroBonus} to all damage`, button: 'Continue', tier: HERO.tiers[built - 1],
          inputs: SLOTS.map(s => itemKey(set, s, have[s] || 1)), before: portrait(set, built, true),
          art: h('span', 'pm-duo', living(meta.info.outfit), portrait(set, built)),
        });
      };
      const hunt = hunting ? keyed(button('pw-plate pw-side pm-hunt', () => {
        stages.choose(hunting, false); ctx.sound('tap'); ctx.go('home');
      }, `Stage ${hunting} drops ${name} pieces`, pic(ICONS.right)), 'hunt') : h('p', 'pm-dim', `Find ${name} pieces in chests.`);
      const goal = keyed(button('pw-plate pw-side', () => ctx.act({ kind: 'goal', set }, 'tap'), save.goal === set ? 'Collecting this set' : 'Collect this set'), 'goal');
      goal.disabled = save.goal === set;
      const active = save.partner === set;
      const partner = keyed(button('pw-plate pw-side', () => ctx.act({ kind: 'partner', set: active ? null : set }, 'tap'), active ? 'Leave at home' : 'Fight beside Rusty'), 'partner');
      const gain = needs ? `${done} of ${SLOTS.length} at ${tierName(needs)} · Rank ${rank + 1} gives +${Math.round(HERO.share * 100)}% to all damage and ${Math.round(HERO.power.at(rank)! * 100)}% weapon power.` : 'Top rank';
      return { body: [title, rack, h('p', 'pm-rank', 'A full set builds a second robot that fights beside Rusty.'), h('p', 'pm-rank', gain), hunt,
        ready ? keyed(button('pw-plate pw-main pm-build', build, rank ? `Raise ${name}’s rank` : `Build ${name}`), 'build-hero') : null,
        h('div', 'pm-two', needs ? goal : null, rank ? partner : null)] };
    },
  };
}
