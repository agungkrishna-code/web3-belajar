import { read, save, storageKeys, watchStorage } from '../lib/storage';

export function initTheme() {
  const button = document.querySelector<HTMLButtonElement>('#theme-toggle');
  if (!button) return;
  const root = document.documentElement;
  const key = storageKeys.theme;
  const apply = (dark: boolean) => {
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    root.style.colorScheme = dark ? 'dark' : 'light';
    button.setAttribute('aria-label', dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
  };
  const refresh = () => {
    const theme = read<unknown>(key, null);
    if (theme === 'light' || theme === 'dark') apply(theme === 'dark');
  };

  apply(root.dataset.theme === 'dark');
  button.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    apply(dark);
    save(key, dark ? 'dark' : 'light');
  });
  watchStorage([key], refresh);
}
