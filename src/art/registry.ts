import type { CharacterArt } from '../contracts/art';

// Every file in keepers/ is picked up on its own, so two workers never edit a shared list.
const modules = import.meta.glob<{ default: CharacterArt }>('./keepers/*.ts', { eager: true });

export const keeperArt: readonly CharacterArt[] = Object.keys(modules)
  .sort()
  .map((path) => modules[path]!.default);
