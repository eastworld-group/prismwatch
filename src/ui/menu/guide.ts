import type { PathId, RobotId, WeaponId } from '../../contracts';
import { CARDS, CRATES, DRAFT, GEAR, PART_MAX, PARTS, PATH_AT, PATHS, PERK_TIERS, RUSTY_MAX, STAGES, TIER_NAMES, TRAITS, WEAPON_MAX, WEAPONS } from '../../data';
import { lookTier } from '../../art/registry';
import { button, h, pic } from '../game/dom';
import { ICONS, shapeSvg, skillIcon } from '../game/icons';
import { portrait } from './art';
import { gearIcon, PART_ICONS } from './gearIcons';
import { robotDef, ROBOT_GAIN, roadLevels, stageBoss, stageName, WAVES, weaponAt } from './logic';
import { group, keyed, weaponName, weaponPic, type Ctx, type Screen } from './parts';

export type Chapter = 'run' | 'robots' | 'parts' | 'weapons' | 'cards';
const CHAPTERS: readonly (readonly [Chapter, string])[] = [['run', 'A run'], ['robots', 'Robots'], ['parts', 'Parts'], ['weapons', 'Weapons'], ['cards', 'Cards']];

export interface Guide extends Screen { open(chapter: Chapter): void }

/** Every level at which a robot changes its looks. */
export function looks(robot: RobotId): number[] {
  const { path } = robotDef(robot), out: number[] = [], seen = new Set<number>();
  for (const { level } of roadLevels(path, 0)) { const tier = lookTier(robot, level); if (!seen.has(tier)) { seen.add(tier); out.push(level); } }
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
        fact(pic(ICONS.battle), `${WAVES} waves, then the boss`, 'Every run starts at wave 1 and takes a few minutes. The boss waits at the end.'),
        fact(pic(ICONS.reroll), 'Cards last for one run', 'You pick them as you fight. They are gone when the run ends, so every run plays differently.'),
        fact(pic(ICONS.goals), 'Winning a stage is your save point', 'It stays won, and the next stage is open for good.')),
      group('What you keep, win or lose',
        fact(pic(ICONS.coins), 'Coins and crates', 'A lost run pays too. The further you get, the more it pays.'),
        fact(pic(ICONS.robots), 'Every upgrade', 'Your robot, parts, weapons and gear never go back.')),
      group(`The road ahead: ${won} of ${STAGES.length} stages won`, h('ol', 'pm-journey', ...stages.map((s) => h('li', s.won ? 'done' : s.open ? 'next' : 'later',
        h('span', 'pm-road-node', s.won ? pic(ICONS.check) : String(s.id)), h('span', 'pm-journey-words', h('strong', '', stageName(s.id)), h('span', 'pm-dim', `Boss: ${stageBoss(s.id)}`)))))),
      h('p', 'pm-dim', 'After the last stage come Endless, with no final wave, and Ascension, ten harder versions of the whole campaign.'),
    ];
  }

  function line(robot: RobotId, level: number, owned: boolean): HTMLElement {
    const def = robotDef(robot), { path } = def, all = looks(robot), now = owned ? all.filter((l) => l <= level).at(-1) : undefined, end = all.at(-1)!;
    const box = h('section', 'pm-line', h('h3', '', def.name, h('span', 'pm-dim', def.personality)),
      h('div', 'pm-line-looks', ...all.map((l) => {
        const has = owned && l <= level;
        return h('div', `pm-line-look ${has ? 'has' : ''} ${l === now ? 'now' : ''}`, portrait(robot, l), h('span', '', l === now ? 'You are here' : l === end ? `Final, level ${l}` : `Level ${l}`));
      })),
      path === null ? null : h('p', '', def.passive.text));
    if (def.skill) box.append(h('p', 'pm-line-skill', pic(skillIcon(def.skill.id)), h('span', '', h('strong', '', def.skill.name), ` ${def.skill.text}. At level ${def.skill.upgrades.at(-1)!.level}: ${def.skill.upgrades.at(-1)!.text.toLowerCase()}`)));
    return box;
  }

  function robots(): HTMLElement[] {
    const { save, info } = meta, owned = (id: RobotId) => info.robots.find((r) => r.id === id)!.owned, level = (path: PathId | null) => (path ? save.paths[path] ?? 0 : save.rusty);
    return [
      h('p', 'pm-lead', `You start with a pile of scrap. At level ${RUSTY_MAX} it takes one of three paths, and each path has its own robots. ${ROBOT_GAIN} every level.`),
      line('rusty', save.rusty, true),
      ...PATHS.map((p) => {
        const el = group(`${p.name} path`, h('p', 'pm-dim', p.text), ...p.robots.map((r) => line(r, level(p.id), owned(r))));
        el.dataset['colour'] = p.colour;
        return el;
      }),
      h('p', 'pm-dim', 'You can open every path in the end, and swap robots whenever you like.'),
    ];
  }

  function parts(): HTMLElement[] {
    const { info } = meta;
    return [
      h('p', 'pm-lead', `Six parts, ${PART_MAX} levels each. Each part also wears one piece of gear from crates.`),
      h('div', 'pm-ends', ...PARTS.map((p) => h('div', 'pm-end', pic(PART_ICONS[p.slot]), h('span', 'pm-end-words', h('strong', '', p.name), h('span', 'pm-dim', p.text)), h('span', 'pm-end-now', info.parts[p.slot].now), h('span', 'pm-end-top', h('em', '', `Level ${PART_MAX}`), h('strong', '', info.parts[p.slot].top))))),
      group('Gear', h('p', 'pm-dim', `Three pieces alike merge into one of the next tier. Gear changes how a run plays from ${TIER_NAMES[PERK_TIERS[0] - 1]} on. The best odds are in the ${CRATES.prime.name.toLowerCase()}.`),
        ...PARTS.map((p) => families(p.slot))),
    ];
  }

  function weapons(): HTMLElement[] {
    const { save } = meta;
    return [
      h('p', 'pm-lead', `Each weapon goes to level ${WEAPON_MAX}, and lets you choose a trait at levels ${TRAITS['seeker-missiles'].map((t) => t.level).join(', ')}.`),
      ...[...PATHS.flatMap((p) => p.weapons.map((id, i) => [id, `${p.name} path, level ${PATH_AT.weapons[i]}`] as const))].map(([id, where]) => {
        const at = save.weapons[id]?.level ?? null;
        return h('section', 'pm-arm', h('div', 'pm-arm-head', weaponPic(id), h('div', '', weaponName(id), h('span', 'pm-dim', WEAPONS.find((w) => w.id === id)!.job), h('span', 'pm-arm-end', `${at === null ? where : `Yours is level ${at}: ${weaponAt(at)}`}. Level ${WEAPON_MAX}: ${weaponAt(WEAPON_MAX)}`))), traitList(id));
      }),
    ];
  }

  function cards(): HTMLElement[] {
    const fusions = CARDS.filter((c) => c.effect.kind === 'fusion');
    return [
      h('p', 'pm-lead', 'Kills fill the energy bar. When it is full, you pick one of three cards for this run.'),
      group('What to look for',
        fact(pic(ICONS.weapons), 'The same weapon again', 'Each copy raises its rank. A weapon page shows what every rank adds.'),
        fact(pic(ICONS.battle), 'One colour', 'Many cards strengthen all green, red or blue weapons at once.'),
        fact(pic(ICONS.lock), 'Rarer cards', 'Later waves offer better ones, and elites drop cores for even better ones.')),
      group(`Fusions: two colours, both at rank ${DRAFT.pairRank}`, ...fusions.map((c) => fact(h('span', 'pm-mix', ...(c.needs?.colours ?? []).map((x) => pic(shapeSvg(x)))), c.name, c.text))),
      h('p', 'pm-dim', 'A fusion is always offered as soon as you have earned it.'),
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
      return { body: [tabs, ...{ run, robots, parts, weapons, cards }[chapter]()] };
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

