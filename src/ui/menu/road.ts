import type { PathId, RoadStep, RobotId } from '../../contracts';
import { h, pic } from '../game/dom';
import { ICONS, skillIcon } from '../game/icons';
import { portrait, shadowOf } from './art';
import { SIDE_SLOT } from './gearIcons';
import { pathDef, robotDef, ROBOT_GAIN, roadLevels, stepWeapon } from './logic';
import { weaponPic } from './parts';

/** Every step of a road, from the first to the last, so the player always sees what is coming. */
export function roadList(path: PathId | null, level: number, robot: RobotId): HTMLElement {
  const { skill } = robotDef(robot);

  function step(s: RoadStep): HTMLElement {
    const weapon = stepWeapon(path, s), up = skill?.upgrades.find((u) => u.level === s.level), has = s.level <= level;
    let art = pic(SIDE_SLOT), { title, text } = s;
    if (weapon) art = weaponPic(weapon);
    else if (s.kind === 'skill' && skill) { art = pic(skillIcon(skill.id)); title = `Skill: ${skill.name}`; ({ text } = skill); }
    else if (s.kind === 'look') { art = has ? portrait(robot, s.level) : shadowOf(robot, s.level); if (skill && up) text = `New look. ${skill.name}: ${up.text}`; }
    else if (s.kind === 'robot' && path) { const second = pathDef(path).robots[1]; art = has ? portrait(second, s.level) : shadowOf(second, s.level); title = `Second robot: ${s.title}`; }
    else if (s.kind === 'path') art = pic(ICONS.ascension);
    return h('div', 'pm-road-step', h('span', 'pm-road-art', art), h('div', '', h('strong', '', title), h('span', '', text)));
  }

  return h('section', 'pm-road-box', h('p', 'pm-dim', `Every level: ${ROBOT_GAIN}`),
    h('ol', 'pm-road', ...roadLevels(path, level).map((r) => {
      const el = h('li', r.state, h('span', 'pm-road-node', r.state === 'done' ? pic(ICONS.check) : String(r.level)), h('div', 'pm-road-steps', ...(r.steps.length ? r.steps.map(step) : [h('span', 'pm-road-plain', ROBOT_GAIN)])));
      el.setAttribute('aria-label', `Level ${r.level}${r.state === 'done' ? ', reached' : r.state === 'next' ? ', next' : ''}`);
      return el;
    })));
}
