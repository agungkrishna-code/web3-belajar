import { read, updateStored, watchStorage } from '../../lib/storage';

function checkedIds(value: unknown, ids: string[]) {
  return new Set(Array.isArray(value) ? ids.filter((id) => value.includes(id)) : []);
}

function setChecked(done: Set<string>, id: string, checked: boolean) {
  if (checked) done.add(id);
  else done.delete(id);
}

export function bindChecklist(
  key: string,
  boxes: HTMLInputElement[],
  identify: (box: HTMLInputElement) => string,
  render: (count: number, error: string) => void,
) {
  const ids = boxes.map(identify);
  let pending = 0;
  let failed = false;
  function refresh() {
    if (pending) return;
    const done = checkedIds(read(key, null), ids);
    boxes.forEach((box, index) => {
      box.checked = done.has(ids[index]);
    });
    render(done.size, failed ? 'Gagal menyimpan centang. Periksa penyimpanan browser, lalu coba lagi.' : '');
    failed = false;
  }
  boxes.forEach((box, index) => {
    box.addEventListener('change', async () => {
      const checked = box.checked;
      pending++;
      const result = await updateStored(key, (current) => {
        const done = checkedIds(current, ids);
        setChecked(done, ids[index], checked);
        return [...done];
      });
      failed ||= result !== 'saved';
      pending--;
      refresh();
    });
  });
  refresh();
  watchStorage([key], refresh);
}

type ReleaseForm = {
  key: string;
  name: HTMLInputElement;
  field: 'commit' | 'address';
  detail: HTMLInputElement;
  boxes: HTMLInputElement[];
  reset: HTMLButtonElement;
  status: HTMLElement;
  onChange: (reason: 'edit' | 'revision' | 'reset' | 'external') => void;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function bindRelease({ key, name, field, detail, boxes, reset, status, onChange }: ReleaseForm) {
  const ids = boxes.map((box) => box.id);
  const revision = field === 'commit';
  const unsaved = new Set<HTMLInputElement>();
  let pending = 0;
  let conflict = false;

  function parse(value: unknown) {
    const data = isRecord(value) ? value : {};
    const checks = data.checks;
    const validRevision = typeof data.name === 'string' && typeof data.commit === 'string';
    return {
      name: typeof data.name === 'string' ? data.name : name.defaultValue,
      detail: typeof data[field] === 'string' ? data[field] : detail.defaultValue,
      checks: revision
        ? new Set(validRevision && isRecord(checks) ? ids.filter((id) => checks[id] === true) : [])
        : checkedIds(checks, ids),
    };
  }

  function refresh(initial = false) {
    if (pending) return;
    const saved = parse(read(key, null));
    let changed = false;
    if (!unsaved.has(name) && name.value !== saved.name) {
      name.value = saved.name;
      changed = true;
    }
    if (!unsaved.has(detail) && detail.value !== saved.detail) {
      detail.value = saved.detail;
      if (revision) for (const box of boxes) unsaved.delete(box);
      changed = true;
    }
    if (!revision || detail.value === saved.detail) {
      for (const box of boxes) {
        const checked = saved.checks.has(box.id);
        if (unsaved.has(box) || box.checked === checked) continue;
        box.checked = checked;
        changed = true;
      }
    }
    if (changed && !initial) onChange('external');
    if (unsaved.size || conflict) {
      status.className = 'status is-bad';
      status.textContent = unsaved.size
        ? 'Gagal menyimpan isian. Salin laporan sebelum menutup halaman.'
        : 'Revisi berubah di tab lain. Periksa bukti sebelum mencentang lagi.';
    }
    conflict = false;
  }

  async function edit(input: HTMLInputElement | null) {
    const value = input?.value;
    const checked = input?.checked;
    const displayedRevision = detail.value;
    const resetChecks = revision && input === detail && boxes.some((box) => box.checked);
    if (!input) {
      name.value = name.defaultValue;
      detail.value = detail.defaultValue;
      name.focus();
    }
    if (!input || (revision && input === detail)) {
      for (const box of boxes) box.checked = false;
    }
    pending++;
    onChange(!input ? 'reset' : resetChecks ? 'revision' : 'edit');
    const result = await updateStored(key, (current) => {
      const saved = parse(input ? current : null);
      if (input === name) saved.name = value ?? '';
      else if (input === detail) {
        if (revision && saved.detail !== value) saved.checks.clear();
        saved.detail = value ?? '';
      } else if (input) {
        if (revision && saved.detail !== displayedRevision) return undefined;
        setChecked(saved.checks, input.id, checked === true);
      }
      return {
        name: saved.name,
        [field]: saved.detail,
        checks: revision
          ? Object.fromEntries(ids.map((id) => [id, saved.checks.has(id)]))
          : [...saved.checks],
      };
    });
    if (!input) unsaved.clear();
    if (revision && input === detail) {
      for (const box of boxes) unsaved.delete(box);
    }
    if (input) {
      if (result === 'failed') unsaved.add(input);
      else unsaved.delete(input);
    }
    conflict ||= result === 'conflict';
    pending--;
    refresh();
    if (!input && result === 'failed') {
      status.className = 'status is-bad';
      status.textContent = 'Gagal menghapus isian. Periksa penyimpanan browser, lalu coba lagi.';
    }
  }

  for (const input of [name, detail, ...boxes]) {
    input.addEventListener('input', () => edit(input));
  }
  reset.addEventListener('click', () => edit(null));
  refresh(true);
  watchStorage([key], () => refresh());
}
