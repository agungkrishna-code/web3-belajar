export const storageKeys = {
  last: 'bukubesar.last',
  theme: 'bukubesar.theme',
  size: 'bukubesar.size',
  spacing: 'bukubesar.spacing',
  progress: (namespace: string) => `${namespace}.progress.v1`,
  quiz: (namespace: string) => `${namespace}.quiz.v1`,
  study: (namespace: string, id: string) => `${namespace}.study.${id}`,
} as const;

function load(key: string): unknown {
  // A blocked read must abort an update before it overwrites an unseen record.
  const raw = localStorage.getItem(key);
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function read<T>(key: string, fallback: T): T {
  try {
    const value = load(key);
    return value === undefined ? fallback : (value as T);
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  try {
    const raw = JSON.stringify(value);
    if (raw === undefined) return false;
    localStorage.setItem(key, raw);
    return true;
  } catch {
    return false;
  }
}

export type SaveResult = 'saved' | 'failed' | 'conflict';

export async function updateStored(key: string, change: (current: unknown) => unknown): Promise<SaveResult> {
  function commit(): SaveResult {
    const current = load(key);
    const next = change(current);
    if (next === undefined) return 'conflict';
    return next === current || save(key, next) ? 'saved' : 'failed';
  }
  try {
    const locks = globalThis.navigator?.locks;
    return locks ? await locks.request(key, commit) : commit();
  } catch {
    return 'failed';
  }
}

export function watchStorage(keys: Iterable<string>, refresh: (key: string | null) => void) {
  const watched = new Set(keys);
  const restore = () => refresh(null);
  const changed = ({ key }: StorageEvent) => {
    if (key === null || watched.has(key)) refresh(key);
  };
  window.addEventListener('pageshow', restore);
  window.addEventListener('storage', changed);
  return () => {
    window.removeEventListener('pageshow', restore);
    window.removeEventListener('storage', changed);
  };
}
