import { useEffect, useRef, useState } from 'react';
import OmegaMark from './OmegaMark';
import { omegaDotSize } from './omegaSize';

interface LoadingAnimationProps {
  onComplete?: () => void;
}

/** Never hold the page longer than this waiting for fonts/images (ms). */
const MAX_WAIT_MS = 1000;
/** Total intro beat before the curtain wipes up. */
const INTRO_MS = 420;
/** Duration of the wipe-up exit. */
const EXIT_MS = 380;

/** Resolves when web fonts and the window `load` event are done (capped). */
const pageReady = (): Promise<void> => {
  const fonts = document.fonts?.ready ?? Promise.resolve();
  const loaded =
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }));
  const cap = new Promise<void>((resolve) => setTimeout(resolve, MAX_WAIT_MS));
  return Promise.race([Promise.all([fonts, loaded]).then(() => undefined), cap]);
};

/**
 * Loading screen: a dot-matrix ω (omega) lights up on a faint LED grid, pulses
 * once, then the screen wipes up as soon as the page is ready (~1 s total).
 * Any click, key, scroll or touch skips straight to the exit.
 */
export const LoadingAnimation = ({ onComplete }: LoadingAnimationProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  // Size the ω from the current viewport and re-fit live on resize / rotation.
  const [dot, setDot] = useState(() => omegaDotSize(window.innerWidth, window.innerHeight));

  useEffect(() => {
    const fit = () => setDot(omegaDotSize(window.innerWidth, window.innerHeight));
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', fit);
    return () => {
      window.removeEventListener('resize', fit);
      window.removeEventListener('orientationchange', fit);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let finished = false;
    let cancelled = false;
    let exiting = false;
    let introTimer: number | undefined;
    const animations: Animation[] = [];

    const finish = () => {
      if (finished) return;
      finished = true;
      window.dispatchEvent(new Event('loading-animation-complete'));
      onComplete?.();
    };

    const cancelAnims = () => {
      animations.forEach((a) => {
        try {
          a.cancel();
        } catch {
          // Animation already finished or was detached.
        }
      });
      animations.length = 0;
    };

    const ready = pageReady();
    const lit = [...container.querySelectorAll<HTMLElement>('.omega-dot--lit')];
    const unlit = [...container.querySelectorAll<HTMLElement>('.omega-dot--unlit')];
    const mark = container.querySelector<HTMLElement>('.omega-mark');
    const canAnimate = typeof container.animate === 'function';

    const exit = () => {
      if (exiting || cancelled) return;
      exiting = true;
      cancelAnims();

      // Ensure the full ω is visible as the curtain wipes up.
      lit.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'scale(1)';
      });

      if (!canAnimate) {
        finish();
        return;
      }
      const wipe = container.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }],
        { duration: EXIT_MS, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', fill: 'forwards' }
      );
      animations.push(wipe);
      wipe.onfinish = finish;
    };

    // Reduced motion: show the ω still, then fade out (no wipe, no light-up).
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ready.then(() => {
        if (cancelled) return;
        if (!canAnimate) {
          finish();
          return;
        }
        const fade = container.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 200,
          fill: 'forwards',
        });
        animations.push(fade);
        fade.onfinish = finish;
      });
      return () => {
        cancelled = true;
        cancelAnims();
      };
    }

    // Intro: grid fades in, ω dots light up in random order, then one pulse.
    if (canAnimate) {
      unlit.forEach((el) => {
        animations.push(
          el.animate([{ opacity: 0 }, { opacity: 0.12 }], {
            duration: 120,
            easing: 'ease-out',
            fill: 'both',
          })
        );
      });
      lit.forEach((el) => {
        animations.push(
          el.animate(
            [
              { opacity: 0, transform: 'scale(0.4)' },
              { opacity: 1, transform: 'scale(1)' },
            ],
            {
              duration: 180,
              delay: Math.random() * 200,
              easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
              fill: 'both',
            }
          )
        );
      });
      if (mark) {
        animations.push(
          mark.animate(
            [
              { transform: 'scale(1)' },
              { transform: 'scale(1.03)' },
              { transform: 'scale(1)' },
            ],
            {
              duration: 180,
              delay: 260,
              easing: 'ease-in-out',
              fill: 'both',
            }
          )
        );
      }
    }

    const introDone = new Promise<void>((resolve) => {
      introTimer = window.setTimeout(resolve, canAnimate ? INTRO_MS : 0);
    });
    Promise.all([introDone, ready]).then(() => {
      if (!cancelled) exit();
    });

    // Let impatient visitors skip.
    const skip = () => exit();
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
    events.forEach((e) => window.addEventListener(e, skip, { passive: true, once: true }));

    return () => {
      cancelled = true;
      if (introTimer !== undefined) window.clearTimeout(introTimer);
      cancelAnims();
      events.forEach((e) => window.removeEventListener(e, skip));
    };
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[100] bg-background text-foreground flex items-center justify-center select-none"
    >
      <OmegaMark dotSize={`${dot}px`} className="omega-mark" />
    </div>
  );
};

export default LoadingAnimation;
