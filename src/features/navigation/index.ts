import { save, storageKeys } from '../../lib/storage';
import { renderContents } from './contents';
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
  const markQuickBar = initQuickBar(chapters);
  const namespace = document.documentElement.dataset.module || 'web3';
  let markHeading: ReturnType<typeof renderContents> | undefined;
  let active = -1;

  const update = () => {
    const height = header?.offsetHeight ?? 0;
    const current = Math.max(
      0,
      chapters.findLastIndex(({ section }) => section.getBoundingClientRect().top <= height + 92),
    );
    if (active !== current) {
      const chapter = chapters[current];
      if (!chapter) return;
      const { link, section } = chapter;
      chapters[active]?.link.removeAttribute('aria-current');
      link.setAttribute('aria-current', 'true');
      active = current;
      markQuickBar?.(current);
      if (section.dataset.track === 'true') {
        save(storageKeys.last, { module: namespace, id: section.id });
      }
      if (toc) markHeading = renderContents(toc, section);
    }
    markHeading?.(height + 80);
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
  update();
}
