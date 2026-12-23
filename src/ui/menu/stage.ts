import type { StageDef, StageId } from '../../contracts';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { CRATE_ART } from './gearIcons';
import { frontier, stageBoss, stageName, WAVES } from './logic';
import { keyed, stepper, type Ctx, type Sheet } from './parts';

/** Two rows of roofs, drawn once. Heights are fixed, so the city never changes between visits. */
const ROOFS = [[8, 30, 18, 44, 26, 60, 34, 22, 50, 70, 38, 28, 56, 46, 20, 64, 36, 48, 24, 40], [24, 14, 34, 20, 42, 16, 28, 38, 12, 30, 18, 44, 22, 36, 14, 26, 40, 18, 32, 20]];
const roofPath = (heights: readonly number[], step: number) => `M0 100${heights.map((y, i) => `V${100 - y}H${(i + 1) * step}`).join('')}V100Z`;
const CITY = `<svg viewBox="0 0 400 100" preserveAspectRatio="none" focusable="false"><path class="far" d="${roofPath(ROOFS[0]!, 20)}"/><path class="near" d="${roofPath(ROOFS[1]!, 20)}"/></svg>`;

export function sky(look: StageDef['look']): HTMLElement {
  const el = h('div', 'pm-sky', pic(CITY, 'pm-city'));
  el.dataset['look'] = look;
  el.setAttribute('aria-hidden', 'true');
  return el;
}

/** The waves of a stage as a line with its four crates, filled as far as the player got. `from` animates the last stretch. */
export function waveLine(ctx: Ctx, stage: StageId, reached: number, from = reached): HTMLElement {
  const marks = ctx.meta.info.milestones(stage), at = (wave: number) => `${(wave / WAVES) * 100}%`;
  const next = marks.find((m) => !m.done);
  const line = h('div', 'pm-waves', h('span', 'pm-waves-bar', h('i')), ...marks.map((m) => {
    const el = h('span', `pm-mile ${m.done ? 'done' : ''} ${m === next ? 'next' : ''}`, pic(CRATE_ART[m.crate]), h('em', '', m.done ? pic(ICONS.check) : String(m.wave)));
    el.style.left = at(m.wave);
    return el;
  }));
  line.style.setProperty('--reached', String(reached / WAVES));
  line.style.setProperty('--from', String(from / WAVES));
  line.setAttribute('role', 'img');
  line.setAttribute('aria-label', `${reached} of ${WAVES} waves held. ${next ? `The next crate is at wave ${next.wave}` : 'All crates found'}`);
  return line;
}

export interface Stages {
  readonly stage: StageId;
  readonly endless: boolean;
  /** Follows a finished run, so Play means what the player just did, or the stage it opened. */
  choose(stage: StageId, endless: boolean): void;
  card(): HTMLElement;
}

export function createStages(ctx: Ctx): Stages {
  const { meta } = ctx;
  let stage: StageId | null = null, endless = false;
  // A loaded or deleted save can close what was chosen before.
  const current = () => meta.info.stages.find((s) => s.open && s.id === stage)?.id ?? frontier(meta);
  const isEndless = () => endless && meta.info.features.endless;
  const pick = (id: StageId, noEnd: boolean) => { stage = id; endless = noEnd; ctx.sound('tap'); ctx.sheet(null); };

  function map(): Sheet {
    let note = '';
    const ascension = (by: number) => {
      const { save } = meta;
      note = ctx.act({ kind: 'ascension', level: save.ascension + by }, 'tap', true) ? '' : `Win the last stage at Ascension ${save.ascension} first`;
      ctx.refresh();
    };
    return {
      id: 'map', title: 'Where to?',
      draw() {
        const { save, info } = meta;
        const row = (key: string, on: boolean, open: boolean, title: string, text: string, tag: HTMLElement | null, press: () => void) => {
          const el = keyed(button(`pm-place ${on ? 'on' : ''}`, press, h('span', 'pm-place-words', h('strong', '', title), h('span', 'pm-dim', text)), open ? tag : pic(ICONS.padlock)), key);
          el.disabled = !open;
          el.setAttribute('aria-pressed', String(on));
          return el;
        };
        return [
          info.features.ascension ? h('div', 'pm-ascension', stepper('Lower Ascension', ICONS.left, save.ascension > 0, () => ascension(-1), 'asc-down'),
            h('span', '', pic(ICONS.ascension), `Ascension ${save.ascension}`), stepper('Higher Ascension', ICONS.right, true, () => ascension(1), 'asc-up')) : null,
          note ? h('p', 'pm-note', note) : null,
          info.features.endless ? row('endless', isEndless(), true, 'Endless', save.bestEndless ? `Best: wave ${save.bestEndless}` : 'No final wave. How far can you get?', null, () => pick(current(), true)) : null,
          ...info.stages.map((s) => {
            const left = info.milestones(s.id).filter((m) => !m.done).length, boss = stageBoss(s.id);
            const tag = h('span', 'pm-place-tag', s.won ? pic(ICONS.check) : null, left ? h('span', 'pm-left', pic(CRATE_ART.salvage), `x${left}`) : null);
            return row(`stage-${s.id}`, !isEndless() && s.id === current(), s.open, `${s.id}. ${stageName(s.id)}`, `${boss ?? 'No boss'}. Best: ${s.best} of ${WAVES} waves`, tag, () => pick(s.id, false));
          }),
        ];
      },
    };
  }

  return {
    get stage() { return current(); },
    get endless() { return isEndless(); },
    choose(next, noEnd) { stage = next; endless = noEnd; },
    card() {
      const { save, info } = meta, id = current(), open = info.stages.filter((s) => s.open), at = open.findIndex((s) => s.id === id), here = open[at]!, boss = stageBoss(id), noEnd = isEndless();
      const move = (by: number) => { stage = open[at + by]!.id; endless = false; ctx.sound('tap'); ctx.refresh(); };
      const words = keyed(button('pm-stage-words', () => { ctx.sound('tap'); ctx.sheet(map()); },
        h('span', 'pm-eyebrow', noEnd ? 'Endless' : `Stage ${id}`, !noEnd && info.features.ascension && save.ascension ? `, Ascension ${save.ascension}` : null, here.won && !noEnd ? pic(ICONS.check) : null),
        h('strong', 'pm-stage-name', stageName(id)),
        h('span', 'pm-facts', noEnd ? (save.bestEndless ? `Best: wave ${save.bestEndless}` : 'How far can you get?') : h('span', 'pm-boss', pic(ICONS.boss), boss ?? 'No boss'),
          noEnd ? null : h('span', '', here.best ? `Best: ${here.best} of ${WAVES}` : 'No waves held yet'))), 'map');
      words.setAttribute('aria-label', `${noEnd ? 'Endless' : `Stage ${id}`}, ${stageName(id)}. Choose another`);
      return h('section', 'pm-stage',
        h('div', 'pm-stage-row', stepper('Earlier stage', ICONS.left, at > 0, () => move(-1), 'stage-prev'), words, stepper('Later stage', ICONS.right, at < open.length - 1, () => move(1), 'stage-next')),
        noEnd ? null : waveLine(ctx, id, here.best));
    },
  };
}
