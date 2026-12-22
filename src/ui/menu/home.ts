import type { StageDef, StageId } from '../../contracts';
import { ROBOTS } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { living, tierAt } from './art';
import { badge, frontier, openTabs, stageBoss, stageLook, stageName, unexplained, upgradeTab } from './logic';
import { goalBar, introLine, keyed, type Ctx, type Screen } from './parts';

/** Two rows of roofs, drawn once. Heights are fixed, so the city never changes between visits. */
const ROOFS = [[8, 30, 18, 44, 26, 60, 34, 22, 50, 70, 38, 28, 56, 46, 20, 64, 36, 48, 24, 40], [24, 14, 34, 20, 42, 16, 28, 38, 12, 30, 18, 44, 22, 36, 14, 26, 40, 18, 32, 20]];
const roofPath = (heights: readonly number[], step: number) => `M0 100${heights.map((y, i) => `V${100 - y}H${(i + 1) * step}`).join('')}V100Z`;
const CITY = `<svg viewBox="0 0 400 100" preserveAspectRatio="none" focusable="false"><path class="far" d="${roofPath(ROOFS[0]!, 20)}"/><path class="near" d="${roofPath(ROOFS[1]!, 20)}"/></svg>`;

export function sky(look: StageDef['look']): HTMLElement {
  const el = h('div', 'pm-sky', h('span', 'pm-beam'), pic(CITY, 'pm-city'));
  el.dataset['look'] = look;
  el.setAttribute('aria-hidden', 'true');
  return el;
}

export interface Home extends Screen {
  readonly stage: StageId;
  readonly endless: boolean;
  /** Follows a finished run, so Play means what the player just did, or the stage it opened. */
  choose(stage: StageId, endless: boolean): void;
}

export function createHome(ctx: Ctx): Home {
  const { meta } = ctx;
  let stage: StageId | null = null, endless = false, intro: ReturnType<typeof unexplained> = null, note = '';
  // A loaded or deleted save can close what was chosen before.
  const current = () => meta.info.stages.find((s) => s.open && s.id === stage)?.id ?? frontier(meta);

  const stepper = (label: string, svg: string, enabled: boolean, onPress: () => void, key: string) => {
    const el = keyed(button('pm-step', onPress, pic(svg)), key);
    el.setAttribute('aria-label', label);
    el.disabled = !enabled;
    return el;
  };

  function stagePicker(): HTMLElement {
    const { save, info } = meta, id = current(), open = info.stages.filter((s) => s.open), at = open.findIndex((s) => s.id === id), here = open[at];
    const move = (by: number) => { stage = open[at + by]!.id; note = ''; ctx.sound('tap'); ctx.refresh(); };
    const boss = stageBoss(id);
    const pips = h('ol', 'pm-pips', ...info.stages.map((s) => h('li', `${s.won ? 'won' : s.open ? 'open' : ''} ${s.id === id ? 'here' : ''}`)));
    pips.setAttribute('role', 'img');
    pips.setAttribute('aria-label', `${save.stagesWon.length} of ${info.stages.length} stages won`);
    const words = endless
      ? h('div', 'pm-stage-words', h('span', 'pm-eyebrow', 'Endless'), h('h2', '', stageName(id)), h('span', 'pm-facts', save.bestEndless ? `Best: wave ${save.bestEndless}` : 'How far can you get?'))
      : h('div', 'pm-stage-words',
        h('span', 'pm-eyebrow', `Stage ${id}`, here?.won ? h('span', 'pm-won', pic(ICONS.check), 'Won') : null),
        h('h2', '', stageName(id)),
        h('span', 'pm-facts', boss ? h('span', 'pm-boss', pic(ICONS.boss), boss) : null, h('span', '', here?.won ? '' : save.bestWave[id] !== undefined ? `Best: wave ${save.bestWave[id] + 1}` : 'Not played yet')));
    return h('div', 'pm-stage',
      h('div', 'pm-stage-row', stepper('Earlier stage', ICONS.left, at > 0, () => move(-1), 'stage-prev'), words, stepper('Later stage', ICONS.right, at >= 0 && at < open.length - 1, () => move(1), 'stage-next')),
      info.stages.length > 1 && !endless ? pips : null);
  }

  /** Only for players who opened them. */
  function modes(): HTMLElement | null {
    const { save, info } = meta;
    if (!info.features.endless && !info.features.ascension) return null;
    const mode = (name: string, on: boolean, value: boolean) => {
      const el = keyed(button(`pm-mode ${on ? 'on' : ''}`, () => { endless = value; ctx.sound('tap'); ctx.refresh(); }, name), `mode-${name}`);
      el.setAttribute('aria-pressed', String(on));
      return el;
    };
    const step = (by: number) => {
      const ok = ctx.act({ kind: 'ascension', level: save.ascension + by }, 'tap', true);
      note = ok || by < 0 ? '' : `Win the last stage at Ascension ${save.ascension} first`;
      ctx.refresh();
    };
    return h('div', 'pm-modes',
      info.features.endless ? h('div', 'pm-switch', mode('Stages', !endless, false), mode('Endless', endless, true)) : null,
      info.features.ascension && !endless ? h('div', 'pm-ascension', stepper('Lower Ascension', ICONS.left, save.ascension > 0, () => step(-1), 'asc-down'),
        h('span', '', pic(ICONS.ascension), `Ascension ${save.ascension}`), stepper('Higher Ascension', ICONS.right, true, () => step(1), 'asc-up')) : null);
  }

  return {
    title: 'Prismwatch',
    get stage() { return current(); },
    get endless() { return endless; },
    choose(next, noEnd) { stage = next; endless = noEnd; },
    enter() { intro = unexplained(meta, 'home'); note = ''; },
    draw() {
      if (!meta.info.features.endless) endless = false;
      const { save, info } = meta, robot = ROBOTS.find((r) => r.id === save.robot)!, level = save.robots[save.robot] ?? 1, tab = upgradeTab(meta), ready = badge(meta, tab);
      const goal = goalBar(info.next);
      const goalRow = openTabs(meta).length > 1
        ? keyed(button('pm-goal-button', () => ctx.go(tab), goal, h('span', 'pm-goal-go', ready ? h('span', 'pm-badge', String(info.affordable || ready)) : null, 'Upgrade', pic(ICONS.right))), 'goal')
        : goal;
      const play = keyed(button('pw-plate pw-main pm-play', () => ctx.play(), 'Play'), 'play');
      return {
        body: [
          h('div', 'pm-hero', sky(stageLook(current())), living(save.robot, tierAt(save.robot, level)),
            h('div', 'pm-hero-name', h('h2', '', robot.name), h('span', '', `Level ${level}`))),
          introLine(intro), modes(), stagePicker(), note ? h('p', 'pm-note', note) : null, goalRow,
        ],
        foot: h('div', 'pm-foot-one', play),
      };
    },
  };
}
