import type { RobotId, WeaponId } from '../../contracts';
import { CARDS, CHAPTERS as JOURNEY, CRATES, FAMILIES, GEAR, PART_MAX, PARTS, PATH_AT, PATHS, PERK_TIERS, RUSTY_MAX, STAGES, STRETCHES, TIER_NAMES, TRAITS, TUNING, TURRET_MAX, WEAPON_MAX, WEAPONS } from '../../data';
import { lookTier } from '../../art/registry';
import { button, h, pic } from '../game/dom';
import { ICONS, shapeSvg, skillIcon } from '../game/icons';
import { familySign } from '../game/pictures';
import { portrait } from './art';
import { gearIcon, PART_ICONS } from './gearIcons';
import { chapterOf, frontier, mark, pathDef, robotDef, roadLevels, stageBoss, stageName, turretDef, WAVES, weaponAt } from './logic';
import { group, keyed, weaponName, weaponPic, type Ctx, type Screen } from './parts';
import { turretPic } from './wall';

export type Chapter = 'run' | 'robots' | 'parts' | 'weapons' | 'guns' | 'cards';
const CHAPTERS: readonly (readonly [Chapter, string])[] = [['run', 'A run'], ['robots', 'Robots'], ['parts', 'Parts'], ['weapons', 'Weapons'], ['guns', 'Wall'], ['cards', 'Cards']];

export interface Guide extends Screen { open(chapter: Chapter): void }

/** Every purchase that changes how a robot looks. */
export function looks(robot: RobotId): number[] {
  const { path } = robotDef(robot), out: number[] = [], seen = new Set<number>(), second = path !== null && pathDef(path).robots[1] === robot;
  for (const { level } of roadLevels(path, 0)) { const tier = lookTier(robot, level); if (level < (second ? PATH_AT.forks[0] : 0) || seen.has(tier)) continue; seen.add(tier); out.push(level); }
  return out;
}

/** What everything becomes in the end. Nothing here is a secret, and nothing can be bought here. */
export function createGuide(ctx: Ctx): Guide {
  const { meta } = ctx;
  let chapter: Chapter = 'run';

  const fact = (art: HTMLElement, title: string, text: string) => h('div', 'pm-fact', art, h('div', '', h('strong', '', title), h('span', '', text)));

  function run(): HTMLElement[] {
    const { stages } = meta.info, won = stages.filter((s) => s.won).length;
    return [
      group('How a run works',
        fact(pic(ICONS.battle), `Boss on wave ${WAVES}`, 'Every run starts at wave 1 and takes a few minutes. The boss waits at the end. You can leave in the middle and go on later.'),
        fact(pic(ICONS.robots), 'The robot fights by itself', 'It aims, fires and uses its skill. You decide what it becomes.'),
        fact(pic(ICONS.reroll), 'Cards last for one run', 'Each wave ends with one stop. Choose a card, meet a visitor or pick a road.'),
        fact(pic(ICONS.crossroads), 'Pick a road', `After waves ${STRETCHES.map((s) => s.from - 1).join(', ')}, take the calm road or face a harder fight for a bigger prize.`)),
      group('Families: three of one colour',
        h('p', 'pm-dim', 'Nearly every card has a colour. The third card unlocks its power, the sixth makes it huge.'),
        ...FAMILIES.map((f) => { const row = fact(pic(familySign(f.id)), f.steps[0].name, f.steps[0].text); row.dataset['family'] = f.id; row.classList.add('pw-fam'); return row; })),
      group('Stages',
        fact(pic(ICONS.goals), 'Winning a stage is your save point', 'The next stage stays open. Replay a stage to earn missing stars. Collect all three for a Prime crate.')),
      group('What you keep, win or lose',
        fact(pic(ICONS.coins), 'Coins and crates', 'A lost run pays too. The further you get, the more it pays.'),
        fact(pic(ICONS.robots), 'Every upgrade', 'Your robot, parts, weapons and gear never go back.')),
      group('Chapters',
        ...JOURNEY.map((c, i) => fact(pic(stages.find((s) => s.id === c.last)!.won ? ICONS.check : ICONS.right), `${i + 1}. ${c.name}`, `${c.text}. Stages ${c.first} to ${c.last}.`)),
        fact(pic(ICONS.goals), 'Trophies', 'The boss of every stage leaves one. It makes your robot stronger for good.')),
      group(`The road ahead: ${won} of ${STAGES.length} stages won`, h('ol', 'pm-journey', ...stages.filter((s) => chapterOf(s.id) === chapterOf(frontier(meta))).map((s) => h('li', s.won ? 'done' : s.open ? 'next' : 'later',
        h('span', 'pm-road-node', s.won ? pic(ICONS.check) : String(s.id)), h('span', 'pm-journey-words', h('strong', '', stageName(s.id)), h('span', 'pm-dim', `Boss: ${stageBoss(s.id)}`)))))),
      h('p', 'pm-dim', 'Endless has no final wave and opens early. After the last stage comes Ascension: ten harder versions of the whole campaign.'),
    ];
  }

  function line(robot: RobotId): HTMLElement {
    const { save, info } = meta, def = robotDef(robot), { path } = def, all = looks(robot), level = path ? save.paths[path] ?? 0 : save.rusty, on = info.robot.id === robot;
    const now = on ? all.filter((l) => l <= level).at(-1) : undefined, end = all.at(-1)!;
    const box = h('section', 'pm-line', h('h3', '', def.name, h('span', 'pm-dim', def.personality)),
      h('div', 'pm-line-looks', ...all.map((l) => h('div', `pm-line-look ${on && l <= level ? 'has' : ''} ${l === now ? 'now' : ''}`, portrait(robot, l), h('span', '', l === now ? 'You are here' : path && l === end ? 'Final machine' : '')))),
      path === null ? null : h('p', '', `${def.passive.text}.`));
    if (def.skill) box.append(h('p', 'pm-line-skill', pic(skillIcon(def.skill.id)), h('span', '', h('strong', '', def.skill.name), ` ${def.skill.text}. In the end: ${def.skill.upgrades.at(-1)!.text.toLowerCase()}`)));
    return box;
  }

  function robots(): HTMLElement[] {
    return [
      h('p', 'pm-lead', `Everybody starts with the same pile of scrap. Coins buy every step: first ${RUSTY_MAX - 1} repairs, then one of three paths, and halfway down a path one of two robots.`),
      line('rusty'),
      ...PATHS.map((p) => {
        const el = group(`${p.name} path`, h('p', 'pm-dim', p.text), ...p.robots.map(line));
        el.dataset['colour'] = p.colour;
        return el;
      }),
      h('p', 'pm-dim', 'You can own every path in the end, and switch whenever you like.'),
    ];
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

  function parts(): HTMLElement[] {
    const { info } = meta;
    return [
      h('p', 'pm-lead', `Each part gains an ability at levels ${PARTS[0]!.marks.map(m => m.level).join(', ')}. Each wears one piece of gear from crates.`),
      h('div', 'pm-ends', ...PARTS.map((p) => h('div', 'pm-end', pic(PART_ICONS[p.slot]), h('span', 'pm-end-words', h('strong', '', p.name), h('span', 'pm-dim', p.text)), h('span', 'pm-end-now', info.parts[p.slot].now), h('span', 'pm-end-top', h('em', '', `Lv ${PART_MAX}`), h('strong', '', info.parts[p.slot].top))))),
      group('Gear', h('p', 'pm-dim', `Three pieces alike merge into one of the next tier. Gear changes how a run plays from ${TIER_NAMES[PERK_TIERS[0] - 1]} on. The best odds are in the ${CRATES.prime.name.toLowerCase()}.`),
        ...PARTS.map((p) => families(p.slot))),
    ];
  }

  function weapons(): HTMLElement[] {
    const { save } = meta;
    return [
      h('p', 'pm-lead', `Each weapon goes to ${mark(WEAPON_MAX)}, and lets you choose a trait at ${TRAITS['seeker-missiles'].map((t) => mark(t.level)).join(', ')}.`),
      ...[...new Set(PATHS.flatMap((p) => p.weapons.flat()))].map((id) => {
        const where = `On the ${PATHS.filter((p) => p.weapons.flat().includes(id)).map((p) => p.name.toLowerCase()).join(' and ')} path`;
        const at = save.weapons[id]?.level ?? null;
        return h('section', 'pm-arm', h('div', 'pm-arm-head', weaponPic(id), h('div', '', weaponName(id), h('span', 'pm-dim', WEAPONS.find((w) => w.id === id)!.job), h('span', 'pm-arm-end', `${at === null ? where : `Yours is ${mark(at)}: ${weaponAt(at)}`}. ${mark(WEAPON_MAX)}: ${weaponAt(WEAPON_MAX)}`))), traitList(id));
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
      return { body: [tabs, ...{ run, robots, parts, weapons, guns, cards }[chapter]()] };
    },
  };
}

/** What can be found for one part, and what it does at its best. */
export function families(slot: (typeof PARTS)[number]['slot']): HTMLElement {
  const part = PARTS.find((p) => p.slot === slot)!, [rare, best] = PERK_TIERS;
  const ladder = h('ul', 'pm-ladder', ...part.tierText.map((text, i) => { const el = h('li', '', h('strong', '', TIER_NAMES[i]!), h('span', '', text)); el.dataset['tier'] = String(i + 1); return el; }));
  const perk = (tier: number, text: string) => { const el = h('p', '', h('strong', 'pm-tier-name', TIER_NAMES[tier - 1]!), ` ${text}`); el.dataset['tier'] = String(tier); return el; };
  return h('details', 'pm-families', h('summary', '', pic(PART_ICONS[slot]), h('strong', '', `${part.name} gear`), h('span', 'pm-dim', part.tierText.at(-1)!)), ladder,
    ...GEAR.filter((g) => g.slot === slot).map((g) => h('div', 'pm-family', pic(gearIcon(g.id)), h('div', '', h('strong', '', g.name), perk(rare, g.perks[0].text), perk(best, g.perks[1].text)))));
}

function traitList(id: WeaponId): HTMLElement {
  return h('details', 'pm-families', h('summary', '', h('strong', '', 'Traits to choose from')), ...TRAITS[id].map((t) => h('div', 'pm-family plain', h('span', 'pm-road-node', String(t.level)), h('div', '', ...t.options.map((o) => h('p', '', h('strong', '', o.name), ` ${o.text}`))))));
}
