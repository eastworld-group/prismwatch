import type { Rewards, RunResult, StageId, Unlock } from '../../contracts';
import { bar, button, h, pic, type PressButton } from '../game/dom';
import { ICONS, weaponIcon } from '../game/icons';
import { damageRows, resultText, weaponDef } from '../game/logic';
import { living, tierAt } from './art';
import { sky } from './home';
import { badge, stageLook, stageName, upgradeTab } from './logic';
import { amount, goalBar, group, isRobot, weaponPic, type Ctx } from './parts';

const PART_MS = 230, ROW_MS = 200;
const ROW_ICONS: Record<Unlock['kind'], string> = {
  stage: ICONS.right, robot: ICONS.robots, weapon: ICONS.weapons, feature: ICONS.base, achievement: ICONS.goals, order: ICONS.check, 'module-offer': ICONS.modules, mastery: ICONS.mastery,
};
const isBig = (u: Unlock) => u.kind === 'robot' || u.kind === 'weapon';

export interface Results {
  readonly el: HTMLElement;
  show(result: RunResult, rewards: Rewards): void;
  /** Tap anywhere: everything still counting is counted. */
  skip(): void;
  stop(): void;
  focus(): void;
}

export function createResults(ctx: Ctx, onHome: () => void, onPlay: (stage: StageId, endless: boolean) => void): Results {
  const el = h('div', 'pm-results');
  el.hidden = true;
  const heading = h('h1');
  heading.tabIndex = -1;
  let timers: number[] = [], frame = 0, finish: (() => void) | null = null, big: Unlock[] = [];
  const later = (ms: number, run: () => void) => { timers.push(window.setTimeout(run, ms)); };
  const stop = () => { timers.forEach((t) => clearTimeout(t)); timers = []; cancelAnimationFrame(frame); finish = null; };

  /** Robots and weapons get the whole screen, one after the other. Everything else is a line in the list. */
  function showBig(): void {
    const u = big.shift();
    if (!u) return;
    const { robots } = ctx.meta.save, robot = u.kind === 'robot' && isRobot(u.id, robots) ? u.id : null;
    ctx.sound('unlock');
    ctx.moment({
      size: robot ? 'robot' : 'thing', eyebrow: robot ? 'A new robot' : 'A new weapon', title: u.title, text: u.text,
      art: robot ? living(robot, tierAt(robot, robots[robot] ?? 1)) : weaponPic(u.id as never), button: 'Continue', then: showBig,
    });
  }

  /** While something big is still to come, a press on any button only moves things along. */
  const go = (run: () => void) => () => {
    if (finish && big.length) { finish(); return; }
    stop();
    run();
  };

  return {
    el,
    show(result, rewards) {
      stop();
      const { config } = result, text = resultText(result), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const opened = rewards.unlocks.find((u) => u.kind === 'stage'), small = rewards.unlocks.filter((u) => !isBig(u));
      big = rewards.unlocks.filter(isBig);

      heading.textContent = text.title;
      const total = h('strong', 'pm-total-number', '0');
      const parts = rewards.parts.map((p) => h('li', 'wait', h('span', '', p.label), h('strong', '', `+${amount(p.amount)}`)));
      const rows = small.map((u) => h('li', `pm-unlock wait ${u.kind}`, pic(ROW_ICONS[u.kind]), h('span', '', h('strong', '', u.title), h('span', 'pm-dim', u.text))));
      const damage = damageRows(result.damageByWeapon);
      const stat = (name: string, value: number) => h('div', '', h('dt', '', name), h('dd', '', amount(value)));

      const tab = upgradeTab(ctx.meta), ready = ctx.meta.info.affordable + badge(ctx.meta, 'modules');
      const upgrade = button('pw-plate pw-side pm-upgrade', go(() => ctx.go(tab)), 'Upgrade', ready ? h('span', 'pm-badge', String(ready)) : null);
      upgrade.setAttribute('aria-label', ready ? `Upgrade, ${ready} ready` : 'Upgrade');
      const again: PressButton = opened
        ? button('pw-plate pw-main pm-again', go(() => onPlay(Number(opened.id), false)), 'Next stage')
        : button('pw-plate pw-main pm-again', go(() => onPlay(config.stage, config.endless)), 'Play again');
      const home = button('pm-home', go(onHome), pic(ICONS.home));
      home.setAttribute('aria-label', 'Home');

      const art = living(config.robot, tierAt(config.robot, config.robotLevel), result.won ? 'cheer' : 'slump');
      const report = damage.length ? group('Damage by weapon', h('ul', 'pw-damage', ...damage.map((r) => {
          const b = bar('damage'), row = h('li', '', pic(weaponIcon(r.weapon)), h('span', '', r.name), h('em', '', `${r.amount}, ${r.percent}%`), b.el), colour = weaponDef(r.weapon)?.colour;
          b.set(r.bar);
          if (colour) row.dataset['colour'] = colour;
          return row;
        }))) : null;
      report?.classList.add('wait');
      const scroll = h('div', 'pm-scroll',
        h('section', 'pm-pay', h('div', 'pm-total', pic(ICONS.scrap), total, h('span', '', 'Scrap')), h('ul', 'pm-parts', ...parts)),
        rows.length ? h('ul', 'pm-unlocks', ...rows) : null,
        report);
      scroll.tabIndex = 0;
      scroll.setAttribute('role', 'region');
      scroll.setAttribute('aria-label', 'Run report');
      el.className = `pm-results ${result.won ? 'won' : 'lost'}`;
      el.replaceChildren(
        h('header', 'pm-result-head', sky(stageLook(config.stage)), art, h('div', '', h('p', 'pm-eyebrow', config.endless ? 'Endless' : `Stage ${config.stage}, ${stageName(config.stage)}`), heading, h('p', '', text.line, rewards.newBest ? h('span', 'pw-tag', 'New best') : null)), home),
        h('dl', 'pm-stats', stat('Kills', result.kills), stat('Level', result.level), stat('Attacks stopped', result.blocked)),
        scroll,
        h('div', 'pm-foot', goalBar(rewards.next), h('div', 'pm-foot-row', upgrade, again)));
      el.hidden = false;
      scroll.scrollTop = 0;

      // Counts up part by part, then the small unlocks, then the big ones.
      let shown = 0, target = 0;
      const tick = () => {
        shown = Math.min(target, shown + Math.max(1, (target - shown) * 0.2));
        total.textContent = amount(Math.floor(shown));
        if (shown < target) frame = requestAnimationFrame(tick);
      };
      finish = () => {
        stop();
        total.textContent = amount(rewards.scrap);
        for (const row of [...parts, ...rows, report]) row?.classList.remove('wait');
        showBig();
      };
      if (still) { finish(); return; }
      parts.forEach((row, i) => later(350 + i * PART_MS, () => { row.classList.remove('wait'); ctx.sound('count'); target += rewards.parts[i]!.amount; cancelAnimationFrame(frame); tick(); }));
      const after = 350 + parts.length * PART_MS + 150;
      rows.forEach((row, i) => later(after + i * ROW_MS, () => { row.classList.remove('wait'); ctx.sound('count'); }));
      later(after + rows.length * ROW_MS + 300, () => finish?.());
    },
    skip() { finish?.(); },
    stop() { stop(); big = []; el.hidden = true; el.replaceChildren(); },
    focus() { heading.focus({ preventScroll: true }); },
  };
}
