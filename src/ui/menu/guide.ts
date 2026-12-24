import { CARDS, CHAPTERS as JOURNEY, FAMILIES, HERO, MERGE, PLANS_FROM, PLAN_FAMILY, SCAR, STAGES, STRETCHES, TUNING, TURRET_MAX, itemKey } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS, shapeSvg } from '../game/icons';
import { familySign } from '../game/pictures';
import { formPortrait, helper, itemArt, portrait } from './art';
import { MERGE as MERGE_ICON, COIN } from './icons';
import { FINALS } from './road';
import { tierName } from './inventory';
import { chapterOf, frontier, mark, stageBoss, stageName, turretDef, WAVES } from './logic';
import { group, keyed, type Ctx, type Screen } from './parts';
import { turretPic } from './wall';

export type Chapter = 'run' | 'items' | 'guns' | 'cards';
const CHAPTERS: readonly (readonly [Chapter, string])[] = [['items', 'Items'], ['run', 'A run'], ['guns', 'Wall'], ['cards', 'Cards']];

export interface Guide extends Screen { open(chapter: Chapter): void }

export function createGuide(ctx: Ctx): Guide {
  const { meta } = ctx;
  let chapter: Chapter = 'items';

  const fact = (art: HTMLElement, title: string, text: string) => h('div', 'pm-fact', art, h('div', '', h('strong', '', title), h('span', '', text)));

  function run(): HTMLElement[] {
    const { stages } = meta.info, won = stages.filter((s) => s.won).length;
    return [
      group('How a run works',
        fact(pic(ICONS.battle), `Boss on wave ${WAVES}`, 'Every run starts at wave 1 and takes a few minutes. The boss waits at the end. You can leave in the middle and go on later.'),
        fact(pic(ICONS.robots), 'Rusty fights by himself', 'He aims, fires and uses his skill. You decide what he becomes.'),
        fact(pic(ICONS.reroll), 'One stop after every wave', 'A card, a guest or a road. Cards last for one run.'),
        fact(pic(ICONS.mechanic), 'Guests change every run', 'The bar at the top shows who comes and when.'),
        fact(pic(ICONS.planner), 'Pick a plan', `After ${PLANS_FROM} runs and a path choice, pick a plan after wave 1. Choose a family to see more of its cards and gain +${Math.round(100 * PLAN_FAMILY.damage)}% damage per card. Or take a trade for the whole run.`),
        fact(pic(ICONS.boss), 'The boss remembers', `Until you win a stage, ${Math.round(SCAR.keeps * 100)}% of the damage you deal to its boss stays broken. The stripes show what’s gone, up to ${Math.round(SCAR.most * 100)}% of full health. The mark shows your previous best.`),
        fact(pic(ICONS.crossroads), 'Pick a road', `After waves ${STRETCHES.map((s) => s.from - 1).join(', ')}, take the calm road or face a harder fight for a bigger prize.`)),
      group('Families: three of one colour',
        h('p', 'pm-dim', 'Nearly every card has a colour. The third card unlocks its power, the sixth makes it huge.'),
        ...FAMILIES.map((f) => { const row = fact(pic(familySign(f.id)), f.steps[0].name, f.steps[0].text); row.dataset['family'] = f.id; row.classList.add('pw-fam'); return row; })),
      group('Stages',
        fact(pic(ICONS.goals), 'Winning a stage is your save point', 'The next stage stays open. Replay a stage to earn missing stars. Collect all three for a Prime chest.')),
      group('What you keep, win or lose',
        fact(pic(ICONS.coins), 'Coins and chests', 'A lost run pays too. The further you get, the more it pays.'),
        fact(pic(ICONS.robots), 'Every upgrade', 'Rusty keeps his items and levels.')),
      group('Chapters',
        ...JOURNEY.map((c, i) => fact(pic(stages.find((s) => s.id === c.last)!.won ? ICONS.check : ICONS.right), `${i + 1}. ${c.name}`, `${c.text}. Stages ${c.first} to ${c.last}.`)),
        fact(pic(ICONS.goals), 'Trophies', 'The boss of every stage leaves one. It makes Rusty stronger for good.')),
      group(`The road ahead: ${won} of ${STAGES.length} stages won`, h('ol', 'pm-journey', ...stages.filter((s) => chapterOf(s.id) === chapterOf(frontier(meta))).map((s) => h('li', s.won ? 'done' : s.open ? 'next' : 'later',
        h('span', 'pm-road-node', s.won ? pic(ICONS.check) : String(s.id)), h('span', 'pm-journey-words', h('strong', '', stageName(s.id)), h('span', 'pm-dim', `Boss: ${stageBoss(s.id)}`)))))),
      h('p', 'pm-dim', 'Endless has no final wave and opens early. After the last stage comes Ascension: ten harder versions of the whole campaign.'),
    ];
  }

  function items(): HTMLElement[] {
    return [group('Rusty’s road',
      fact(formPortrait(meta.info.outfit, false), 'Path', 'After two runs, pick a path and get its first weapon.'),
      fact(itemArt(meta.save.worn.gun ?? itemKey('rook', 'gun', 1), meta.save.build), 'Weapons', 'Bosses hold twelve weapons. Beat them to get theirs. Swap for free, the tier stays.'),
      fact(portrait('rook', 1), 'Suit', 'Your weapon sets your path, suit and backpack. At C, choose a suit and its weapon.'),
      fact(pic(ICONS.weapons), 'Side path', 'At B, add a weapon from another path. Change it for coins.'),
      fact(pic(ICONS.crossroads), 'Final build', 'At S, pick a weapon. Your final build follows it.'),
      fact(pic(ICONS.ascension), `${FINALS} final forms`, 'Your weapon and side path decide your final form.')),
    group('Items',
      fact(pic(ICONS.ascension), 'Evolution', 'Get all six items to the next tier. Rusty evolves.'),
      fact(itemArt(itemKey('rook', 'pack', 2)), 'Wear', 'Tap a bag item to wear it. Weapon parts raise the tier for all weapons.'),
      fact(itemArt(itemKey('rook', 'armour', 3)), 'Gear', 'Armour, core, helmet and glove have sets. Match 2 or 4 for a bonus.'),
      fact(pic(COIN), 'Levels', 'Coins raise a place. Its level stays when you swap items.')),
    group('Merging',
      fact(pic(MERGE_ICON), 'Merge', `${MERGE} for the same place and tier make one tier higher. Choose the gear set in Crew.`)),
    group('Helper',
      fact(helper('hive', 1), 'Small robot', `It flies beside Rusty and fires its own weapon. Collect another set’s four pieces of gear, plus any weapon and backpack. All six need ${tierName(HERO.tiers[0])} or better. You keep them.`))];
  }

  function guns(): HTMLElement[] {
    const { info } = meta;
    return [
      h('p', 'pm-lead', `Guns for the city wall. They fire on their own. There is room for ${info.pads.length}, and stages open the places.`),
      ...info.turrets.map((t) => {
        const def = turretDef(t.id);
        return h('section', 'pm-arm', h('div', 'pm-arm-head', turretPic(t.id, TURRET_MAX), h('div', '', h('strong', 'pm-name', def.name), h('span', 'pm-dim', def.text), h('span', 'pm-arm-end', `${t.level ? `Yours is ${mark(t.level)}: ${t.now}. ` : ''}${mark(TURRET_MAX)}: ${t.top} strength`))),
          h('ol', 'pm-turret-steps', ...def.steps.map((s) => h('li', (t.level ?? 0) >= s.level ? 'done' : '', h('strong', '', mark(s.level)), h('span', '', s.text)))));
      }),
    ];
  }

  function cards(): HTMLElement[] {
    const fusions = CARDS.filter((c) => c.effect.kind === 'fusion');
    return [
      h('p', 'pm-lead', `Pick one card at a time. Kills fill the energy bar so that card can count up to ×${TUNING.cardsPerPick}.`),
      group('Make a plan',
        fact(pic(ICONS.goals), 'Follow a colour', 'Three cards of one colour unlock a power. Six make it huge. The dots show how far you are.'),
        fact(pic(ICONS.energy), 'Extra copies', 'At the limit, extra copies give damage and still count for the family. Skipping multiplies repairs too.'),
        fact(pic(ICONS.right), 'Read the big word', 'It says what the card does. The line below says how, and a green number is what your weapon gets.')),
      group('What to look for',
        fact(pic(ICONS.weapons), 'The same weapon again', 'Each copy raises its rank, and counts for its colour too.'),
        fact(pic(ICONS.lock), 'Rarer cards', 'Later waves offer better ones, and elites drop cores for even better ones.')),
      group(`Fusions: two colours, both at rank ${TUNING.fusion.rank}`, ...fusions.map((c) => fact(h('span', 'pm-mix', ...(c.needs?.colours ?? []).map((x) => pic(shapeSvg(x)))), c.name, c.text))),
      h('p', 'pm-dim', 'Raise a weapon of each colour to unlock its fusion card.'),
    ];
  }

  return {
    title: 'Guide',
    open(next) { chapter = next; },
    draw() {
      const tabs = h('div', 'pm-switch pm-chapters', ...CHAPTERS.map(([id, name]) => {
        const el = keyed(button(`pm-mode ${id === chapter ? 'on' : ''}`, () => { chapter = id; ctx.sound('tap'); ctx.toTop(); ctx.refresh(); }, name), `chapter-${id}`);
        el.setAttribute('aria-pressed', String(id === chapter));
        return el;
      }));
      return { body: [tabs, ...{ run, items, guns, cards }[chapter]()] };
    },
  };
}
