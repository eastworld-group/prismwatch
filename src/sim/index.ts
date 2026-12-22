import type { CreateSim } from '../contracts';
import { createSimWith } from './core/create';
import { draft } from './draft';

export { createSimWith };
export const createSim: CreateSim = createSimWith(draft);
