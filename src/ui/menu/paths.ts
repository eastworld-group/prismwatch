import type { PathId, RoadStep } from '../../contracts';
import { PATH_AT, PATH_MAX, PATHS, RUSTY_MAX } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS, effectIcon } from '../game/icons';
import { bare, living, portrait } from './art';
import { buyNext, LETTERS, openPath, switchFork } from './growth';
import { branchOf, mustChoose, pathDef, robotAt, robotDef, ROBOT_GAIN, roadLevels, unexplained, type RoadLevel } from './logic';
import { buyButton, introLine, keyed, type Ctx, type Screen, type Sheet } from './parts';
import { nextView, stepView } from './road';

/** One tree from a pile of scrap to three times two final machines. Everything on it is bought with coins, and nothing is hidden. */
export function createPaths(ctx: Ctx): Screen {
  const { meta } = ctx;
  let intro: ReturnType<typeof unexplained> = null, arrived = false;
  const levelOf = (path: PathId | null) => (path ? meta.save.paths[path] ?? 0 : meta.save.rusty);
  const forkAt = (level: number) => PATH_AT.forks.findIndex((l) => l === level) as 0 | 1 | 2 | -1;
  /** A level can bring two things. The first gives the node its name. */
  const main = (r: RoadLevel): RoadStep => r.steps[0]!;

  // ---------- What a node is ----------
  function sheet(path: PathId | null, r: RoadLevel): Sheet {
    const branch = () => (path ? branchOf(meta.save, path) : 0), view = () => stepView(path, main(r), branch());
    return {
      id: `node-${path ?? 'rusty'}-${r.level}`, title: view().title,
      head: () => ({ art: h('span', 'pm-node-pic', view().art()), line: h('p', '', view().text) }),
      draw() {
        const { save, info } = meta, level = levelOf(path), has = level >= r.level, using = save.path === path, fork = path && has ? forkAt(r.level) : -1, looks = r.steps.some((s) => ['look', 'evolve', 'weapon', 'fork'].includes(s.kind));
        const more = r.steps.slice(1).map((s) => { const v = stepView(path, s, branch()); return h('div', 'pm-fact', h('span', 'pm-node-pic', v.art()), h('div', '', h('strong', '', v.title), h('span', '', v.text))); });
        const show = looks ? h('div', `pm-node-stage ${r.level === PATH_AT.final ? 'final' : ''}`, living(bare(robotAt(path, r.level, branch()), r.level, path ? [save.forks[path]?.[1] ?? 0, save.forks[path]?.[2] ?? 0] : undefined))) : null;
        return [state(), ...more, ways(), show, h('p', 'pm-dim', `Every purchase here also gives ${ROBOT_GAIN}.`)];

        function ways(): HTMLElement | null {
          const at = forkAt(r.level);
          if (!path || at < 0) return null;
          const chosen = save.forks[path]?.[at] ?? 0;
          return h('div', 'pm-pair', ...pathDef(path).forks[at as 0 | 1 | 2].options.map((o, i) => {
            const on = fork >= 0 && chosen === i;
            const el = keyed(button(`pm-option ${on ? 'on' : ''}`, () => { if (!on) { ctx.sheet(null); switchFork(ctx, path, at as 0 | 1 | 2, i as 0 | 1); } },
              h('span', 'pm-option-head', h('span', 'pm-letter', LETTERS[i]!), h('strong', '', o.name), on ? pic(ICONS.check) : null), h('span', 'pm-option-text', o.text)), `way-${at}-${i}`);
            el.disabled = fork < 0;
            el.setAttribute('aria-pressed', String(on));
            return el;
          }));
        }
        function state(): HTMLElement {
          if (has && path && !using) return use(path);
          if (has) return h('p', 'pm-state', pic(ICONS.check), fork >= 0 ? 'Yours. Tap the other one to switch, for free' : 'Yours');
          const shop = path ? info.paths.find((p) => p.id === path)! : null;
          if (shop && !shop.open) return info.features.path ? take(path!) : h('p', 'pm-state', pic(ICONS.padlock), 'Finish Rusty first');
          if (r.level > level + 1) return h('p', 'pm-state', pic(ICONS.padlock), `${r.level - level - 1} more to buy before this one`);
          if (!using) return use(path!);
          return buyButton(ctx, 'Buy', view().title, info.robot.cost!, () => { ctx.sheet(null); buyNext(ctx, `node-${path ?? 'rusty'}-${r.level}`); }, 'buy-node');
        }
      },
    };
  }

  const take = (path: PathId) => {
    const { name } = pathDef(path), label = mustChoose(meta) ? `See the ${name} path` : `Buy the ${name} path`;
    return mustChoose(meta) ? keyed(button('pw-plate pw-main', () => { ctx.sound('tap'); ctx.choosePath(path); }, label), 'take') : buyButton(ctx, label, label, meta.info.paths.find((p) => p.id === path)!.cost, () => openPath(ctx, path), 'take');
  };
  const use = (path: PathId) => keyed(button('pw-plate pw-main', () => { ctx.sheet(null); ctx.act({ kind: 'pick-path', path }, 'tap'); }, `Switch to ${robotDef(meta.info.paths.find((p) => p.id === path)!.robot).name}`), 'use');

  // ---------- The tree ----------
  function node(path: PathId | null, r: RoadLevel): HTMLElement {
    const branch = path ? branchOf(meta.save, path) : 0, view = stepView(path, main(r), branch), at = path ? forkAt(r.level) : -1, owned = levelOf(path) > 0;
    const next = r.state === 'next' && owned && meta.save.path === path, end = path !== null && r.level === PATH_AT.final;
    let art: HTMLElement;
    if (path && at === 0) art = h('span', 'pm-node-two', ...pathDef(path).robots.map((id, i) => { const p = portrait(id, r.level); p.classList.toggle('off', r.state === 'done' && i !== branch); return p; }));
    else if (path && at > 0) { const chosen = meta.save.forks[path]?.[at] ?? 0; art = h('span', 'pm-node-two', ...pathDef(path).forks[at as 1 | 2].options.map((o, i) => { const p = pic(effectIcon(o.effect)); p.classList.toggle('off', r.state === 'done' && i !== chosen); return p; })); }
    else art = view.art();
    const el = keyed(button(`pm-node ${r.state === 'next' && !next ? 'later' : r.state} ${at >= 0 ? 'fork' : ''} ${end ? 'end' : ''}`, () => { ctx.sound('tap'); ctx.sheet(sheet(path, r)); },
      h('span', 'pm-node-art', art, r.state === 'done' ? h('span', 'pm-node-check', pic(ICONS.check)) : null), h('span', 'pm-node-name', view.title)), `node-${path ?? 'rusty'}-${r.level}`);
    el.setAttribute('aria-label', `${view.title}. ${r.state === 'done' ? 'Yours' : next ? 'Next' : 'Later'}`);
    return el;
  }

  return {
    title: 'Upgrades',
    enter() { intro = unexplained(meta, 'paths'); arrived = true; },
    draw() {
      const { save, info } = meta, { robot } = info, final = robot.level >= robot.max;
      const trunk = h('div', 'pm-trunk', ...roadLevels(null, save.rusty).map((r) => node(null, r)));
      const branches = h('div', 'pm-branches', ...PATHS.map((p) => {
        const level = levelOf(p.id), used = save.path === p.id, el = h('section', `pm-branch ${level ? 'open' : ''} ${used ? 'used' : ''}`,
          h('h2', '', p.name), h('span', 'pm-branch-count', used ? 'In use' : level ? `${level - RUSTY_MAX} of ${PATH_MAX - RUSTY_MAX}` : info.features.path ? 'For sale' : 'After Rusty'), ...roadLevels(p.id, level).map((r) => node(p.id, r)));
        el.dataset['colour'] = p.colour;
        return el;
      }));
      if (arrived) { arrived = false; setTimeout(() => branches.parentElement?.querySelector('.pm-node.next')?.scrollIntoView({ block: 'center' }), 0); }
      const words = h('span', 'pm-level-words', h('span', '', 'Next'), h('strong', '', nextView(meta)?.title ?? ''));
      const foot = mustChoose(meta) ? keyed(button('pw-plate pw-main', () => { ctx.sound('tap'); ctx.choosePath(); }, 'Choose a path'), 'choose')
        : final || robot.cost === null ? h('p', 'pm-state', pic(ICONS.check), 'The final machine. Another path is waiting')
          : buyButton(ctx, words, `Buy ${nextView(meta)?.title}`, robot.cost, () => buyNext(ctx, `node-${save.path ?? 'rusty'}-${robot.level + 1}`), 'raise');
      return { body: [introLine(intro), h('div', 'pm-tree', trunk, branches)], foot: h('div', 'pm-foot pm-foot-row', foot) };
    },
  };
}
