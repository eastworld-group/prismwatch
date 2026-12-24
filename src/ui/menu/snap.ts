import type { ItemSlot, Meta, PartName, Save } from '../../contracts';
import { getOutfitArt } from '../../art/registry';
import { h } from '../game/dom';
import { itemArt, living } from './art';
import { newParts, pieceView } from './inventory';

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
  const message = armed ? meta.info.guns.find(g => g.held)!.name : parts.length === 1 ? `New ${PARTS[first.slot]}: ${pieceView(first.item).name}` : `${parts.length} new parts`;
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
    if (slot === 'core' && robot.querySelector('svg')) {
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
