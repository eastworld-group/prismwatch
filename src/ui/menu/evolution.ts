import { SLOTS, type Form, type FormInfo, type ItemSlot, type Meta, type Outfit, type PartName, type Save } from '../../contracts';
import { FEATURE_UNLOCK, FORMS, itemKey, WAY_DEFS } from '../../data';
import { holding } from '../../meta/road';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { getOutfitArt } from '../../art/registry';
import { formPortrait, itemArt, living } from './art';
import { formView, pieceView, newParts, slotDef, tierName } from './inventory';
import { branchGun, changeView, FINALS, roadOutfit, roadRows, TITLES, type RoadNode } from './road';
import { mustChoose } from './logic';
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
  }, formLights(form), h('strong', '', formView(ctx.meta).bar), pic(ICONS.right)), 'form-bar');
  bar.classList.toggle('ready', form.ready);
  bar.setAttribute('aria-haspopup', 'dialog');
  return bar;
}

function askChange(ctx: Ctx, node: RoadNode) {
  const { save, info } = ctx.meta, { road } = info;
  if (node.action.ask !== 'side') return;
  const { to } = node.action;
  const { short, name, button } = changeView(save, road, to);
  ctx.sound('tap');
  ctx.ask({
    title: `Change to ${name}?`,
    text: `${TITLES[node.action.ask]}: ${node.name}. ${node.text}. Items and levels stay. Costs ${road.price} coins.`,
    no: 'Keep', yes: button, change: true, disabled: !!short,
  }, () => ctx.act({ kind: 'change', ask: 'side', to }, 'buy'));
}

function formSheet(ctx: Ctx): Sheet {
  const { meta } = ctx;
  return {
    id: 'forms',
    get title() { return `Final forms: ${meta.info.form.form > 4 ? 1 : 0} of ${FINALS}`; },
    draw() {
      const { save, info } = meta, { outfit, form, road } = info;
      const { bar, next } = formView(meta);
      const missing = SLOTS.filter(s => !form.met[s]).map(s => slotDef(s).name);
      const need = form.needs ? (missing.length ? `Need ${tierName(form.needs)}: ${missing.join(', ')}` : 'All six items ready') : 'Final form';
      const action = form.ready ? keyed(button('pw-plate pw-main', () => evolve(ctx), bar), 'sheet-evolve')
        : mustChoose(meta) ? keyed(button('pw-plate pw-main', () => ctx.chooseRoad(), 'Choose your path'), 'sheet-way') : null;
      const now = h('div', 'pm-form-preview', living(outfit), h('div', '', h('h3', '', road.name), formLights(form),
        h('strong', '', need), next ? h('p', '', next.text) : null));
      const rows = roadRows(road, form.form);
      const pending = [!road.way && WAY_DEFS[0]!.name,
        ...road.forks.slice(0, 2).map(f => f.taken === null && f.options[0]!.name)].filter(Boolean);
      const tree = h('div', 'pm-road');
      tree.dataset['way'] = road.way ?? '';
      for (const [i, def] of FORMS.entries()) {
        const step = (i + 1) as Form;
        const row = rows.find(r => r.form === step);
        const reached = step <= form.form, need = def.needs ? `All items at ${tierName(def.needs)}` : `After run ${FEATURE_UNLOCK.gun.runs}`;
        if (!row) {
          const mark = h('div', `pm-road-mark ${reached ? 'taken' : 'ahead'}`,
            h('div', 'pm-road-label', h('strong', '', def.name.split(' ')[0]!), reached ? null : h('span', 'pm-dim', need)), h('p', 'pm-dim', def.text));
          tree.append(mark);
          continue;
        }
        const nodes = row.nodes.map(node => {
          const { action, state, name } = node;
          const gun = branchGun(road, action);
          const look = gun ? roadOutfit({ ...save, ...holding(gun) }, step) : roadOutfit(save, step, action);
          const image = formPortrait(look, state === 'ahead');
          const caption = h('strong', '', name);
          const tile = gun ? button(`pm-road-choice ${state}`, () => {
            ctx.sound('tap'); ctx.weapons(gun);
          }, image, caption) : state === 'dim' ? button('pm-road-choice dim', () => askChange(ctx, node), image, caption)
            : h('div', `pm-road-choice ${state}`, image, caption);
          if (gun) tile.setAttribute('aria-label', `See ${name} weapons`);
          else if (state === 'dim') tile.setAttribute('aria-label', `Change to ${name}`);
          if (state === 'taken') tile.setAttribute('aria-current', 'true');
          return keyed(tile, `road-${row.ask}-${action.to}`);
        });
        const ahead = row.nodes.every(n => n.state === 'ahead');
        const head = h('div', 'pm-road-label', h('strong', '', TITLES[row.ask]), h('span', 'pm-dim', ahead ? need : row.ask === 'side' ? 'Tap to change' : 'See weapons'));
        const fork = h('section', 'pm-road-fork', head, h('div', 'pm-road-row', ...nodes));
        fork.dataset['ask'] = row.ask;
        tree.append(fork);
      }
      return [now, action, pending.length ? h('p', 'pm-dim', `Preview uses ${pending.join(' · ')} until you choose.`) : null, tree];
    },
  };
}

export interface Evolution {
  readonly size: 'evolve';
  readonly before: Outfit;
  readonly after: Outfit;
  readonly from: string;
  readonly to: string;
}

export function evolve(ctx: Ctx, choice?: 0 | 1, from = ctx.meta.info.form.form) {
  const { outfit: before, road, form } = ctx.meta.info;
  if (form.asks && choice === undefined) { ctx.sound('tap'); ctx.chooseRoad(); return; }
  if (!ctx.act({ kind: 'evolve', choice, from }, 'evolve', true)) return;
  ctx.moment({ size: 'evolve', before, after: ctx.meta.info.outfit, from: road.name, to: ctx.meta.info.road.name });
}

/** The same two drawings move into the comparison when the reveal ends or is skipped. */
export function evolutionScene({ before, after, from, to }: Evolution, heading: HTMLElement, close: () => void) {
  const form = FORMS[after.form - 1]!;
  heading.textContent = to;
  const items = SLOTS.map((slot, i) => {
    const piece = before.items[slot]!;
    const tile = itemArt(itemKey(piece.set, slot, piece.tier), before.build);
    tile.style.setProperty('--i', String(i));
    return tile;
  });
  const dust = Array.from({ length: 16 }, (_, i) => {
    const puff = h('i');
    puff.style.setProperty('--i', String(Math.floor(i / 2)));
    return puff;
  });
  const actor = (outfit: Outfit, side: string, name: string) => h('div', side, living(outfit), h('strong', '', name));
  const stage = h('div', 'pm-evo-stage', h('span', 'pm-rays'), actor(before, 'pm-evo-old', from), actor(after, 'pm-evo-new', to),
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
export function snapParts(meta: Meta, page: HTMLElement, before: Save['worn'], armed = false) {
  if (!armed && before === meta.save.worn) return;
  const parts = armed && meta.save.worn.gun
    ? [{ item: meta.save.worn.gun, slot: 'gun' as const, id: null }]
    : newParts(before, meta.save);
  const first = parts[0];
  if (!first) return;
  const { outfit } = meta.info;
  const target = page.querySelector<HTMLElement>('.pm-stand .pm-living, .pm-result-head .pm-living');
  const robot = target ?? living(outfit, 'pm-snap-preview');
  const message = armed ? meta.info.guns.find(g => g.held)!.name : parts.length === 1 ? `New ${PARTS[first.slot]}: ${pieceView(first.item, meta.info).name}` : `${parts.length} new parts`;
  const line = h('strong', 'pm-part-note', message);
  line.setAttribute('role', 'status');
  page.querySelector('.pm-part-note')?.remove();
  page.append(line);
  if (!target) page.append(robot);
  robot.classList.add('pm-snap-on');
  for (const { item, slot, id } of parts) {
    if (id) meta.act({ kind: 'seen', id });
    for (const name of JOINTS[slot]) robot.querySelector(`[data-part="${name}"]`)?.classList.add('pm-fit-part');
    // The core shares the body layer. Fly its own drawing over the furnace.
    if (slot === 'core') {
      const core = itemArt(item).querySelector('svg')!;
      core.classList.add('pm-fit-part');
      const { x, y } = getOutfitArt(outfit).badge!;
      core.setAttribute('x', String(x - 12));
      core.setAttribute('y', String(y - 12));
      core.setAttribute('width', '24');
      core.setAttribute('height', '24');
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
