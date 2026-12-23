import edition from '../../../curriculum/edition.json';
import examples from '../../../curriculum/package.json';

export const compiler = examples.devDependencies.solc;
export const evm = edition.targetEvm;
