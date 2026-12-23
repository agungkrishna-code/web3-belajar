import { save, storageKeys } from '../../lib/storage';
import { prepareContents } from './contents';
import { fragmentTarget, watchInitialHash } from './fragments';
import { initMobileNav } from './mobile';
import { initQuickBar } from './quickbar';

export { initHashLanding } from './fragments';

export interface Chapter {
  link: HTMLAnchorElement;
  section: HTMLElement;
}

export function initNavigation(): void {
  initMobileNav();
  const chapters: Chapter[] = [];
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a.nav-link[href^="#"]')) {
    const section = fragmentTarget(link.hash);
    if (section) chapters.push({ link, section });
  }
  if (!chapters.length) return;

  watchInitialHash();
  const header = document.querySelector<HTMLElement>('.site-header');
  const toc = document.getElementById('toc-nav');
  const tocHidden = window.matchMedia('(max-width: 1240px), print');
  const markQuickBar = initQuickBar(chapters);
  const namespace = document.documentElement.dataset.module || 'web3';
  let updateContents: ReturnType<typeof prepareContents> | undefined;
  let active = -1;

  const update = () => {
    const height = header?.offsetHeight ?? 0;
    const current = Math.max(
      0,
      chapters.findLastIndex(({ section }) => section.getBoundingClientRect().top <= height + 92),
    );
    const chapter = chapters[current];
    if (!chapter) return;
    const { link, section } = chapter;
    if (toc && active !== current) updateContents = prepareContents(toc, section);
    if (!tocHidden.matches) updateContents?.(height + 80);
    if (active === current) return;

    chapters[active]?.link.removeAttribute('aria-current');
    link.setAttribute('aria-current', 'true');
    active = current;
    markQuickBar?.(current);
    if (section.dataset.track === 'true') {
      save(storageKeys.last, { module: namespace, id: section.id });
    }
  };

  let scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      update();
    });
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  tocHidden.addEventListener('change', schedule);
  update();
}
