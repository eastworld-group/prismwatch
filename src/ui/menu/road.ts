import type { PathId, RoadStep, Save } from '../../contracts';
import { PATH_AT } from '../../data';
import { h, pic } from '../game/dom';
import { ICONS, skillIcon } from '../game/icons';
import { portrait } from './art';
import { SIDE_SLOT } from './gearIcons';
import { branchOf, pathDef, ROBOT_GAIN, roadLevels, robotAt, robotDef, stepWeapon, weaponDef, type Known } from './logic';
import { weaponPic } from './parts';

export interface StepView { readonly title: string; readonly text: string; art(): HTMLElement }

/** One thing to buy, in words and a picture. The robot chosen at the first fork changes some of them. */
export function stepView(path: PathId | null, s: RoadStep, branch: 0 | 1): StepView {
  const robot = robotAt(path, s.level, branch), { skill } = robotDef(robot), up = skill?.upgrades.find((u) => u.level === s.level);
  const weapon = stepWeapon(path, s, branch), third = path && pathDef(path).weapons[2][branch], fork = path && pathDef(path).forks.find((f) => f.level === s.level);
  const view = (art: () => HTMLElement, title = s.title, text = s.text): StepView => ({ title, text, art });
  if (weapon) return path && s.level === PATH_AT.weapons[2] ? view(() => weaponPic(weapon), weaponDef(weapon).name, 'Your third weapon. It finds its own targets') : view(() => weaponPic(weapon));
  switch (s.kind) {
    case 'skill': return skill ? view(() => pic(skillIcon(skill.id)), `Skill: ${skill.name}`, skill.text) : view(() => pic(ICONS.energy));
    case 'look': return view(() => portrait(robot, s.level), s.title, skill && up ? `New look. ${skill.name}: ${up.text}` : s.text);
    case 'evolve': return view(() => (path ? portrait(robot, s.level) : pic(ICONS.ascension)));
    case 'side': return view(() => pic(SIDE_SLOT));
    case 'fork': return view(() => (s.level === PATH_AT.forks[0] ? portrait(robot, s.level) : s.level === PATH_AT.forks[1] && path ? weaponPic(pathDef(path).weapons[0]) : pic(ICONS.goals)), s.title, fork ? `${fork.options[0].name} or ${fork.options[1].name}. ${s.text}` : s.text);
    case 'power':
      if (s.level === PATH_AT.skillTwice && skill) return view(() => pic(skillIcon(skill.id)), s.title, `${skill.name} can store two uses`);
      return view(() => (s.level === PATH_AT.headStart && third ? weaponPic(third) : pic(ICONS.energy)));
    default: return view(() => pic(ICONS.energy));
  }
}

/** What the coins buy next, or null at the end of the road. */
export function nextView({ save, info }: Known): StepView | null {
  const { next } = info.robot;
  if (!next) return null;
  const view = stepView(save.path, next, save.path ? branchOf(save, save.path) : 0);
  // The small ones between two big ones say what they are worth.
  return save.path === null || next.kind === 'power' ? { ...view, text: `${view.text}. ${ROBOT_GAIN}` } : view;
}

/** Everything on a road, from the first purchase to the last, so the player always sees what is coming. */
export function roadList(save: Save, path: PathId | null, level: number): HTMLElement {
  const branch = path ? branchOf(save, path) : 0;
  return h('ol', 'pm-road', ...roadLevels(path, level).map((r) => {
    const el = h('li', r.state, h('span', 'pm-road-node', r.state === 'done' ? pic(ICONS.check) : null), h('div', 'pm-road-steps', ...r.steps.map((s) => {
      const v = stepView(path, s, branch);
      return h('div', 'pm-road-step', h('span', 'pm-road-art', v.art()), h('div', '', h('strong', '', v.title), h('span', '', v.text)));
    })));
    return el;
  }));
}
