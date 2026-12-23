export function fragmentTarget(hash: string): HTMLElement | null {
  if (!hash.startsWith('#') || hash.length < 2) return null;
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch (error) {
    if (error instanceof URIError) return null;
    throw error;
  }
}

export function focusChapter(hash: string): void {
  const heading = fragmentTarget(hash)?.querySelector<HTMLElement>('h1, h2');
  if (!heading) return;
  if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1;
  window.setTimeout(() => heading.focus({ preventScroll: true }), 0);
}

let landing: { hash: string; controller: AbortController } | undefined;

export function watchInitialHash(): void {
  if (landing) return;
  const controller = new AbortController();
  landing = { hash: window.location.hash, controller };
  if (!landing.hash) return;

  // The reader can move while the lab module is still downloading.
  const cancel = () => controller.abort();
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange', 'pagehide']) {
    window.addEventListener(type, cancel, { signal: controller.signal, passive: true, capture: true });
  }
}

export function initHashLanding(): void {
  watchInitialHash();
  if (!landing?.hash) return;
  const { hash, controller } = landing;
  const { signal } = controller;
  if (signal.aborted) return;
  const target = fragmentTarget(hash);
  if (!target || window.location.hash !== hash) {
    controller.abort();
    return;
  }

  let alignedY: number | undefined;
  const align = () => {
    if (signal.aborted || window.location.hash !== hash || !target.isConnected) return;
    if (alignedY !== undefined && Math.abs(window.scrollY - alignedY) > 2) return;
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 92;
    const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top - padding);
    if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior: 'instant' });
    alignedY = window.scrollY;
  };

  window.requestAnimationFrame(align);
  const settle = () => {
    if (signal.aborted) return;
    window.setTimeout(() => {
      align();
      controller.abort();
    }, 120);
  };
  const loaded = () => {
    if (document.fonts?.ready) void document.fonts.ready.then(settle, settle);
    else settle();
  };
  if (document.readyState === 'complete') loaded();
  else window.addEventListener('load', loaded, { once: true, signal });
}
