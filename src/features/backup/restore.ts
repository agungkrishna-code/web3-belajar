import { BackupError, type Mode, mergeRecords, type readLocal, type Records } from './model.ts';

type Change = { key: string; before: string | null; after: string | null };

function write(key: string, text: string | null) {
  if (text === null) localStorage.removeItem(key);
  else localStorage.setItem(key, text);
}

function commit(changes: Change[], preview: Map<string, string | null>) {
  const stale = new BackupError('Data browser berubah. Pilih lagi berkasnya untuk memeriksa perubahan.');
  for (const [key, text] of preview) {
    if (localStorage.getItem(key) !== text) throw stale;
  }
  const applied: Change[] = [];
  try {
    for (const change of changes) {
      const { key, before, after } = change;
      if (localStorage.getItem(key) !== before) throw stale;
      write(key, after);
      applied.push(change);
      if (localStorage.getItem(key) !== after) throw new Error();
    }
  } catch (error) {
    let partial = false;
    for (const { key, before, after } of applied.reverse()) {
      try {
        if (localStorage.getItem(key) === after) write(key, before);
        if (localStorage.getItem(key) !== before) partial = true;
      } catch {
        partial = true;
      }
    }
    if (partial) {
      throw new BackupError(
        'Impor terhenti. Sebagian data mungkin berubah. Simpan berkas cadangan dan periksa Belajarku.',
      );
    }
    if (error === stale) throw stale;
    throw new BackupError('Impor gagal. Data lama tetap tersimpan. Periksa ruang penyimpanan browser.');
  }
}

export async function restore(
  preview: ReturnType<typeof readLocal>,
  incoming: Records,
  mode: Mode,
  keepLocalNotes = false,
) {
  let records = incoming;
  if (mode === 'merge') {
    const merged = mergeRecords(preview.records, incoming, keepLocalNotes);
    if (merged.tooLong)
      throw new BackupError('Catatan gabungan melebihi 5.000 karakter. Pilih catatan browser.');
    records = merged.records;
  }
  const changes: Change[] = [];
  for (const [key, before] of preview.raw) {
    const after = records.has(key) ? JSON.stringify(records.get(key)) : null;
    if (before !== after) changes.push({ key, before, after });
  }
  const locks = globalThis.navigator?.locks;
  // Use the reader's per-record locks in a consistent order, then write synchronously.
  async function acquire(index: number): Promise<void> {
    if (!locks || index === changes.length) return commit(changes, preview.raw);
    await locks.request(changes[index].key, { ifAvailable: true }, (lock) => {
      if (!lock) throw new BackupError('Tab lain sedang menyimpan data. Tunggu sebentar, lalu coba lagi.');
      return acquire(index + 1);
    });
  }
  await acquire(0);
}
