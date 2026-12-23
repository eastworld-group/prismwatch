import type { Outfit, PathId, RoadStep } from '../../contracts';
import { pic } from '../game/dom';
import { skillIcon } from '../game/icons';
import { living, portrait } from './art';
import { SIDE_SLOT } from './gearIcons';
import { mustChoose, pathDef, robotDef, stepWeapon } from './logic';
import { calm, weaponPic, type Ctx } from './parts';
import type { Moment } from './moment';

/** Long enough to see the robot hop before the screen changes. */
const HOP_MS = 750;

function stepMoment({ meta }: Ctx, step: RoadStep, before: Outfit, then: () => void): Moment {
  const { outfit } = meta.info, robot = robotDef(outfit.robot), { path, skill } = robot;
  const base = { eyebrow: `${robot.name}, level ${step.level}`, title: step.title, text: step.text, button: 'Continue', then };
  const weapon = stepWeapon(path, step), up = skill?.upgrades.find((u) => u.level === step.level);
  if (weapon) return { ...base, size: 'thing', art: weaponPic(weapon) };
  if (step.kind === 'robot' && path) return { ...base, size: 'robot', eyebrow: 'A new robot', art: living({ ...outfit, robot: pathDef(path).robots[1] }) };
  if (step.kind === 'skill' && skill) return { ...base, size: 'thing', title: skill.name, text: `${skill.text}. Your robot's own skill, one big button in battle.`, art: pic(skillIcon(skill.id)) };
  if (step.kind === 'side') return { ...base, size: 'thing', art: pic(SIDE_SLOT) };
  return { ...base, size: 'robot', text: skill && up ? `${skill.name}: ${up.text}` : step.text, before: portrait(before.robot, before.level), art: living(outfit) };
}

/** Raises the robot in use, then shows whatever its road holds at that level. */
export function levelRobot(ctx: Ctx, ...bursts: string[]): void {
  const { meta } = ctx, before = meta.info.outfit;
  ctx.burst('level', ...bursts);
  if (!ctx.act({ kind: 'level-robot' }, 'level-up')) return;
  const { level, road } = meta.info.robot, steps = road.filter((s) => s.level === level && s.kind !== 'path');
  const next = () => { const s = steps.shift(); if (s) { ctx.sound('unlock'); ctx.moment(stepMoment(ctx, s, before, next)); } };
  const choice = mustChoose(meta) && before.robot === 'rusty';
  if (steps.length || choice) window.setTimeout(() => (choice ? ctx.choosePath() : next()), calm() ? 0 : HOP_MS);
}

/** The first path rebuilds Rusty before the player's eyes. Later ones bring a robot of their own. */
export function openPath(ctx: Ctx, path: PathId): void {
  const { meta } = ctx, from = meta.info.outfit, first = mustChoose(meta), def = pathDef(path), robot = robotDef(def.robots[0]);
  if (!ctx.act({ kind: 'open-path', path }, first ? 'evolve' : 'unlock')) return;
  ctx.go('home');
  ctx.moment({
    size: 'robot', eyebrow: `${def.name} robot`, title: robot.name, text: `${robot.personality}. ${def.road[0]!.text}.`, art: living(meta.info.outfit), button: first ? `Hello, ${robot.name}` : 'Continue',
    ...(first ? { evolves: living(from) } : {}),
  });
}
