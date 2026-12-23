import { SLOTS, type Form, type FormInfo, type ItemSlot, type Meta, type Outfit, type PartName, type Save } from '../../contracts';
import { FORMS, itemKey } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { formPortrait, itemArt, living } from './art';
import { formView, itemDef, newParts, REAL_TIER, slotDef, tierName } from './inventory';
import { keyed, type Ctx, type Sheet } from './parts';

export function formLights(info: FormInfo) {
  const lights = h('span', 'pm-lights', ...SLOTS.map(slot => {
    const light = h('i', info.met[slot] ? 'on' : '');
    light.dataset['slot'] = slot;
    return light;
  }));
  lights.dataset['tier'] = String(info.needs ?? info.form);
  lights.classList.toggle('ready', info.ready);
  lights.setAttribute('aria-hidden', 'true');
  return lights;
}

export function formBar(ctx: Ctx) {
  const { form } = ctx.meta.info;
  const bar = keyed(button('pm-form-bar', () => {
    ctx.sound('tap');
    ctx.sheet(formSheet(ctx));
  }, formLights(form), h('strong', '', formView(form).bar), pic(ICONS.right)), 'form-bar');
  bar.classList.toggle('ready', form.ready);
  bar.setAttribute('aria-haspopup', 'dialog');
  return bar;
}

function formSheet(ctx: Ctx): Sheet {
  const { outfit, form } = ctx.meta.info, { current, next, bar } = formView(form);
  const target = next ?? current;
  const missing = SLOTS.filter(s => !form.met[s]).map(s => slotDef(s).name);
  return {
    id: 'forms', title: target.name,
    draw() {
      const row = FORMS.map((def, i) => {
        const step = (i + 1) as Form, reached = step <= form.form;
        const tile = h('li', reached ? 'has' : '', formPortrait({ ...outfit, form: step }, !reached),
          h('strong', '', def.needs ? tierName(def.needs) : 'D'));
        tile.dataset['tier'] = String(def.needs ?? 1);
        tile.title = def.name;
        tile.setAttribute('aria-label', `${def.name}, ${reached ? 'reached' : 'locked'}`);
        if (step === form.form) tile.setAttribute('aria-current', 'step');
        return tile;
      });
      const preview = formPortrait({ ...outfit, form: next ? (form.form + 1) as Form : form.form }, !!next);
      const need = form.needs && missing.length ? `Still need tier ${tierName(form.needs)}: ${missing.join(', ')}` : null;
      return [
        h('div', 'pm-form-preview', preview, h('div', '', formLights(form),
          h('strong', '', need ?? (next ? 'All six items ready' : 'Final form')), h('p', '', target.text))),
        h('ol', 'pm-forms', ...row),
        form.ready ? keyed(button('pw-plate pw-main', () => evolve(ctx), bar), 'sheet-evolve') : null,
      ];
    },
  };
}

export interface Evolution {
  readonly size: 'evolve';
  readonly before: Outfit;
  readonly after: Outfit;
}

export function evolve(ctx: Ctx) {
  const before = ctx.meta.info.outfit;
  if (!ctx.act({ kind: 'evolve' }, 'evolve', true)) return;
  ctx.moment({ size: 'evolve', before, after: ctx.meta.info.outfit });
}

/** The same two drawings move into the comparison when the reveal ends or is skipped. */
export function evolutionScene({ before, after }: Evolution, heading: HTMLElement, close: () => void) {
  const form = FORMS[after.form - 1]!;
  heading.textContent = form.name;
  const items = SLOTS.map((slot, i) => {
    const piece = before.items[slot]!;
    const tile = itemArt(itemKey(piece.set, slot, piece.tier));
    tile.style.setProperty('--i', String(i));
    return tile;
  });
  const dust = Array.from({ length: 16 }, (_, i) => {
    const puff = h('i');
    puff.style.setProperty('--i', String(Math.floor(i / 2)));
    return puff;
  });
  const actor = (outfit: Outfit, side: string) => h('div', side, living(outfit), h('strong', '', FORMS[outfit.form - 1]!.name));
  const stage = h('div', 'pm-evo-stage', h('span', 'pm-rays'), actor(before, 'pm-evo-old'), actor(after, 'pm-evo-new'),
    h('span', 'pm-evo-items', ...items), h('span', 'pm-dust', ...dust));
  const words = h('div', 'pm-moment-words', heading, h('p', 'pm-moment-text', form.text));
  const nice = keyed(button('pw-plate pw-main', close, 'Nice'), 'nice');
  const foot = h('div', 'pm-moment-foot', nice);
  const scene = h('div', 'pm-evolution', stage, words, foot);
  nice.hidden = true;
  return { scene, finish() { scene.classList.add('compared'); nice.hidden = false; } };
}

const JOINTS: Record<ItemSlot, readonly PartName[]> = {
  gun: ['armFront', 'prop', 'glow'], glove: ['armBack'], helmet: ['head'], armour: ['body', 'legs'], pack: ['back'], core: [],
};
const PARTS = { gun: 'arm', glove: 'glove', helmet: 'head', armour: 'body', pack: 'backpack', core: 'core' };

/** Move the new drawing itself so each part meets its own joint, even on a mixed outfit. */
export function snapParts(meta: Meta, page: HTMLElement, before: Save['worn']) {
  if (before === meta.save.worn) return;
  const parts = newParts(before, meta.save);
  const first = parts[0];
  if (!first) return;
  const { outfit } = meta.info;
  const target = page.querySelector<HTMLElement>('.pm-stand .pm-living, .pm-result-head .pm-living');
  const robot = target ?? living(outfit, 'pm-snap-preview');
  const message = parts.length === 1 ? `New ${PARTS[first.slot]}: ${itemDef(first.item).name}` : `${parts.length} new parts`;
  const line = h('strong', 'pm-part-note', message);
  line.setAttribute('role', 'status');
  page.querySelector('.pm-part-note')?.remove();
  page.append(line);
  if (!target) page.append(robot);
  robot.classList.add('pm-snap-on');
  for (const { item, slot, id } of parts) {
    meta.act({ kind: 'seen', id });
    for (const name of JOINTS[slot]) robot.querySelector(`[data-part="${name}"]`)?.classList.add('pm-fit-part');
    // The core shares the body layer. Fly its own drawing over the furnace.
    if (slot === 'core') {
      const core = itemArt(item).querySelector('svg')!;
      core.classList.add('pm-fit-part');
      core.setAttribute('x', '74');
      core.setAttribute('y', (outfit.items.armour?.tier ?? 0) >= REAL_TIER ? '112' : '136');
      core.setAttribute('width', '52');
      core.setAttribute('height', '52');
      robot.querySelector('svg')!.append(core);
    }
  }
  setTimeout(() => {
    line.remove();
    if (!target) robot.remove();
    robot.classList.remove('pm-snap-on');
    robot.querySelector('svg.pm-fit-part')?.remove();
    for (const part of robot.querySelectorAll('.pm-fit-part')) part.classList.remove('pm-fit-part');
  }, 920);
}
