import { storageKeys } from '../../lib/storage.ts';
import { playgroundKey } from '../playground/progress.ts';
import { reviewKey } from '../progress/review.ts';

export type BackupCatalog = {
  series: {
    namespace: string;
    name: string;
    chapters: { id: string; title: string }[];
    questions: string[];
  }[];
  playground: string[];
};

type Rule =
  | { kind: 'chapters' | 'review' | 'playground' | 'project'; ids: string[] }
  | { kind: 'quiz'; total: number }
  | { kind: 'study'; series: string; title: string }
  | { kind: 'last' };
type Study = { marked: boolean; note: string };
type Value = Study | string[] | number | { module: string; id: string };
type Rules = Map<string, Rule>;
export type Records = Map<string, Value>;
export type Mode = 'merge' | 'replace';
export class BackupError extends Error {}

export const maxBytes = 4_000_000;
const noteLimit = 5000;

export function backupRules(catalog: BackupCatalog): Rules {
  const rules: Rules = new Map();
  for (const { namespace, name, chapters, questions } of catalog.series) {
    rules.set(storageKeys.progress(namespace), {
      kind: 'chapters',
      ids: [...chapters.map((c) => c.id), 'uji'],
    });
    rules.set(storageKeys.quiz(namespace), { kind: 'quiz', total: questions.length });
    rules.set(reviewKey(namespace), { kind: 'review', ids: questions });
    for (const { id, title } of chapters) {
      rules.set(storageKeys.study(namespace, id), { kind: 'study', series: name, title });
    }
  }
  rules.set(storageKeys.last, { kind: 'last' });
  rules.set(playgroundKey, { kind: 'playground', ids: catalog.playground });
  rules.set('pondasi.project.v1', {
    kind: 'project',
    ids: ['route', 'validate', 'bigint', 'format', 'states', 'abort', 'secret', 'build'],
  });
  rules.set('jembatan.checklist.v1', {
    kind: 'project',
    ids: ['connect', 'address', 'balance', 'read', 'write', 'sign', 'status', 'event'],
  });
  return rules;
}

function exact(value: unknown, ...fields: string[]): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.keys(value).length === fields.length &&
    fields.every((field) => Object.hasOwn(value, field))
  );
}

function valid(value: unknown, rule: Rule, rules: Rules): value is Value {
  switch (rule.kind) {
    case 'study':
      return (
        exact(value, 'marked', 'note') &&
        typeof value.marked === 'boolean' &&
        typeof value.note === 'string' &&
        value.note.length <= noteLimit
      );
    case 'last':
      return (
        exact(value, 'module', 'id') &&
        typeof value.module === 'string' &&
        typeof value.id === 'string' &&
        rules.get(storageKeys.study(value.module, value.id))?.kind === 'study'
      );
    case 'quiz':
      return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= rule.total;
    default:
      return (
        Array.isArray(value) &&
        value.length <= rule.ids.length &&
        value.every((id) => typeof id === 'string' && rule.ids.includes(id)) &&
        new Set(value).size === value.length
      );
  }
}

export function readLocal(rules: Rules, notesOnly = false) {
  const records: Records = new Map();
  const raw = new Map<string, string | null>();
  for (const [key, rule] of rules) {
    if (notesOnly && rule.kind !== 'study') continue;
    const text = localStorage.getItem(key);
    raw.set(key, text);
    if (text === null) continue;
    try {
      const value: unknown = JSON.parse(text);
      if (!valid(value, rule, rules)) throw new Error();
      records.set(key, value);
    } catch {
      throw new BackupError(`Data browser tidak valid (${key}). Periksa data ini sebelum melanjutkan.`);
    }
  }
  return { records, raw };
}

export function serialize(records: Records) {
  if (!records.size) throw new BackupError('Belum ada progres. Tandai bab atau tulis catatan dulu.');
  return JSON.stringify({
    format: 'bukubesar',
    version: 1,
    createdAt: new Date().toISOString(),
    records: [...records],
  });
}

export function parseBackup(text: string, rules: Rules) {
  const invalid = new BackupError('Berkas tidak cocok dengan Buku Besar. Pilih cadangan JSON yang valid.');
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw invalid;
  }
  if (!exact(data, 'format', 'version', 'createdAt', 'records') || data.format !== 'bukubesar') throw invalid;
  if (data.version !== 1) throw new BackupError('Versi cadangan ini belum didukung. Pilih cadangan versi 1.');
  if (
    typeof data.createdAt !== 'string' ||
    !Number.isFinite(Date.parse(data.createdAt)) ||
    new Date(data.createdAt).toISOString() !== data.createdAt ||
    !Array.isArray(data.records) ||
    !data.records.length ||
    data.records.length > rules.size
  )
    throw invalid;
  const records: Records = new Map();
  for (const entry of data.records) {
    if (!Array.isArray(entry) || entry.length !== 2) throw invalid;
    const [key, value] = entry;
    const rule = rules.get(key);
    if (!rule || records.has(key) || !valid(value, rule, rules)) throw invalid;
    records.set(key, value);
  }
  return { records, createdAt: new Date(data.createdAt) };
}

export function summarize(records: Records, rules: Rules) {
  const count = { chapters: 0, quiz: 0, review: 0, project: 0, playground: 0, marked: 0, notes: 0 };
  let last = '';
  for (const [key, value] of records) {
    const rule = rules.get(key)!;
    if (Array.isArray(value) && 'ids' in rule) {
      count[rule.kind] += value.filter((id) => id !== 'uji' || rule.kind !== 'chapters').length;
    } else if (typeof value === 'number') count.quiz++;
    else if ('note' in value) {
      if (value.marked) count.marked++;
      if (value.note) count.notes++;
    } else if ('module' in value) {
      const chapter = rules.get(storageKeys.study(value.module, value.id));
      if (chapter?.kind === 'study') last = ` Terakhir dibaca: ${chapter.series}, ${chapter.title}.`;
    }
  }
  return `${count.chapters} bab selesai, ${count.quiz} skor kuis, ${count.review} soal untuk diulang, ${count.marked} penanda, ${count.notes} catatan, ${count.playground} latihan kode selesai dan ${count.project} centang proyek.${last}`;
}

export function mergeRecords(local: Records, incoming: Records, keepLocalNotes = false) {
  const records = new Map(local);
  const conflicts: string[] = [];
  let tooLong = false;
  for (const [key, value] of incoming) {
    const current = local.get(key);
    if (current === undefined) records.set(key, value);
    else if (typeof current === 'number' && typeof value === 'number') {
      records.set(key, Math.max(current, value));
    } else if (Array.isArray(current) && Array.isArray(value)) {
      records.set(key, [...new Set([...current, ...value])]);
    } else if (
      typeof current === 'object' &&
      'note' in current &&
      typeof value === 'object' &&
      'note' in value
    ) {
      let note = current.note || value.note;
      const addition = `\n\nDari cadangan:\n${value.note}`;
      if (value.note && note !== value.note && !note.endsWith(addition)) {
        conflicts.push(key);
        if (!keepLocalNotes) note += addition;
        if (note.length > noteLimit) tooLong = true;
      }
      records.set(key, { marked: current.marked || value.marked, note });
    }
  }
  return { records, conflicts, tooLong };
}

export function notesMarkdown(records: Records, rules: Rules) {
  const lines = ['# Catatan Buku Besar'];
  let series = '';
  for (const [key, rule] of rules) {
    const value = records.get(key);
    if (rule.kind !== 'study' || typeof value !== 'object' || !('note' in value) || !value.note) continue;
    if (series !== rule.series) lines.push('', `## ${rule.series}`);
    series = rule.series;
    lines.push('', `### ${rule.title}`, '', value.note.replace(/\r\n?|\n/g, '\n').replace(/^/gm, '    '));
  }
  if (!series) throw new BackupError('Belum ada catatan. Pilih “Tulis catatan” di salah satu bab.');
  return `${lines.join('\n')}\n`;
}
