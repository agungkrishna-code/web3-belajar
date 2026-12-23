import { focusChapter } from './fragments';

function createCloseButton(sidebar: HTMLElement): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'icon-btn sidebar-close';
  button.id = 'sidebar-close';
  button.setAttribute('aria-label', 'Tutup daftar bab');
  button.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="1.6"></path></svg>';
  sidebar.prepend(button);
  return button;
}

export function initMobileNav(): void {
  const sidebar = document.getElementById('sidebar');
  const toggle = document.getElementById('menu-toggle');
  if (!sidebar || !toggle) return;
  const closeButton =
    sidebar.querySelector<HTMLButtonElement>('#sidebar-close') ?? createCloseButton(sidebar);
  const mobile = window.matchMedia('(max-width: 980px)');
  const isOpen = () => document.body.dataset.navOpen === 'true';

  const setOpen = (open: boolean, focus = true) => {
    document.body.dataset.navOpen = String(open);
    toggle.setAttribute('aria-expanded', String(open));
    sidebar.inert = mobile.matches && !open;
    if (focus) (open ? closeButton : toggle).focus();
  };
  sidebar.inert = mobile.matches && !isOpen();
  mobile.addEventListener('change', () => setOpen(false, false));
  toggle.addEventListener('click', () => setOpen(!isOpen()));
  closeButton.addEventListener('click', () => setOpen(false));
  document.querySelector('[data-close-nav]')?.addEventListener('click', () => setOpen(false));
  sidebar.addEventListener('click', (event) => {
    if (!mobile.matches || !(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    setOpen(false, false);
    focusChapter(link.hash);
  });
  sidebar.addEventListener('keydown', (event) => {
    if (!mobile.matches || !isOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key !== 'Tab') return;
    const controls = sidebar.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
    const visible = Array.from(controls).filter((element) => element.offsetParent !== null);
    const first = visible[0];
    const last = visible.at(-1);
    if (first && last && document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
}
