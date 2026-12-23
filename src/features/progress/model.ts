import { read, storageKeys, updateStored } from '../../lib/storage.ts';

function chapterIds(value: unknown): Set<string> {
  if (!Array.isArray(value)) return new Set();
  return new Set(value.filter((id) => typeof id === 'string' && id.length > 0));
}

export function readChapters(namespace: string, ids: readonly string[]) {
  const saved = chapterIds(read<unknown>(storageKeys.progress(namespace), null));
  return new Set(ids.filter((id) => saved.has(id)));
}

export function setCompleted(namespace: string, id: string, complete: boolean) {
  return updateStored(storageKeys.progress(namespace), (current) => {
    const done = chapterIds(current);
    if (complete) done.add(id);
    else done.delete(id);
    return [...done];
  });
}

function quizScore(value: unknown, total: number) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= total ? value : null;
}

export function readQuiz(namespace: string, total: number) {
  return quizScore(read<unknown>(storageKeys.quiz(namespace), null), total);
}

export function saveQuiz(namespace: string, points: number, total: number) {
  return updateStored(storageKeys.quiz(namespace), (current) =>
    Math.max(quizScore(current, total) ?? 0, points),
  );
}

function studyData(value: unknown) {
  if (!value || typeof value !== 'object') return { marked: false, note: '' };
  return {
    marked: 'marked' in value && value.marked === true,
    note: 'note' in value && typeof value.note === 'string' ? value.note : '',
  };
}

export function readStudy(key: string) {
  return studyData(read<unknown>(key, null));
}

export function saveBookmark(key: string, marked: boolean) {
  return updateStored(key, (current) => ({ ...studyData(current), marked }));
}

export function saveNote(key: string, note: string, previous: string) {
  return updateStored(key, (current) => {
    const item = studyData(current);
    if (item.note !== previous && item.note !== note) return undefined;
    return { ...item, note };
  });
}

type Entry = { namespace: string; ids: string[]; href: string };

function lastChapter() {
  const value = read<unknown>(storageKeys.last, null);
  if (!value || typeof value !== 'object' || !('module' in value) || !('id' in value)) return null;
  if (typeof value.module !== 'string' || typeof value.id !== 'string') return null;
  return { module: value.module, id: value.id };
}

export function learningProgress(entries: Entry[]) {
  const last = lastChapter();
  let total = 0,
    count = 0;
  let recent = '',
    partial = '',
    first = '';
  const completed = entries.map(({ namespace, ids, href }) => {
    const done = readChapters(namespace, ids);
    total += ids.length;
    count += done.size;
    const next = ids.find((id) => !done.has(id));
    if (next) {
      first ||= `${href}#${next}`;
      if (done.size) partial ||= `${href}#${next}`;
      if (last?.module === namespace) {
        const index = ids.indexOf(last.id);
        if (index >= 0) {
          const id = ids.slice(index).find((id) => !done.has(id)) ?? next;
          recent = `${href}#${id}`;
        }
      }
    }
    return done.size;
  });
  return { total, count, completed, resume: recent || partial || (count ? first : '') };
}
