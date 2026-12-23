import { read, updateStored } from '../../lib/storage.ts';

export const playgroundKey = 'bukubesar.playground.v1';
export const exercises = [
  { id: 'bigint', title: 'JavaScript: jumlahkan saldo', href: 'fundamentals/#latihan-bigint' },
  { id: 'counter', title: 'Solidity: batasi akses Counter', href: 'solidity/#latihan-counter' },
] as const;
export type ExerciseId = (typeof exercises)[number]['id'];

function completed(value: unknown) {
  return exercises.filter(({ id }) => Array.isArray(value) && value.includes(id)).map(({ id }) => id);
}

export function readExercises() {
  return completed(read<unknown>(playgroundKey, null));
}

export function finishExercise(id: ExerciseId) {
  return updateStored(playgroundKey, (value) => [...new Set([...completed(value), id])]);
}
