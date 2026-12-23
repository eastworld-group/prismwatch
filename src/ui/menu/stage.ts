import type { StageDef, StageId } from '../../contracts';
import { STAR_GOALS, starPay } from '../../data';
import { paintCity } from '../../render/game/city';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { CRATE_ART } from './gearIcons';
import { frontier, stageBoss, stageLook, stageName, WAVES } from './logic';
import { keyed, stepper, type Ctx, type Sheet } from './parts';
import { stageStars, starGoals } from './stars';

const pictures = new Map<string, string>();
/** The same picture as in the battle, painted once for each size. */
function picture(look: StageDef['look'], ratio: number): string {
  const key = `${look}:${ratio}`, had = pictures.get(key);
  if (had) return had;
  const url = paintCity(look, ratio).city.toDataURL('image/jpeg', 0.86);
  pictures.set(key, url);
  return url;
}

export function sky(look: StageDef['look'], ratio = 0.7): HTMLElement {
  const el = h('div', 'pm-sky');
  el.style.backgroundImage = `url(${picture(look, ratio)})`;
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
  /** Where Play leads, in one line. A tap opens the map. */
  line(): HTMLElement;
}

export function createStages(ctx: Ctx): Stages {
  const { meta } = ctx;
  let stage: StageId | null = null, endless = false;
  // A loaded or deleted save can close what was chosen before.
  const current = () => meta.info.stages.find((s) => s.open && s.id === stage)?.id ?? frontier(meta);
  const isEndless = () => endless && meta.info.features.endless;
  const pick = (id: StageId, noEnd: boolean) => { stage = id; endless = noEnd; ctx.sound('tap'); ctx.sheet(null); };

  function map(): Sheet {
    let note = '', open: StageId | null = null;
    const ascension = (by: number) => {
      const { save } = meta;
      note = ctx.act({ kind: 'ascension', level: save.ascension + by }, 'tap', true) ? '' : `Win the last stage at Ascension ${save.ascension} first`;
      ctx.refresh();
    };
    return {
      id: 'map', title: 'Where to?',
      draw() {
        const { save, info } = meta;
        const row = (key: string, look: StageDef['look'] | null, on: boolean, title: string, text: string, tag: HTMLElement | null, press: () => void) => {
          const el = keyed(button(`pm-place ${on ? 'on' : ''}`, press, look ? sky(look, 0.45) : null, h('span', 'pm-place-words', h('strong', '', title), h('span', 'pm-dim', text)), tag), key);
          if (on) el.setAttribute('aria-current', 'true');
          return el;
        };
        let collapse: (() => void) | undefined;
        return [
          info.features.ascension ? h('div', 'pm-ascension', stepper('Lower Ascension', ICONS.left, save.ascension > 0, () => ascension(-1), 'asc-down'),
            h('span', '', pic(ICONS.ascension), `Ascension ${save.ascension}`), stepper('Higher Ascension', ICONS.right, true, () => ascension(1), 'asc-up')) : null,
          note ? h('p', 'pm-note', note) : null,
          isEndless() ? null : waveLine(ctx, current(), info.stages.find((s) => s.id === current())!.best),
          info.features.endless ? row('endless', null, isEndless(), 'Endless', save.bestEndless ? `Best: wave ${save.bestEndless}` : 'No final wave. How far can you get?', null, () => pick(current(), true)) : null,
          ...info.stages.map((s) => {
            const left = info.milestones(s.id).filter((m) => !m.done).length, boss = stageBoss(s.id);
            const tag = h('span', 'pm-place-tag', stageStars(s.stars),
              !s.open ? pic(ICONS.padlock) : left ? h('span', 'pm-left', pic(CRATE_ART.salvage), `x${left}`) : null);
            const goals = starGoals(STAR_GOALS.map(({ text }, i) => ({ text, have: s.stars[i]!, fresh: false })));
            const choose = s.open ? keyed(button('pw-plate pw-main', () => pick(s.id, false), `Choose stage ${s.id}`), `choose-${s.id}`)
              : h('p', 'pm-dim', `Win stage ${s.id - 1} to open`);
            const detail = h('div', 'pm-place-detail', goals,
              h('p', 'pm-dim', s.stars.every(Boolean) ? 'All stars earned' : `${starPay(s.id)} coins per new star · All three earn a Prime crate`), choose);
            const place = row(`stage-${s.id}`, stageLook(s.id), !isEndless() && s.id === current(),
              `${s.id}. ${stageName(s.id)}`, `${boss ?? 'No boss'}. Best: ${s.best} of ${WAVES} waves`, tag, () => {
                ctx.sound('tap');
                const expand = detail.hidden;
                collapse?.();
                if (!expand) return;
                show(true);
                entry.scrollIntoView({ block: 'nearest' });
              });
            const show = (on: boolean) => {
              detail.hidden = !on;
              place.setAttribute('aria-expanded', String(on));
              open = on ? s.id : null;
              collapse = on ? () => show(false) : undefined;
            };
            if (s.id === open) show(true); else { detail.hidden = true; place.setAttribute('aria-expanded', 'false'); }
            if (!s.open) {
              place.classList.add('locked');
              place.setAttribute('aria-label', `Stage ${s.id}, ${stageName(s.id)}, locked, 0 of ${s.stars.length} stars`);
            }
            const entry = h('div', 'pm-stage-entry', place, detail);
            return entry;
          }),
        ];
      },
    };
  }

  return {
    get stage() { return current(); },
    get endless() { return isEndless(); },
    choose(next, noEnd) { stage = next; endless = noEnd; },
    line() {
      const { save, info } = meta, id = current(), noEnd = isEndless(), where = noEnd ? 'Endless' : `Stage ${id}`;
      const el = keyed(button('pm-where', () => { ctx.sound('tap'); ctx.sheet(map()); },
        h('strong', '', where), h('span', '', stageName(id), info.features.ascension && save.ascension && !noEnd ? `, Ascension ${save.ascension}` : null), pic(ICONS.right)), 'map');
      el.setAttribute('aria-label', `${where}, ${stageName(id)}. Choose another`);
      return el;
    },
  };
}
