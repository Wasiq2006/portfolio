import type Lenis from 'lenis';

let lenisInstance: Lenis | null = null;

/** Called by SmoothScroll so other components can drive the shared Lenis instance. */
export const setLenis = (lenis: Lenis | null) => {
  lenisInstance = lenis;
};

/**
 * Smooth-scroll to a target using Lenis when it is running, falling back to
 * native scrolling (e.g. in tests or before Lenis has mounted).
 */
export const scrollToTarget = (
  target: number | string | HTMLElement,
  options: { immediate?: boolean; force?: boolean } = {}
) => {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, options);
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: options.immediate ? 'auto' : 'smooth' });
    return;
  }

  const el =
    typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  el?.scrollIntoView({ behavior: options.immediate ? 'auto' : 'smooth' });
};
