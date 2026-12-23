import { type Ask, type Form, type ForkInfo, type GunId, type GunInfo, type RoadInfo, type Save, type SetId, type WayId } from '../contracts';
import { changeCost, FORMS, GUN_STAGES, gunId, gunParts, SET_DEFS, WAY_DEFS } from '../data';

const wayDef = (id: WayId | null) => WAY_DEFS.find(d => d.id === id) ?? WAY_DEFS[0]!;
const setDef = (id: SetId) => SET_DEFS.find(d => d.id === id)!;

/** The robot that Rusty is. The first one stands for the path until the player chooses. */
export const ownSet = (s: Save): SetId | null => s.way && wayDef(s.way).sets[s.robot ?? 0];
export const sibling = (s: Save): SetId => wayDef(s.way).sets[s.robot === 1 ? 0 : 1];
/** The two paths beside his own, in the order of WAYS. */
export const others = (way: WayId | null) => WAY_DEFS.filter(d => d !== wayDef(way));
export const sideWay = (s: Save) => s.way && s.side !== null ? others(s.way)[s.side]! : null;
export const buildDef = (s: Save) => { const own = ownSet(s); return own && s.build !== null ? setDef(own).builds[s.build] : null; };

/** The weapon in his hands, or null before the first real one. */
export function heldGun(s: Save): GunId | null {
  const own = ownSet(s);
  return own && gunId(own, s.build ?? 0);
}
/** The path, suit and type that a weapon brings. */
export function holding(gun: GunId) {
  const [set, build] = gunParts(gun), def = WAY_DEFS.find(d => d.sets.includes(set))!;
  return { way: def.id, robot: def.sets.indexOf(set) as 0 | 1, build };
}
/** The weapon he gets for an answer on the road, or null when the question is not about one. Another suit hands him one that he does not have yet. */
export function forkGun(s: Save, ask: Ask, to: 0 | 1): GunId | null {
  const own = ownSet(s);
  if (!own || ask === 'side') return null;
  if (ask === 'build') return gunId(own, to);
  const set = wayDef(s.way).sets[to];
  if (set === own) return heldGun(s);
  return ([0, 1] as const).map(build => gunId(set, build)).find(gun => !s.guns.includes(gun)) ?? gunId(set, 0);
}

/** The whole rack: by path, then by suit. */
export const RACK: readonly GunId[] = WAY_DEFS.flatMap(d => d.sets.flatMap(set => [gunId(set, 0), gunId(set, 1)]));
const stageOf = (gun: GunId) => Number(Object.entries(GUN_STAGES).find(([, id]) => id === gun)![0]);
/** What the boss of a stage still holds. */
export const bossGun = (s: Save, stage: number): GunId | null => {
  const gun = GUN_STAGES[stage];
  return gun && !s.stagesWon.includes(stage) && !s.guns.includes(gun) ? gun : null;
};
export function gunInfo(s: Save): GunInfo[] {
  const held = heldGun(s);
  return RACK.map(gun => {
    const [set, build] = gunParts(gun), { gun: name, name: type, text } = setDef(set).builds[build];
    return { gun, way: holding(gun).way, name, type, text, found: s.guns.includes(gun), held: !!s.worn.gun && gun === held, stage: stageOf(gun) };
  });
}

/** What Rusty is called, also ahead of time for a later form. */
export function named(s: Save, form = s.form): string {
  const own = ownSet(s), rank = FORMS[form - 1]!.name.split(' ')[0]!, build = buildDef(s), side = sideWay(s);
  if (!own) return FORMS[form - 1]!.name;
  if (form < 2) return `${build?.name ?? wayDef(s.way).name} Rusty`;
  if (build && form > 4) return `${form > 5 ? `${rank} ` : ''}${build.finals[s.side ?? 0]}`;
  const robot = setDef(own).name;
  return side ? `${form > 3 ? `${rank} ` : ''}${side.name} ${robot}` : `Little ${robot}`;
}

export function roadInfo(s: Save): RoadInfo {
  const way = wayDef(s.way), own = ownSet(s) ?? way.sets[0];
  const formOf = (ask: ForkInfo['ask']) => (FORMS.findIndex(f => f.asks === ask) + 1) as Form;
  return {
    way: s.way, set: ownSet(s), name: named(s), price: changeCost(s.form),
    forks: [
      { ask: 'robot', form: formOf('robot'), taken: s.robot, options: way.sets.map(set => ({ name: setDef(set).name, text: setDef(set).text, set })) },
      { ask: 'side', form: formOf('side'), taken: s.side, options: others(way.id).map(d => ({ name: d.name, text: d.side.text, set: d.sets[0] })) },
      { ask: 'build', form: formOf('build'), taken: s.build, options: setDef(own).builds.map(({ name, text }) => ({ name, text, set: own })) },
    ],
  };
}
