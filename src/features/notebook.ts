import { toast } from '../lib/dom';
import { read, save, storageKeys, watchStorage } from '../lib/storage';
import { readStudy, saveBookmark, saveNote } from './progress/model';

export function initNotebook() {
  const root = document.documentElement;
  const dialog = document.querySelector<HTMLDialogElement>('#study')!;
  const note = dialog.querySelector('textarea')!;
  const status = dialog.querySelector('#note-status')!;
  const settingsStatus = dialog.querySelector('#settings-status')!;
  const refresh = new Map<string, () => void>();

  for (const name of ['size', 'spacing'] as const) {
    const key = storageKeys[name];
    const select = dialog.querySelector<HTMLSelectElement>('#text-' + name)!;
    refresh.set(key, () => {
      const saved = read<unknown>(key, '');
      select.value = typeof saved === 'string' ? saved : '';
      if (select.selectedIndex < 0) select.value = '';
      root.dataset[name] = select.value;
    });
    select.onchange = () => {
      root.dataset[name] = select.value;
      settingsStatus.textContent = save(key, select.value)
        ? ''
        : 'Gagal menyimpan tampilan. Perubahan hanya berlaku di halaman ini.';
    };
  }

  const recovery = dialog.querySelector<HTMLElement>('#note-recovery')!;
  type Editor = { key: string; saved: string; draft: string; saving: boolean };
  let editor: Editor | null = null;
  const pending = new Map<string, Editor>();
  function warn(event: BeforeUnloadEvent) {
    event.preventDefault();
  }
  function keep(current: Editor) {
    pending.set(current.key, current);
    window.addEventListener('beforeunload', warn);
  }
  function forget(current: Editor) {
    pending.delete(current.key);
    if (!pending.size) window.removeEventListener('beforeunload', warn);
  }
  function restore(current: Editor) {
    forget(current);
    current.saved = readStudy(current.key).note;
    current.draft = current.saved;
    note.value = current.saved;
    refresh.get(current.key)?.();
    status.textContent = 'Catatan dari browser sudah dibuka.';
    recovery.hidden = true;
    note.focus();
  }
  recovery.querySelector('button')!.onclick = () => {
    if (editor && !editor.saving) restore(editor);
  };
  async function persist(current: Editor) {
    keep(current);
    recovery.hidden = true;
    current.saving = true;
    status.textContent = 'Menyimpan catatan…';
    while (current.draft !== current.saved) {
      const draft = current.draft;
      const result = await saveNote(current.key, draft, current.saved);
      if (result !== 'saved') {
        current.saving = false;
        if (editor === current) {
          recovery.hidden = false;
          status.textContent =
            result === 'conflict'
              ? 'Catatan berubah di tab lain. Salin drafmu sebelum membuka versi tersimpan.'
              : 'Gagal menyimpan. Salin drafmu sebelum meninggalkan halaman.';
        }
        if (editor !== current || !dialog.open)
          toast('Catatan belum tersimpan. Buka kembali draf di bab ini.');
        refresh.get(current.key)?.();
        return;
      }
      current.saved = draft;
    }
    current.saving = false;
    forget(current);
    if (editor === current) status.textContent = 'Tersimpan di browser ini.';
    refresh.get(current.key)?.();
  }
  note.oninput = () => {
    if (!editor) return;
    editor.draft = note.value;
    if (!editor.saving) void persist(editor);
  };

  for (const chapter of document.querySelectorAll<HTMLElement>('[data-track=true]')) {
    const key = storageKeys.study(root.dataset.module ?? 'web3', chapter.id);
    const tools = document.createElement('div');
    tools.className = 'study-tools';
    const mark = document.createElement('button');
    const edit = document.createElement('button');
    tools.append(mark, edit);
    const heading = chapter.querySelector('h2')!;
    heading.after(tools);
    function update() {
      const { marked, note: saved } = readStudy(key);
      mark.setAttribute('aria-pressed', String(marked));
      mark.textContent = marked ? '✓ Ditandai' : 'Tandai bab';
      edit.textContent = pending.has(key) ? 'Buka draf' : saved ? 'Baca catatan' : 'Tulis catatan';
      if (
        dialog.open &&
        editor?.key === key &&
        !editor.saving &&
        editor.draft === editor.saved &&
        saved !== editor.saved
      ) {
        editor.saved = saved;
        editor.draft = saved;
        note.value = saved;
        status.textContent = 'Catatan diperbarui di tab lain.';
      }
    }
    refresh.set(key, update);
    mark.onclick = async () => {
      const marked = mark.getAttribute('aria-pressed') !== 'true';
      if ((await saveBookmark(key, marked)) !== 'saved')
        toast('Gagal menyimpan penanda. Periksa penyimpanan browser.');
      update();
    };
    const settings = document.createElement('button');
    settings.textContent = 'Atur teks';
    tools.append(settings);
    function openEditor() {
      dialog.querySelector('h2')!.textContent = chapter.dataset.title!;
      const saved = readStudy(key).note;
      const previous = pending.get(key);
      editor = previous ?? { key, saved, draft: saved, saving: false };
      note.value = editor.draft;
      recovery.hidden = !previous || previous.saving;
      status.textContent = editor.saving
        ? 'Menyimpan catatan…'
        : previous
          ? 'Draf belum tersimpan. Salin drafmu sebelum membuka versi tersimpan.'
          : 'Browser menyimpan catatan saat kamu mengetik.';
      dialog.showModal();
    }
    edit.onclick = () => {
      openEditor();
      note.focus();
    };
    settings.onclick = () => {
      openEditor();
      dialog.querySelector('select')!.focus();
    };
  }
  function sync(key: string | null) {
    if (key !== null) refresh.get(key)?.();
    else for (const update of refresh.values()) update();
  }
  sync(null);
  watchStorage(refresh.keys(), sync);
}
