import type { PartSlot } from '../../contracts';
import { outfitKey } from '../../art/registry';
import { PARTS, RUSTY_MAX } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { living } from './art';
import { gearIcon, PART_ICONS } from './gearIcons';
import { buyNext } from './growth';
import { familyOf, mark, mustChoose, robotDef, stageLook, tierOf, unexplained } from './logic';
import { FLOAT_MS, amount, buyButton, counter, introLine, keyed, levelTrack, pips, price, replay, type Ctx, type Screen } from './parts';
import { partSheet } from './partSheet';
import { nextView } from './road';
import { sky, type Stages } from './stage';
import { wallStrip } from './wall';

const svg = (box: string, inner: string, fit = '') => `<svg viewBox="${box}" ${fit} focusable="false">${inner}</svg>`;
/** The workshop, its door open to the stage that comes next. */
const WALL = svg('0 0 400 400', `<path fill="#0f2b33" d="M0 0H72V334H0ZM328 0H400V334H328ZM72 0H328V52H72Z"/><path fill="#0c242b" d="M20 0h34v330H20ZM346 0h34v330h-34Z"/>
<path fill="#071a20" d="M0 334H400V400H0Z"/><path fill="#1b434d" d="M0 330H400V334H0ZM68 52h5v278h-5ZM327 52h5v278h-5ZM68 52H332V57H68Z"/>
<path fill="#0a1f26" d="${[90, 130, 170, 210, 250, 290].map((x) => `M${x} 30h20l-12 22h-20Z`).join('')}M0 22H400V30H0Z"/><path fill="none" stroke="#0a1f26" stroke-width="5" d="M92 52V92a11 11 0 1 0 16 10"/>`, 'preserveAspectRatio="xMidYMax slice"');
const PAD = svg('0 0 300 84', `<ellipse cx="150" cy="50" rx="146" ry="32" fill="#040e11"/><ellipse cx="150" cy="40" rx="142" ry="32" fill="#2a545c"/><ellipse cx="150" cy="36" rx="142" ry="32" fill="#1c3740"/>
<ellipse cx="150" cy="36" rx="122" ry="26" fill="none" stroke="#d4a861" stroke-width="5" stroke-dasharray="26 15"/><ellipse cx="150" cy="36" rx="100" ry="20" fill="#24505a"/><ellipse cx="150" cy="36" rx="100" ry="20" fill="none" stroke="#0c242b" stroke-width="2"/>`);

export interface Home extends Screen {
  /** The robot flashes and hops, and the new Power floats up. */
  cheer(gain: number): void;
}

export function createHome(ctx: Ctx, stages: Stages, openPart: () => string | null): Home {
  const { meta } = ctx;
  let intro: ReturnType<typeof unexplained> = null, wears = '', seen = '';

  // The robot stays on the page between draws, so it never stops breathing.
  const robot = keyed(button('pm-robot', () => { ctx.sound('tap'); ctx.go('paths'); }), 'robot'), left = h('div', 'pm-side-slots'), right = h('div', 'pm-side-slots right'), number = h('strong'), floats = h('span', 'pm-floats');
  const power = counter(number, meta.info.power), plaque = h('div', 'pm-power', h('span', '', pic(ICONS.energy), 'Power'), number, floats);
  plaque.setAttribute('role', 'img');
  const wall = pic(WALL, 'pm-wall'), door = h('div', 'pm-door'), hero = h('div', 'pm-hero', door, wall, h('span', 'pm-lamp'), pic(PAD, 'pm-pad'), robot, plaque, left, right);

  /** Says what the part does and what it gives now. Its own name waits on the sheet. */
  function slot(id: PartSlot, name: string, stat: string): HTMLElement {
    const { info } = meta, part = info.parts[id], ready = info.affordable.parts.includes(id), sheet = partSheet(ctx, id);
    const art = h('span', 'pm-slot-art', pic(part.gear ? gearIcon(familyOf(part.gear).id) : PART_ICONS[id]), part.gear ? pips(tierOf(part.gear)) : null);
    const el = keyed(button(`pm-slot ${ready ? 'ready' : ''} ${part.gear ? 'worn' : ''} ${openPart() === sheet.id ? 'on' : ''}`, () => { ctx.sound('tap'); ctx.sheet(sheet); },
      h('span', 'pm-slot-name', h('strong', '', part.now), h('span', '', stat)), art, h('span', 'pm-slot-foot', h('span', '', mark(part.level)), part.cost === null ? h('span', '', 'Top') : price(part.cost)),
      part.better ? h('span', 'pm-better', pic(ICONS.ascension)) : null), `slot-${id}`);
    if (part.gear) el.dataset['tier'] = String(tierOf(part.gear));
    el.setAttribute('aria-label', `${name}, ${stat} ${part.now}, ${mark(part.level)}${part.cost === null ? '' : `, next one ${part.cost} coins`}${ready ? ', can be bought' : ''}${part.better ? ', better gear waits' : ''}`);
    return el;
  }

  function levelButton(): HTMLElement {
    const { info } = meta, { level, max, cost, path } = info.robot, next = nextView(meta), name = robotDef(info.robot.id).name, before = path ? RUSTY_MAX : 0;
    if (mustChoose(meta)) return keyed(button('pw-plate pw-main pm-choose', () => { ctx.sound('tap'); ctx.choosePath(); }, h('strong', '', 'Choose a path'), h('span', '', `${name} is ready to become something`)), 'level');
    const words = h('span', 'pm-level-words', h('strong', '', next ? next.title : `${name}, complete`),
      h('span', '', next ? next.text : 'The final machine. Another path is waiting'), levelTrack(level - before, max - before, info.robot.road.filter((s) => s.kind === 'look' || s.kind === 'fork').map((s) => s.level - before)));
    if (cost !== null) { const el = buyButton(ctx, words, `Buy ${next!.title}`, cost, () => buyNext(ctx), 'level'); el.classList.add('pm-level-up'); return el; }
    return keyed(h('div', 'pm-level-up full', words), 'level');
  }

  /** A run that was left in the middle comes first. */
  function playButtons(): HTMLElement {
    const run = ctx.waiting();
    if (!run) return h('div', '', keyed(button('pw-plate pw-main pm-play', () => ctx.play(), 'Play'), 'play'));
    return h('div', 'pm-play-two', keyed(button('pw-plate pw-side pm-play', () => ctx.play(), 'New run'), 'new-run'), keyed(button('pw-plate pw-main pm-play', () => ctx.resume(), h('strong', '', 'Continue'), h('span', '', `Stage ${run.stage}, wave ${run.wave}`)), 'play'));
  }

  return {
    title: '',
    enter() { intro = unexplained(meta, 'home'); },
    cheer(gain) {
      replay(robot, 'hop');
      replay(plaque, 'bump');
      const text = h('i', '', `+${amount(gain)}`);
      setTimeout(() => text.remove(), FLOAT_MS);
      floats.replaceChildren(text);
    },
    draw() {
      const { info } = meta, key = outfitKey(info.outfit);
      if (key !== wears) { wears = key; robot.replaceChildren(living(info.outfit)); }
      const look = stageLook(stages.stage);
      if (look !== seen) { seen = look; door.replaceChildren(sky(look, 0.9)); }
      robot.setAttribute('aria-label', `${robotDef(meta.info.robot.id).name}. See everything it can become`);
      power.to(info.power);
      plaque.setAttribute('aria-label', `Power ${amount(info.power)}`);
      PARTS.forEach((p, i) => {
        const side = i % 2 ? right : left, at = Math.floor(i / 2), old = side.children[at], el = slot(p.slot, p.name, p.stat);
        if (old) old.replaceWith(el); else side.append(el);
      });
      const under = [introLine(intro), wallStrip(ctx), levelButton(), stages.card()].filter((n) => n !== null);
      // The sheet covers these.
      for (const n of under) n.inert = openPart() !== null;
      return { body: [hero, ...under], foot: playButtons() };
    },
  };
}
