import { SLOTS, WAYS, type Ask, type Form, type GunId, type RoadInfo, type Save } from '../../contracts';
import { FORMS, gunId, gunParts, itemKey, SET_DEFS, WAY_DEFS } from '../../data';
import { outfit } from '../../meta/config';
import { forkGun, holding, named, ownSet } from '../../meta/road';
import { pieces, shaped } from '../../meta/items';

export const TITLES = { way: 'Path', robot: 'Suit', side: 'Side path', build: 'Final build' };
export const FINALS = SET_DEFS.reduce((count, set) => count + set.builds.reduce((n, build) => n + build.finals.length, 0), 0);
/** An answer on the tree. Only the side path is changed there, everything else comes with a weapon. */
type Branch = { readonly ask: 'way'; readonly to: 0 | 1 | 2 } | { readonly ask: Ask; readonly to: 0 | 1 };
type State = 'ahead' | 'taken' | 'dim';

/** An old save can know its robot before the form that asks for it. Until then the question is still ahead. */
function state(taken: number | null, index: number): State {
  return taken === null ? 'ahead' : taken === index ? 'taken' : 'dim';
}

export function choiceLabel(ask: Ask, name: string) {
  return ask === 'side' ? `Add ${name}` : `Become ${name}`;
}

export function roadRows(road: RoadInfo, reached: Form = 7) {
  const path = {
    ask: 'way' as const, form: 1 as const,
    nodes: WAY_DEFS.map(({ id, name, text }) => ({
      name, text, state: state(road.way ? WAYS.indexOf(road.way) : null, WAYS.indexOf(id)),
      action: { ask: 'way', to: WAYS.indexOf(id) as 0 | 1 | 2 } as const,
    })),
  };
  return [path, ...road.forks.map(({ ask, form, options, taken }) => ({
    ask, form,
    nodes: options.map((option, i) => {
      const to = i as 0 | 1;
      return { name: option.name, text: option.text, state: state(reached >= form ? taken : null, i), action: { ask, to } as const };
    }),
  }))];
}

export type RoadNode = ReturnType<typeof roadRows>[number]['nodes'][number];

/** A tree tile always leads to the first weapon on that branch. A reward
 * card can give a different weapon when the first one is already owned. */
export function branchGun(road: RoadInfo, { ask, to }: Branch): GunId | null {
  if (ask === 'side') return null;
  if (ask === 'way') return gunId(WAY_DEFS[to]!.sets[0], 0);
  if (ask === 'robot') return gunId(road.forks[0].options[to]!.set, 0);
  return gunId(road.forks[2].options[to]!.set, to);
}

export function gunOutfit(save: Save, gun: GunId) {
  const [set] = gunParts(gun), { worn } = save;
  return outfit({ ...save, ...holding(gun), worn: {
    ...worn, gun: worn.gun ? shaped(worn.gun, set) : itemKey(set, 'gun', 1),
    pack: worn.pack && shaped(worn.pack, set),
  } });
}

function changed(save: Save, { ask, to }: Branch): Save {
  if (ask === 'way') return { ...save, way: WAYS[to]!, robot: 0, build: 0 };
  const gun = forkGun(save, ask, to);
  return gun ? { ...save, ...holding(gun) } : { ...save, [ask]: to };
}

/** Preserve later choices, just as a paid change does. Never spend coins to preview it. */
export function changeView(save: Save, road: RoadInfo, to: 0 | 1) {
  const short = Math.max(0, road.price - save.coins);
  return {
    short, name: named({ ...save, side: to }),
    button: short ? `Need ${short} more coin${short === 1 ? '' : 's'}` : `Change for ${road.price}`,
  };
}

/** Use the same weapon mounts as battle. On the tree, fill future empty places at the required tier.
 * The actual choice cards keep exactly what is worn, including pieces above the requirement. */
export function roadOutfit(save: Save, form: Form, action?: Branch) {
  const step = (ask: Ask) => FORMS.findIndex(f => f.asks === ask) + 1;
  const base: Save = {
    ...save, form, way: save.way ?? WAYS[0],
    robot: save.robot ?? 0,
    side: form >= step('side') ? save.side ?? 0 : null,
    build: save.build ?? 0,
  };
  const future = action ? changed(base, action) : base;
  const robot = ownSet(future)!, worn = { ...save.worn }, needs = FORMS[form - 1]!.needs;
  for (const slot of SLOTS) {
    const key = worn[slot], piece = key && pieces.get(key);
    if (needs && (!piece || piece.tier < needs)) worn[slot] = itemKey(piece?.set ?? robot, slot, needs);
    if (!worn[slot] && slot === 'gun') worn.gun = itemKey(robot, slot, 1);
    if (worn[slot]) worn[slot] = shaped(worn[slot], robot);
  }
  return outfit({ ...future, worn });
}
