import { outfitKey } from '../../art/registry';
import { button, h, pic } from '../game/dom';
import { living } from './art';
import { buyNext } from './growth';
import { mustChoose, robotDef, stageLook, unexplained, wantsColour } from './logic';
import { offer } from './offer';
import { FLOAT_MS, amount, buyButton, introLine, keyed, replay, type Ctx, type Screen } from './parts';
import { nextView } from './road';
import { sky, type Stages } from './stage';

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

/** Three things and no more: the robot, one upgrade, Play. Everything else has its own page. */
export function createHome(ctx: Ctx, stages: Stages): Home {
  const { meta } = ctx;
  let intro: ReturnType<typeof unexplained> = null, wears = '', seen = '';

  // The robot stays on the page between draws, so it never stops breathing.
  const robot = keyed(button('pm-robot', () => { ctx.sound('tap'); ctx.go('paths'); }), 'robot'), floats = h('span', 'pm-floats');
  const door = h('div', 'pm-door'), hero = h('div', 'pm-hero', door, pic(WALL, 'pm-wall'), h('span', 'pm-lamp'), pic(PAD, 'pm-pad'), robot, floats);

  /** What the coins are best spent on now. When nothing can be paid, what the player is saving for. */
  function upgrade(): HTMLElement | null {
    if (mustChoose(meta)) return keyed(button('pw-plate pw-main pm-choose', () => { ctx.sound('tap'); ctx.choosePath(); }, h('strong', '', 'Choose a path')), 'offer');
    if (wantsColour(meta)) return keyed(button('pw-plate pw-main pm-choose', () => { ctx.sound('tap'); ctx.chooseColour(); }, h('strong', '', 'Choose your colour')), 'offer');
    const best = offer(ctx, 'offer'), next = nextView(meta), { cost } = meta.info.robot;
    const words = (title: string, text: string) => h('span', 'pm-offer-words', h('strong', '', title), h('span', '', text));
    const el = best ? buyButton(ctx, words(best.title, best.gain), `Buy ${best.title}, ${best.gain}`, best.cost, () => best.buy(), 'offer')
      : next && cost !== null ? buyButton(ctx, words(next.title, `${amount(cost - meta.save.coins)} more coins`), `Buy ${next.title}`, cost, () => buyNext(ctx), 'offer') : null;
    el?.classList.add('pm-offer');
    return el;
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
      const text = h('i', '', `+${amount(gain)} Power`);
      setTimeout(() => text.remove(), FLOAT_MS);
      floats.replaceChildren(text);
    },
    draw() {
      const { info } = meta, key = outfitKey(info.outfit), look = stageLook(stages.stage);
      if (key !== wears) { wears = key; robot.replaceChildren(living(info.outfit)); }
      if (look !== seen) { seen = look; door.replaceChildren(sky(look, 0.9)); }
      robot.setAttribute('aria-label', `${robotDef(info.robot.id).name}. See everything it can become`);
      return { body: [hero, introLine(intro), upgrade(), stages.line()], foot: playButtons() };
    },
  };
}
