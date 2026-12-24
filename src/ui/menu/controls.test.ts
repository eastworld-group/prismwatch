import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Save } from '../../contracts';
import { createMeta } from '../../meta';
import { newSave, toText } from '../../meta/save';
import { createCrates } from './crates';
import { createItems, itemSheet } from './items';
import { merge } from './moment';
import type { Ctx } from './parts';
import { createSettings } from './settings';
import { wallSheet } from './wall';

// Keep the real buttons and their handlers. Only the browser's element tree is missing.
class ElementStub {
  className = '';
  dataset: Record<string, string> = {};
  attrs: Record<string, string> = {};
  children: (string | ElementStub)[] = [];
  style = { setProperty() {} };
  onPress?: () => void;
  append(...nodes: (string | ElementStub)[]) { this.children.push(...nodes); }
  replaceChildren(...nodes: (string | ElementStub)[]) { this.children = nodes; }
  setAttribute(name: string, value: string) { this.attrs[name] = value; }
  getAttribute(name: string) { return this.attrs[name]; }
  addEventListener() {}
  get textContent(): string { return this.children.map(c => typeof c === 'string' ? c : c.textContent).join(' '); }
  set textContent(text: string) { this.children = [text]; }
}

const nodes: ElementStub[] = [];
beforeEach(() => {
  nodes.length = 0;
  vi.stubGlobal('document', { createElement() { const el = new ElementStub(); nodes.push(el); return el; } });
});
afterEach(() => { vi.unstubAllGlobals(); });
const byKey = (key: string) => [...nodes].reverse().find(el => el.dataset.key === key);
const press = (key: string) => byKey(key)!.onPress!();
const byClass = (name: string) => nodes.filter(el => el.className.split(' ').includes(name));

function menu(change: Partial<Save>) {
  const meta = createMeta({ getItem: () => null, setItem() {} });
  expect(meta.importText(toText({ ...newSave(), runs: 5, ...change }))).toBe(true);
  const ask = vi.fn<Ctx['ask']>(), sheet = vi.fn(), guard = vi.fn();
  const ctx = { meta, ask, sheet, guard, act: meta.act, sound() {}, refresh() {}, moment() {}, burst() {} } as unknown as Ctx;
  return { ctx, meta, ask, sheet, guard, confirm: () => ask.mock.calls.at(-1)![1]() };
}

it('updates the bag badge and the sheet when Rusty changes weapon', () => {
  const { ctx, meta } = menu({ bag: { 'hive-0:1': 1, 'hive-1:1': 1, 'juno-core:2': 1 }, worn: { ...newSave().worn, gun: 'hive-0:1' } });
  const items = createItems(ctx);
  items.draw();
  expect(byKey('item-juno-core:2')!.attrs['aria-label']).toContain('Fits Swarm');
  const head = () => itemSheet(ctx, 'core', 'juno-core:2').head!().line.textContent;
  expect(head()).toContain('Fits Swarm');
  meta.act({ kind: 'wear', slot: 'gun', item: 'hive-1:1' });
  items.draw();
  expect(byKey('item-juno-core:2')!.attrs['aria-label']).not.toContain('Fits');
  expect(head()).not.toContain('Fits');
});

it('shows stages remaining for better odds and guards the new Open button', () => {
  const { ctx, meta, guard } = menu({ coins: 500, stagesWon: [1, 2, 3, 4] });
  createCrates(ctx).draw();
  expect(byClass('pm-chest-level')[0]!.textContent).toContain('Win 1 more stage for better odds');
  press('buy-salvage');
  expect(meta.save.crates.salvage).toBe(1);
  expect(guard).toHaveBeenCalled();
});

it('previews another tier without changing the current tier or the merge inputs', () => {
  const gun = 'hive-0:2';
  const { ctx, meta } = menu({ bag: { [gun]: 1, 'rook-0:2': 1 }, worn: { ...newSave().worn, gun } });
  itemSheet(ctx, 'gun', gun).draw();
  expect(byClass('pm-tier').map(el => el.textContent)).toEqual(['D', 'C', 'B', 'A', 'S', 'SS', 'SSS']);
  const facts = byClass('pm-tier-facts')[0]!;
  expect(facts.textContent).toBe('Now 3 missiles Next 4 missiles');
  press('tier-SSS');
  expect(facts.textContent).toContain('Tier SSS 12 missiles');
  expect(byKey('tier-C')?.attrs['aria-current']).toBe('step');
  press('tier-C');
  expect(facts.textContent).toBe('Now 3 missiles Next 4 missiles');
  expect(byClass('pm-socket')).toHaveLength(1);
  expect(byClass('pm-recipe')[0]!.textContent).toContain('2 of 3');
  expect(byKey('merge')).toBeUndefined();
  expect(byKey('sell-one')).toBeUndefined();
  expect(meta.save.worn.gun).toBe(gun);
});

it('has no next step or sockets above SSS and confirms a last weapon sale', () => {
  const { ctx, meta, ask, confirm, sheet } = menu({ bag: { 'rook-0:7': 1, 'hive-0:1': 1 }, worn: { ...newSave().worn, gun: 'hive-0:1' } });
  itemSheet(ctx, 'gun', 'rook-0:7').draw();
  expect(byClass('pm-tier-facts')[0]!.children).toHaveLength(1);
  expect(byClass('pm-recipe')).toHaveLength(0);
  expect(byKey('sell-all')).toBeUndefined();
  press('sell-one');
  expect(ask.mock.calls[0]![0].text).toContain('last Siege Rocket');
  expect(meta.save.bag['rook-0:7']).toBe(1);
  confirm();
  expect(meta.save.bag['rook-0:7']).toBeUndefined();
  expect(sheet).toHaveBeenCalledWith(null);
});

it('sells one safely, then asks before losing a ready merge and keeps the worn copy', () => {
  const core = 'rook-core:2';
  const { ctx, meta, ask, confirm } = menu({ bag: { [core]: 4 }, worn: { ...newSave().worn, core } });
  const sheet = itemSheet(ctx, 'core', core);
  sheet.draw();
  expect(byKey('sell-one')!.textContent).toBe('Sell 1 · +15 coins');
  press('sell-one');
  expect(ask).not.toHaveBeenCalled();
  expect(meta.save.bag[core]).toBe(3);
  sheet.draw();
  press('sell-all');
  expect(ask.mock.calls[0]![0].text).toContain('ready merge');
  expect(meta.save.bag[core]).toBe(3);
  confirm();
  expect(meta.save.bag[core]).toBe(1);
  expect(meta.save.worn.core).toBe(core);
});

it('explains permanence on the first merge, including Merge all', () => {
  const core = 'rook-core:1';
  const { ctx, meta, ask, confirm } = menu({ bag: { [core]: 6 } });
  itemSheet(ctx, 'core', core).draw();
  press('merge');
  expect(ask.mock.calls[0]![0].text).toContain('permanent');
  expect(meta.save.bag[core]).toBe(6);
  confirm();
  merge(ctx);
  expect(ask).toHaveBeenCalledTimes(1);
  expect(meta.save.bag['rook-core:2']).toBe(2);
  const fresh = menu({ bag: { [core]: 3 } });
  merge(fresh.ctx);
  expect(fresh.ask.mock.calls[0]![0].text).toContain('permanent');
});

it('offers refunds only for paid levels and asks before resetting either kind', () => {
  const turret = 'missile-rack';
  const { ctx, meta, ask, confirm } = menu({ levels: { ...newSave().levels, core: 11 }, turrets: { [turret]: 6 }, pads: [turret, null, null, null] });
  itemSheet(ctx, 'pack', null).draw();
  expect(byKey('refund-pack')).toBeUndefined();
  itemSheet(ctx, 'core', null).draw();
  const refund = meta.info.slots.core.refund;
  press('refund-core');
  expect(ask.mock.calls[0]![0].text).toBe(`You get ${refund.toLocaleString('en-US')} coins. The level goes to 1.`);
  expect(meta.save.levels.core).toBe(11);
  confirm();
  expect(meta.save.levels.core).toBe(1);
  wallSheet(ctx, 0).draw();
  press('refund-missile-rack');
  expect(meta.save.turrets[turret]).toBe(6);
  confirm();
  expect(meta.save.turrets[turret]).toBe(1);
  expect(meta.save.pads[0]).toBe(turret);
});

it('saves both aim choices and reflects the choice after a redraw', () => {
  const { ctx, meta } = menu({});
  const settings = createSettings(ctx, () => {});
  settings.draw();
  press('set-Aim-false');
  expect(meta.save.settings.autoAim).toBe(false);
  settings.draw();
  expect(byKey('set-Aim-false')?.attrs['aria-pressed']).toBe('true');
  press('set-Aim-true');
  expect(meta.save.settings.autoAim).toBe(true);
});
