const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, motion.matches ? 0 : ms));
}
