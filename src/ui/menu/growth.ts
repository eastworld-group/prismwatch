import type { Outfit, PartSlot, PathId, RoadStep } from '../../contracts';
import { PATH_AT } from '../../data';
import { pic } from '../game/dom';
import { effectIcon } from '../game/icons';
import { living, portrait } from './art';
import { PART_ICONS } from './gearIcons';
import { branchOf, mustChoose, partDef, pathDef, robotDef } from './logic';
import { calm, type Ctx } from './parts';
import type { Moment } from './moment';
import { stepView } from './road';

/** Long enough to see the robot hop before the screen changes. */
const HOP_MS = 750;
export const LETTERS = ['A', 'B'] as const;

export function buyPart(ctx: Ctx, slot: PartSlot): void {
  const def = partDef(slot), level = ctx.meta.info.parts[slot].level + 1;
  const ability = def.marks.find(m => m.level === level);
  if (!ctx.act({ kind: 'level-part', slot }, ability ? 'level-up' : 'buy') || !ability) return;
  ctx.moment({ size: 'thing', eyebrow: `New ability · Level ${level}`, title: def.name, text: ability.text, art: pic(PART_ICONS[slot]), button: 'Continue' });
}

/** Two ways to go. Nothing is lost by either, since a fork can be switched for free. */
function forkMoment(ctx: Ctx, path: PathId, index: 0 | 1 | 2, then: () => void): Moment {
  const { meta } = ctx, fork = pathDef(path).forks[index], { level } = meta.info.robot;
  return {
    size: 'thing', eyebrow: `${robotDef(meta.info.robot.id).name} can change`, title: fork.title, text: 'You can switch later for free.', art: living(meta.info.outfit), button: '', then,
    choices: fork.options.map((o, i) => ({
      letter: LETTERS[i]!, name: o.name, text: o.text, art: index === 0 ? portrait(pathDef(path).robots[i as 0 | 1], level) : pic(effectIcon(o.effect)),
      pick: () => switchFork(ctx, path, index, i as 0 | 1),
    })),
  };
}

/** Changes a fork. Becoming the other robot is worth the whole screen. */
export function switchFork(ctx: Ctx, path: PathId, index: 0 | 1 | 2, option: 0 | 1): void {
  const { meta } = ctx, from = meta.info.outfit;
  if (branchOf(meta.save, path) === option && index === 0) return;
  if (!ctx.act({ kind: 'fork', path, index, option }, index === 0 ? 'evolve' : 'level-up') || meta.save.path !== path) return;
  if (index) {
    const fork = pathDef(path).forks[index], { name, text } = fork.options[option];
    return ctx.moment({ size: 'robot', eyebrow: fork.title, title: name, text: `${text}.`, art: living(meta.info.outfit), button: 'Continue' });
  }
  const { outfit } = meta.info, robot = robotDef(outfit.robot);
  ctx.moment({ size: 'robot', eyebrow: `${pathDef(path).name} path`, title: robot.name, text: `${robot.personality}. ${robot.passive.text}.`, art: living(outfit), evolves: living(from), button: `Hello, ${robot.name}` });
}

function stepMoment(ctx: Ctx, step: RoadStep, before: Outfit, then: () => void): Moment {
  const { meta } = ctx, { outfit } = meta.info, robot = robotDef(outfit.robot), { path } = meta.save, fork = PATH_AT.forks.findIndex((l) => l === step.level);
  if (path && step.kind === 'fork' && fork >= 0) return forkMoment(ctx, path, fork as 0 | 1 | 2, then);
  const view = stepView(path, step, path ? branchOf(meta.save, path) : 0), final = path !== null && step.level === PATH_AT.final;
  // What is bought is seen, so a new weapon shows on the robot that carries it.
  if (step.kind === 'weapon') return { size: 'robot', eyebrow: `New for ${robot.name}`, title: view.title, text: `${view.text}.`, art: living(outfit), button: 'Continue', then };
  if (step.kind !== 'look') return { size: 'thing', eyebrow: `New for ${robot.name}`, title: view.title, text: view.text, art: view.art(), button: 'Continue', then };
  return {
    size: 'robot', eyebrow: final ? 'The final machine' : robot.name, title: final ? `${robot.name}, complete` : view.title, text: view.text, button: 'Continue', then, art: living(outfit),
    ...(final ? { evolves: living(before) } : { before: portrait(before.robot, before.level) }),
  };
}

let showing = false;
/** Buys the next thing on the road, then shows it. The next purchase waits until this one has been shown. */
export function buyNext(ctx: Ctx, ...bursts: string[]): void {
  if (showing) return;
  const { meta } = ctx, before = meta.info.outfit;
  ctx.burst('level', ...bursts);
  if (!ctx.act({ kind: 'level-robot' }, 'level-up')) return;
  // More power is felt, not announced.
  const { level, road } = meta.info.robot, steps = road.filter((s) => s.level === level && (s.kind !== 'power' || level > PATH_AT.evolve));
  const next = () => { const s = steps.shift(); if (s) { ctx.sound('unlock'); ctx.moment(stepMoment(ctx, s, before, next)); } };
  const choice = mustChoose(meta) && before.robot === 'rusty';
  if (!steps.length && !choice) return;
  showing = true;
  window.setTimeout(() => { showing = false; if (choice) ctx.choosePath(); else next(); }, calm() ? 0 : HOP_MS);
}

/** The first path rebuilds Rusty before the player's eyes. Later ones are ways of being, side by side. */
export function openPath(ctx: Ctx, path: PathId): void {
  const { meta } = ctx, from = meta.info.outfit, def = pathDef(path), robot = robotDef(def.robots[0]);
  if (!ctx.act({ kind: 'open-path', path }, 'evolve')) return;
  ctx.go('home');
  ctx.moment({ size: 'robot', eyebrow: `${def.name} path`, title: robot.name, text: `${robot.personality}. ${def.road[1]!.text}.`, art: living(meta.info.outfit), evolves: living(from), button: `Hello, ${robot.name}` });
}
