import type { RobotId } from '../../contracts';
import { ECONOMY, ROBOTS, ROBOT_MAX } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS, skillIcon } from '../game/icons';
import { living, lookLevels, portrait, shadowOf, tierAt } from './art';
import { unexplained } from './logic';
import { buyButton, introLine, keyed, levelTrack, type Ctx, type Screen } from './parts';

const percent = (n: number) => `${Math.round(n * 100)}%`;

export function createRobots(ctx: Ctx): Screen & { show(id: RobotId): void } {
  const { meta } = ctx;
  let view: RobotId | null = null, intro: ReturnType<typeof unexplained> = null;

  function levelUp(id: RobotId): void {
    const before = meta.save.robots[id] ?? 1;
    ctx.burst('robot-art');
    if (!ctx.act({ kind: 'level-robot', robot: id }, 'level-up')) return;
    const level = meta.save.robots[id]!, robot = ROBOTS.find((r) => r.id === id)!, up = robot.skill.upgrades.find((u) => u.level === level);
    if (!up) return;
    ctx.sound('unlock');
    ctx.moment({
      size: 'robot', eyebrow: `${robot.name}, level ${level}`, title: level === ROBOT_MAX ? 'Final form' : 'New look', text: `${robot.skill.name}: ${up.text}`,
      before: portrait(id, tierAt(id, before)), art: living(id, tierAt(id, level)), button: 'Continue',
    });
  }

  const thumb = (id: RobotId, name: string, on: boolean) => {
    const { save } = meta, level = save.robots[id];
    const el = keyed(button(`pm-thumb ${on ? 'on' : ''} ${level === undefined ? 'locked' : ''}`, () => { view = id; ctx.sound('tap'); ctx.refresh(); },
      level === undefined ? shadowOf(id) : portrait(id, tierAt(id, level)), h('span', 'pm-thumb-tag', level === undefined ? pic(ICONS.padlock) : save.robot === id ? pic(ICONS.check) : `${level}`)), `robot-${id}`);
    el.setAttribute('aria-pressed', String(on));
    el.setAttribute('aria-label', level === undefined ? `${name}, not found yet` : `${name}, level ${level}${save.robot === id ? ', in use' : ''}`);
    return el;
  };

  return {
    title: 'Robots',
    show(id) { view = id; },
    enter() { view = null; intro = unexplained(meta, 'robots'); },
    draw() {
      const { save, info } = meta, id = view ?? save.robot, robot = ROBOTS.find((r) => r.id === id)!, level = save.robots[id], owned = level !== undefined;
      const now = tierAt(id, level ?? 1), looks = lookLevels(id), nextLook = looks.find((l) => l > (level ?? 1)), { skill } = robot;
      const picker = h('div', 'pm-thumbs', ...ROBOTS.map((r) => thumb(r.id, r.name, r.id === id)));

      const words = h('div', 'pm-show-words', h('h2', '', robot.name), h('p', 'pm-dim', robot.personality),
        owned ? h('p', 'pm-level', 'Level ', h('strong', '', String(level)), ` of ${ROBOT_MAX}`) : h('p', 'pm-how', pic(ICONS.padlock), info.howToUnlock(id)),
        owned && level > 1 ? h('p', 'pm-dim', `Its level gives +${percent(ECONOMY.robot.damage * (level - 1))} damage, +${ECONOMY.robot.baseHp * (level - 1)} base health`) : null,
        owned && nextLook ? h('div', 'pm-next-look', portrait(id, tierAt(id, nextLook)), h('span', '', `New look at level ${nextLook}`)) : null);
      const art = keyed(owned ? living(id, now) : shadowOf(id, 0, 'big'), 'robot-art');
      const upgrades = h('ul', 'pm-steps', ...skill.upgrades.map((u) => {
        const has = owned && level >= u.level;
        return h('li', has ? 'has' : '', has ? pic(ICONS.check) : h('span', 'pm-at', `Lv ${u.level}`), h('span', '', u.text));
      }));

      const cost = info.robotCost(id);
      const use = owned && save.robot !== id ? keyed(button('pw-plate pw-side', () => ctx.act({ kind: 'pick-robot', robot: id }, 'tap'), `Use ${robot.name}`), 'use') : null;
      const buy = cost !== null && info.features.upgrades ? buyButton(`Level ${level! + 1}`, cost, save.scrap, () => levelUp(id), () => ctx.sound('refuse'), 'buy-robot') : null;
      const gain = `Level ${(level ?? 1) + 1}: +${percent(ECONOMY.robot.damage)} damage, +${ECONOMY.robot.baseHp} base health${nextLook === (level ?? 1) + 1 ? ', new look' : ''}`;
      return {
        body: [
          introLine(intro), picker,
          h('div', 'pm-show', art, words),
          owned ? levelTrack(level, ROBOT_MAX, looks) : null,
          h('div', 'pm-card', h('h3', '', 'Always on'), h('p', '', robot.passive.text)),
          h('div', 'pm-card pm-skill-card', pic(skillIcon(skill.id)), h('div', '', h('h3', '', `Skill: ${skill.name}`), h('p', '', skill.text), upgrades)),
          owned && level > 1 ? keyed(button('pm-quiet', () => ctx.ask({ title: `Reset ${robot.name}?`, text: 'It goes back to level 1, and every Scrap you spent on it comes back.', yes: 'Reset', no: 'Keep' },
            () => ctx.act({ kind: 'refund', what: { robot: id } }, 'back')), 'Reset and get the Scrap back'), 'refund') : null,
        ],
        foot: owned && (use || buy) ? h('div', 'pm-foot', buy ? h('p', 'pm-gain', gain) : null, h('div', 'pm-foot-row', use, buy)) : null,
      };
    },
  };
}
