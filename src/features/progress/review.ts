import { read, updateStored } from '../../lib/storage.ts';

export function reviewKey(namespace: string) {
  return `${namespace}.review.v1`;
}

export function normalizeMistakes(value: unknown, ids?: readonly string[]): string[] {
  if (!Array.isArray(value)) return [];
  const unique = new Set<string>();
  for (const id of value) {
    if (typeof id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) && (!ids || ids.includes(id))) {
      unique.add(id);
    }
  }
  return [...unique];
}

export function readMistakes(namespace: string, ids?: readonly string[]): string[] {
  return normalizeMistakes(read<unknown>(reviewKey(namespace), null), ids);
}

export function saveMistakes(
  namespace: string,
  attempted: readonly string[],
  incorrect: readonly string[],
  ids?: readonly string[],
) {
  return updateStored(reviewKey(namespace), (current) => {
    const pending = new Set(normalizeMistakes(current, ids));
    for (const id of attempted) {
      if (incorrect.includes(id)) pending.add(id);
      else pending.delete(id);
    }
    return [...pending];
  });
}
