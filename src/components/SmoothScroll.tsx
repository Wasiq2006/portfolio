import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { currentNavigationType, initialScroll } from '@/lib/initialScroll';
import { setLenis } from '@/lib/scroll';

interface SmoothScrollProps {
  children: React.ReactNode;
}

const SCROLL_KEY = 'portfolio_scroll_pos';

const readSavedScroll = () => {
  try {
    return sessionStorage.getItem(SCROLL_KEY);
  } catch {
    return null;
  }
};

const saveScroll = (value: string) => {
  try {
    sessionStorage.setItem(SCROLL_KEY, value);
  } catch {
    // Storage can be blocked (private mode); scroll restoration just won't persist.
  }
};

const clearSavedScroll = () => {
  try {
    sessionStorage.removeItem(SCROLL_KEY);
  } catch {
    // Ignore blocked storage.
  }
};

export const SmoothScroll = ({ children }: SmoothScrollProps) => {
  const { pathname, hash } = useLocation();
  const lenisRef = useRef<Lenis | null>(null);
  const prevPathname = useRef(pathname);
  const firstRouteRun = useRef(true);

  useEffect(() => {
    // Disable automatic browser scroll restoration to control it explicitly
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;
    setLenis(lenis);

    // Save scroll position on scroll when on main page (throttled to one write per frame).
    let saveRaf = 0;
    const handleScroll = () => {
      if (saveRaf) return;
      saveRaf = requestAnimationFrame(() => {
        saveRaf = 0;
        if (window.location.pathname === '/') {
          saveScroll(String(window.scrollY));
        }
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // In-page anchor links (navbar, terminal, footer, skip link): route through
    // Lenis instead of letting the browser jump natively.
    const handleAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
      if (!url.hash) return;

      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;

      event.preventDefault();
      if (window.location.hash !== url.hash) {
        window.history.pushState(window.history.state, '', url.hash);
      }
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      lenis.scrollTo(target, { immediate: reduced });
    };
    document.addEventListener('click', handleAnchorClick);

    // Decide once, at load, where the page should start (see initialScroll for the rules).
    const start = initialScroll(
      currentNavigationType(),
      window.location.hash,
      readSavedScroll()
    );
    if (start.kind === 'top') {
      // A reload starts over: forget the old position and drop a leftover #hash
      // (e.g. from clicking a navbar link) so the next reload starts at the top too.
      clearSavedScroll();
      if (window.location.hash) {
        window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      }
    }

    const restoreSavedScroll = () => {
      if (window.location.pathname !== '/') return;
      if (start.kind === 'position') {
        lenis.scrollTo(start.y, { immediate: true });
      } else if (start.kind === 'hash') {
        const target = document.querySelector(start.hash);
        if (target) lenis.scrollTo(target as HTMLElement, { immediate: true });
      } else {
        lenis.scrollTo(0, { immediate: true });
      }
    };

    // Restore scroll position after loading animation completes
    const handleLoadingComplete = () => {
      restoreSavedScroll();
    };
    window.addEventListener('loading-animation-complete', handleLoadingComplete);

    // The mobile menu freezes the page behind it while open.
    const handleScrollLock = (e: Event) => {
      if ((e as CustomEvent<boolean>).detail) lenis.stop();
      else lenis.start();
    };
    window.addEventListener('scroll-lock', handleScrollLock);
    // Also attempt restoration immediately if loading screen is not active
    restoreSavedScroll();

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(saveRaf);
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('loading-animation-complete', handleLoadingComplete);
      window.removeEventListener('scroll-lock', handleScrollLock);
      document.removeEventListener('click', handleAnchorClick);
      setLenis(null);
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);

  // Handle route changes and same-page hash navigation.
  useEffect(() => {
    const lenis = lenisRef.current;
    const hashTarget = hash
      ? document.getElementById(decodeURIComponent(hash.slice(1)))
      : null;

    if (firstRouteRun.current) {
      firstRouteRun.current = false;
      return;
    }

    if (prevPathname.current !== pathname) {
      prevPathname.current = pathname;
      if (pathname !== '/') {
        clearSavedScroll();
      }
      if (lenis) {
        lenis.scrollTo(hashTarget ?? 0, { immediate: true });
      } else if (hashTarget) {
        hashTarget.scrollIntoView();
      } else {
        window.scrollTo(0, 0);
      }
      return;
    }

    // Same page, hash changed (browser back/forward or a link we didn't intercept).
    if (hashTarget && lenis) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      lenis.scrollTo(hashTarget, { immediate: reduced });
    }
  }, [pathname, hash]);

  return <>{children}</>;
};

export default SmoothScroll;
