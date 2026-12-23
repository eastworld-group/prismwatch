import { type Form, type ForkInfo, type RoadInfo, type Save, type SetId, type WayId } from '../contracts';
import { changeCost, FORMS, SET_DEFS, WAY_DEFS } from '../data';

const wayDef = (id: WayId | null) => WAY_DEFS.find(d => d.id === id) ?? WAY_DEFS[0]!;
const setDef = (id: SetId) => SET_DEFS.find(d => d.id === id)!;

/** The robot that Rusty is. The first one stands for the path until the player chooses. */
export const ownSet = (s: Save): SetId | null => s.way && wayDef(s.way).sets[s.robot ?? 0];
export const sibling = (s: Save): SetId => wayDef(s.way).sets[s.robot === 1 ? 0 : 1];
/** The two paths beside his own, in the order of WAYS. */
export const others = (way: WayId | null) => WAY_DEFS.filter(d => d !== wayDef(way));
export const sideWay = (s: Save) => s.way && s.side !== null ? others(s.way)[s.side]! : null;
export const buildDef = (s: Save) => { const own = ownSet(s); return own && s.build !== null ? setDef(own).builds[s.build] : null; };

/** What Rusty is called, also ahead of time for a later form. */
export function named(s: Save, form = s.form): string {
  const own = ownSet(s), rank = FORMS[form - 1]!.name.split(' ')[0]!, build = buildDef(s), side = sideWay(s);
  if (!own) return FORMS[form - 1]!.name;
  if (form < 2) return `${wayDef(s.way).name} Rusty`;
  if (build) return `${form > 5 ? `${rank} ` : ''}${build.finals[s.side ?? 0]}`;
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
