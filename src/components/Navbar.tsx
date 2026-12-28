import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { playClick, playHover } from '@/hooks/useSoundEffects';
import SoundToggle from './SoundToggle';
import ThemeToggle from './ThemeToggle';
import MenuButton from './MenuButton';
import NavMark from './NavMark';

const links = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Education', href: '#education' },
  { label: 'Writing', href: '#blog' },
  { label: 'Contact', href: '#contact' },
];

/** Same curve as the loading screen's wipe, so both curtains feel like one system. */
const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const;
const CURTAIN_SECONDS = 0.6;

/** Ask SmoothScroll to pause/resume Lenis, and stop native scrolling underneath. */
const lockPageScroll = (locked: boolean) => {
  document.documentElement.style.overflow = locked ? 'hidden' : '';
  window.dispatchEvent(new CustomEvent('scroll-lock', { detail: locked }));
};

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const reducedMotion = useReducedMotion() ?? false;

  // While the menu is open: freeze the page behind it, close on Escape,
  // and close if the screen grows into the desktop layout.
  useEffect(() => {
    if (!open) return;
    lockPageScroll(true);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onDesktop = () => desktop.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onDesktop);
    return () => {
      lockPageScroll(false);
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onDesktop);
    };
  }, [open]);

  const curtain = reducedMotion ? { duration: 0 } : { duration: CURTAIN_SECONDS, ease: CURTAIN_EASE };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-[60] bg-background/80 backdrop-blur-sm border-b border-foreground/10">
        <div className="max-w-6xl mx-auto px-6 h-14 lg:h-16 flex items-center justify-between">
          {/* Dot-matrix wordmark */}
          <a
            href="#about"
            onClick={playClick}
            onMouseEnter={playHover}
            className="nav-logo hidden lg:inline-flex items-center text-foreground transition-opacity duration-200 hover:opacity-80"
            aria-label="Wasiq Mansoor — back to top"
          >
            <NavMark />
          </a>

          {/* Desktop Navbar */}
          <div className="hidden lg:flex items-center gap-7 xl:gap-9">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="nav-link py-1 active:opacity-50 transition-opacity"
                onClick={playClick}
                onMouseEnter={playHover}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop Toggles */}
          <div className="hidden lg:flex items-center gap-3">
            <ThemeToggle />
            <SoundToggle />
          </div>

          {/* Mobile Header (ω menu button left, toggles right) */}
          <div className="lg:hidden flex justify-between w-full items-center">
            <MenuButton open={open} onToggle={() => setOpen(!open)} controls="mobile-nav-menu" />
            <div className="flex items-center gap-2 pr-14 [&>button]:min-h-11 [&>button]:min-w-11">
              <ThemeToggle />
              <SoundToggle />
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile menu: a full-screen curtain that drops down from the top and rises back up.
          Rendered outside <nav> because the nav's backdrop-filter would trap a fixed child
          inside the 52px bar. Layering: floating buttons (terminal, scroll-to-top) z-50 < this curtain
          z-[55] < nav z-[60], so the curtain hides them while the nav buttons stay on top. */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            id="mobile-nav-menu"
            role="navigation"
            aria-label="Site sections"
            className="lg:hidden fixed inset-0 z-[55] bg-background flex flex-col items-center justify-start pt-20 pb-8 gap-4 overflow-y-auto sm:gap-6"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={curtain}
          >
            <a className="nav-link py-3" href="#main-content" onClick={() => setOpen(false)}>Home</a>
            {links.map((link, i) => (
              <motion.a
                key={link.href}
                href={link.href}
                className="nav-link py-2.5 text-base tracking-[0.3em] active:scale-95 transition-transform"
                onClick={() => {
                  playClick();
                  setOpen(false);
                }}
                onMouseEnter={playHover}
                // Links follow the curtain in, one after another, then leave quickly with it.
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0, transition: reducedMotion ? { duration: 0 } : { delay: 0.25 + i * 0.04, duration: 0.35 } }}
                exit={{ opacity: 0, transition: { duration: reducedMotion ? 0 : 0.15 } }}
              >
                {link.label}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
