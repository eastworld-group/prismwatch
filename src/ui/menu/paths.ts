import type { PathId, RobotId } from '../../contracts';
import { PATHS } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { portrait, shadowOf } from './art';
import { levelRobot, openPath } from './growth';
import { mustChoose, pathDef, robotDef, unexplained } from './logic';
import { buyButton, introLine, keyed, type Ctx, type Screen } from './parts';
import { roadList } from './road';

export function createPaths(ctx: Ctx): Screen {
  const { meta } = ctx;
  /** Null is the starter's own road. Undefined follows the robot in use. */
  let view: PathId | null | undefined, intro: ReturnType<typeof unexplained> = null;
  const inUse = () => robotDef(meta.save.robot).path;
  const pick = (robot: RobotId) => { ctx.burst(`robot-${robot}`); ctx.act({ kind: 'pick-robot', robot }, 'tap'); };

  function robotCard(id: RobotId, level: number): HTMLElement {
    const { save, info } = meta, def = robotDef(id), state = info.robots.find((r) => r.id === id)!, used = save.robot === id;
    const el = keyed(button(`pm-robot-card ${used ? 'on' : ''}`, () => pick(id), state.owned ? portrait(id, level) : shadowOf(id),
      h('span', 'pm-robot-words', h('strong', '', def.name), h('span', 'pm-robot-tag', state.owned ? null : pic(ICONS.padlock), used ? 'In use' : state.owned ? 'Tap to use' : state.how))), `robot-${id}`);
    el.disabled = !state.owned || used;
    el.setAttribute('aria-pressed', String(used));
    return el;
  }

  return {
    title: 'Paths',
    enter() { view = undefined; intro = unexplained(meta, 'paths'); },
    draw() {
      const { save, info } = meta, id = view === undefined ? inUse() : view, path = id && pathDef(id), state = info.paths.find((p) => p.id === id) ?? null, open = !path || state!.open;
      const level = path ? state!.level : save.rusty, robots: readonly RobotId[] = path ? path.robots : ['rusty'], used = inUse() === id;
      const tab = (to: PathId | null, name: string, robot: RobotId, colour: string, locked: boolean, at: number) => {
        const el = keyed(button(`pm-path-tab ${to === id ? 'on' : ''}`, () => { view = to; ctx.sound('tap'); ctx.toTop(); ctx.refresh(); }, locked ? shadowOf(robot) : portrait(robot, at), h('strong', '', name), h('span', 'pm-dim', locked ? 'Closed' : `Level ${at}`)), `path-${to ?? 'rusty'}`);
        el.dataset['colour'] = colour;
        el.setAttribute('aria-pressed', String(to === id));
        return el;
      };
      const tabs = h('div', 'pm-path-tabs', tab(null, 'Rusty', 'rusty', '', false, save.rusty), ...PATHS.map((p) => { const s = info.paths.find((x) => x.id === p.id)!; return tab(p.id, p.name, p.robots[0], p.colour, !s.open, s.level); }));

      let foot: HTMLElement;
      if (mustChoose(meta)) foot = keyed(button('pw-plate pw-main', () => { ctx.sound('tap'); ctx.choosePath(path?.id); }, path ? `Choose ${path.name}` : 'Choose a path'), 'choose');
      else if (!open) foot = state!.blocked ? h('p', 'pm-state', pic(ICONS.padlock), state!.blocked) : buyButton(ctx, `Open the ${path!.name} path`, `Open the ${path!.name} path`, state!.cost, () => openPath(ctx, path!.id), 'open-path');
      else if (!used) foot = keyed(button('pw-plate pw-main', () => pick(robots[0]!), `Use ${robotDef(robots[0]!).name}`), 'use');
      else foot = info.robot.cost === null ? h('p', 'pm-state', pic(ICONS.check), 'The end of this road') : buyButton(ctx, `Raise to level ${level + 1}`, `Raise to level ${level + 1}`, info.robot.cost, () => levelRobot(ctx, `robot-${save.robot}`), 'raise');

      const refund = path && open && level > 1 ? keyed(button('pm-quiet', () => ctx.ask({ title: `Take the ${path.name} path apart?`, text: 'It goes back to level 1, and every coin you put in comes back.', yes: 'Take apart', no: 'Keep it' },
        () => ctx.act({ kind: 'refund', what: { path: path.id } }, 'back')), 'Take apart and get the coins back'), 'refund') : null;
      return {
        body: [introLine(intro), tabs, path ? h('p', 'pm-lead', path.text) : null, h('div', 'pm-robot-cards', ...robots.map((r) => robotCard(r, Math.max(1, level)))),
          h('div', 'pm-traits', ...robots.map((r) => h('p', 'pm-dim', h('strong', '', `${robotDef(r).name}: `), robotDef(r).passive.text))), roadList(id, open ? level : 0, robots.includes(save.robot) ? save.robot : robots[0]!), refund],
        foot: h('div', 'pm-foot pm-foot-row', foot),
      };
    },
  };
}
