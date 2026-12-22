import type { RelicDef } from '../../contracts';
import { ECONOMY, MODULES } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS, effectIcon } from '../game/icons';
import { unexplained } from './logic';
import { group, introLine, keyed, type Ctx, type Screen } from './parts';

export function createModules(ctx: Ctx): Screen {
  const { meta } = ctx;
  let intro: ReturnType<typeof unexplained> = null, incoming: string | null = null;
  const def = (id: string) => MODULES.find((m) => m.id === id);
  const equip = (modules: readonly string[]) => { incoming = null; ctx.act({ kind: 'equip', modules }, 'tap'); };

  function take(m: RelicDef): void {
    ctx.burst(`module-${m.id}`);
    ctx.act({ kind: 'take-module', module: m.id }, 'unlock');
  }

  function offer(ids: readonly string[]): HTMLElement {
    return h('section', 'pm-group pm-offer', h('h2', 'pm-group-title', ids.length === 1 ? 'Take this module' : `Pick one of ${ids.length}`), h('div', 'pm-offers', ...ids.flatMap((id) => {
      const m = def(id);
      return m ? keyed(button('pw-plate pm-choice', () => take(m), pic(effectIcon(m.effect)), h('span', 'pm-choice-text', h('strong', '', m.name), h('span', '', m.text))), `offer-${id}`) : [];
    })));
  }

  function slots(): HTMLElement {
    const { save, info } = meta;
    return h('div', `pm-mod-slots ${incoming ? 'choosing' : ''}`, ...ECONOMY.modules.slotsAt.map((need, i) => {
      const m = def(save.equipped[i] ?? '');
      if (i >= info.moduleSlots) return h('div', 'pm-mod-slot locked', pic(ICONS.padlock), h('span', '', `Opens at ${need} ${need === 1 ? 'module' : 'modules'}`));
      if (!m) return h('div', 'pm-mod-slot empty', h('span', '', 'Free slot'));
      const el = keyed(button('pm-mod-slot', () => (incoming ? equip(save.equipped.map((id, k) => (k === i ? incoming! : id))) : equip(save.equipped.filter((id) => id !== m.id))), pic(effectIcon(m.effect)), h('span', '', m.name)), `mod-slot-${i}`);
      el.setAttribute('aria-label', incoming ? `Replace ${m.name}` : `Take out ${m.name}`);
      return el;
    }));
  }

  function row(m: RelicDef): HTMLElement {
    const { save, info } = meta, on = save.equipped.includes(m.id);
    const press = () => {
      if (on) equip(save.equipped.filter((id) => id !== m.id));
      else if (save.equipped.length < info.moduleSlots) equip([...save.equipped, m.id]);
      else { incoming = incoming === m.id ? null : m.id; ctx.sound('tap'); ctx.toTop(); ctx.refresh(); }
    };
    const act = keyed(button(`pw-plate pm-swap ${on ? 'on' : ''}`, press, on ? 'Take out' : incoming === m.id ? 'Cancel' : 'Use'), `equip-${m.id}`);
    act.setAttribute('aria-label', `${on ? 'Take out' : 'Use'} ${m.name}`);
    return keyed(h('li', `pm-row ${on ? 'on' : ''}`, h('span', 'pm-row-main', pic(effectIcon(m.effect)), h('span', 'pm-row-words', h('strong', 'pm-name', m.name), h('span', 'pm-row-text', m.text))), h('span', 'pm-row-acts', act)), `module-${m.id}`);
  }

  return {
    title: 'Modules',
    enter() { incoming = null; intro = unexplained(meta, 'modules'); },
    draw() {
      const { save } = meta, found = MODULES.filter((m) => save.modules.includes(m.id)).sort((a, b) => Number(save.equipped.includes(b.id)) - Number(save.equipped.includes(a.id)));
      return {
        body: [
          introLine(intro),
          save.moduleOffer ? offer(save.moduleOffer) : null,
          found.length ? group('In use', slots(), incoming ? h('p', 'pm-note', `Tap the module that ${def(incoming)?.name} should replace`) : null) : null,
          found.length ? group(`Found ${found.length} of ${MODULES.length}`, h('ul', 'pm-rows', ...found.map(row))) : null,
          !save.moduleOffer && found.length < MODULES.length ? h('p', 'pm-dim', `You find a new one every ${ECONOMY.modules.everyRuns} runs.`) : null,
        ],
      };
    },
  };
}
