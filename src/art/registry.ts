import type { CharacterArt } from '../contracts/art';

// Every file in robots/ is picked up on its own, so two workers never edit a shared list.
const modules = import.meta.glob<{ default: CharacterArt }>('./robots/*.ts', { eager: true });

export const robotArt: readonly CharacterArt[] = Object.keys(modules)
  .sort()
  .map((path) => modules[path]!.default);
