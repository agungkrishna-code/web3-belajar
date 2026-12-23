import {
  type BackupCatalog,
  BackupError,
  backupRules,
  maxBytes,
  mergeRecords,
  notesMarkdown,
  parseBackup,
  readLocal,
  serialize,
  summarize,
} from './model.ts';
import { restore } from './restore.ts';

function download(text: string, notes: boolean) {
  const file = new Blob([text], { type: notes ? 'text/markdown;charset=utf-8' : 'application/json' });
  if (file.size > maxBytes) throw new BackupError('Ukuran berkas melebihi batas 4 MB.');
  const link = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  link.download = notes ? `bukubesar-catatan-${date}.md` : `bukubesar-progres-${date}.json`;
  link.href = URL.createObjectURL(file);
  try {
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
  }
}

export function initBackup() {
  const root = document.querySelector<HTMLElement>('#backup')!;
  const rules = backupRules(JSON.parse(root.dataset.catalog!) as BackupCatalog);
  const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`#backup-${id}`)!;
  const status = find('status');
  const open = find<HTMLButtonElement>('import');
  const file = find<HTMLInputElement>('file');
  const preview = find('preview');
  const mode = find<HTMLSelectElement>('mode');
  const keep = find<HTMLInputElement>('keep');
  const confirm = find<HTMLInputElement>('confirm');
  const apply = find<HTMLButtonElement>('apply');
  const cancel = find<HTMLButtonElement>('cancel');
  const library = root.closest('dialog')!;
  let pending: { local: ReturnType<typeof readLocal>; backup: ReturnType<typeof parseBackup> } | undefined;

  function report(message: string, error = false) {
    status.toggleAttribute('data-error', error);
    status.textContent = message;
  }

  function setBusy(busy: boolean) {
    for (const control of [open, apply, cancel, mode, keep, confirm]) control.disabled = busy;
  }

  function exportFile(notes: boolean) {
    try {
      const { records } = readLocal(rules, notes);
      download(notes ? notesMarkdown(records, rules) : serialize(records), notes);
      report(notes ? 'Mengunduh catatan Markdown.' : 'Mengunduh cadangan JSON.');
    } catch (error) {
      report(
        error instanceof BackupError
          ? error.message
          : 'Unduhan gagal. Periksa izin penyimpanan dan unduhan browser.',
        true,
      );
    }
  }

  function reset() {
    pending = undefined;
    preview.hidden = true;
    mode.value = 'merge';
    keep.checked = confirm.checked = false;
    report('');
  }

  function explain() {
    if (!pending) return;
    const replace = mode.value === 'replace';
    const { conflicts, tooLong } = mergeRecords(pending.local.records, pending.backup.records);
    find('warning').hidden = !replace;
    find('conflict').hidden = replace || !conflicts.length;
    find('effect').textContent = replace
      ? 'Unduh cadangan data saat ini dulu jika kamu ingin menyimpannya.'
      : 'Browser mempertahankan skor tertinggi dan posisi bacamu di sini. Progres, penanda dan soal untuk diulang akan digabung.';
    const titles = conflicts.map((key) => {
      const chapter = rules.get(key);
      return chapter?.kind === 'study' ? `${chapter.series}: ${chapter.title}` : '';
    });
    const detail = keep.checked
      ? 'Versi dari berkas tidak akan ditambahkan.'
      : tooLong
        ? 'Gabungannya melebihi batas 5.000 karakter per bab. Pilih catatan browser atau batalkan impor.'
        : 'Kedua versi akan tersimpan dalam satu catatan per bab.';
    find('differences').textContent =
      `${conflicts.length} bab punya catatan berbeda (${titles.join('; ')}). ${detail}`;
    apply.textContent = replace ? 'Ganti progres dan catatan' : 'Gabungkan progres';
    apply.disabled = replace ? !confirm.checked : tooLong && !keep.checked;
  }

  find('export').onclick = () => exportFile(false);
  find('notes').onclick = () => exportFile(true);
  open.onclick = () => file.click();
  file.onchange = async () => {
    const selected = file.files?.[0];
    file.value = '';
    if (!selected) return;
    reset();
    open.disabled = true;
    report('Memeriksa isi cadangan…');
    try {
      if (selected.size > maxBytes)
        throw new BackupError('Berkas terlalu besar. Pilih cadangan JSON hingga 4 MB.');
      const bytes = await selected.arrayBuffer();
      if (!library.open) return;
      const backup = parseBackup(new TextDecoder('utf-8', { fatal: true }).decode(bytes), rules);
      const local = readLocal(rules);
      pending = { local, backup };
      find('date').textContent =
        'Cadangan ' +
        backup.createdAt.toLocaleString('id-ID', {
          dateStyle: 'long',
          timeStyle: 'short',
        });
      find('summary').textContent = summarize(backup.records, rules);
      find('current').textContent = summarize(local.records, rules);
      report('');
      explain();
      preview.hidden = false;
      find('date').focus();
    } catch (error) {
      report(
        error instanceof BackupError
          ? error.message
          : 'Gagal membaca cadangan. Periksa berkas dan izin penyimpanan browser.',
        true,
      );
    } finally {
      open.disabled = false;
      if (preview.hidden && library.open) open.focus();
    }
  };
  mode.onchange = () => {
    confirm.checked = false;
    explain();
  };
  confirm.onchange = keep.onchange = explain;
  cancel.onclick = () => {
    reset();
    open.focus();
  };
  library.addEventListener('close', reset);
  apply.onclick = async () => {
    if (!pending || apply.disabled) return;
    const { local, backup } = pending;
    const replace = mode.value === 'replace';
    if (replace && !confirm.checked) return;
    setBusy(true);
    report('Menyimpan progres dan catatan…');
    try {
      await restore(local, backup.records, replace ? 'replace' : 'merge', keep.checked);
      reset();
      window.dispatchEvent(new Event('bukubesar:restored'));
      report(replace ? 'Progres dan catatan sudah diganti.' : 'Progres dan catatan sudah digabung.');
    } catch (error) {
      reset();
      report(
        error instanceof BackupError
          ? error.message
          : 'Impor gagal. Periksa izin penyimpanan browser dan coba lagi.',
        true,
      );
    } finally {
      setBusy(false);
      if (library.open) open.focus();
    }
  };
}
