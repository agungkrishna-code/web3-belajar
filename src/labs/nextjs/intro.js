import { createSimulation } from './simulation.ts';
import { initHero } from './hero.js';

export const sim = createSimulation();
initHero(sim);
