import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { playClick, playHover } from '@/hooks/useSoundEffects';
import {
  Github,
  Linkedin,
  Mail,
  ChevronDown,
  InstagramIcon,
  BookOpen,
} from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { SOCIAL_LINKS } from '@/data/constants';
import XIcon from '@/components/icons/XIcon';
import Magnetic from './Magnetic';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  github: Github,
  linkedin: Linkedin,
  x: XIcon,
  instagram: InstagramIcon,
  blog: BookOpen,
  email: Mail,
};

const HeroSection = () => {
  const { theme } = useTheme();
  const [resumeNotice, setResumeNotice] = useState(false);
  // Read by the canvas loop, so a theme change never restarts the animation.
  const themeRef = useRef(theme);
  const clearCanvasRef = useRef<() => void>();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // On theme change, wipe the old-coloured trails but keep the drops falling.
  // Layout effect so it lands inside the view-transition update, before the
  // new-theme snapshot is taken.
  useLayoutEffect(() => {
    themeRef.current = theme;
    clearCanvasRef.current?.();
  }, [theme]);

  // High-Contrast Theme-Adaptive Matrix Rain Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const fontSize = 14;
    let columns = Math.floor(width / fontSize);
    let drops: number[] = Array(columns).fill(0).map(() => Math.floor(Math.random() * -50));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);

      columns = Math.floor(width / fontSize);
      drops = Array(columns).fill(0).map(() => Math.floor(Math.random() * -50));
    };

    resize();
    window.addEventListener('resize', resize);
    clearCanvasRef.current = () => ctx.clearRect(0, 0, width, height);

    const chars = '01{}[];:/*#=+-<>_$%&@ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

    let lastFrameTime = 0;
    const frameInterval = 45; // ~22fps matrix speed
    let animationId: number | null = null;
    let running = false;
    let onScreen = true;

    const stop = () => {
      running = false;
      if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
    };

    const start = () => {
      if (running || document.hidden || !onScreen) return;
      running = true;
      animationId = requestAnimationFrame(draw);
    };

    const draw = (timestamp: number) => {
      if (!running) return;
      animationId = requestAnimationFrame(draw);

      if (timestamp - lastFrameTime < frameInterval) return;
      // Hold still during the theme reveal so the browser only moves the
      // circular clip instead of repainting the page every frame.
      if (document.documentElement.classList.contains('theme-switching')) return;
      lastFrameTime = timestamp;
      const isMidnight = themeRef.current === 'midnight-indigo';

      // Background trail clear
      ctx.fillStyle = isMidnight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(245, 245, 245, 0.08)';
      ctx.fillRect(0, 0, width, height);
      ctx.font = `600 ${fontSize}px "Courier New", monospace`;

      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        if (y > 0) {
          // Leading character (darker & crisp)
          if (isMidnight) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.shadowColor = 'rgba(255, 255, 255, 0.75)';
            ctx.shadowBlur = 3;
          } else {
            ctx.fillStyle = 'rgba(30, 41, 59, 0.7)';
            ctx.shadowColor = 'transparent';
            ctx.shadowBlur = 0;
          }
          ctx.fillText(char, x, y);

          // Trail characters (dimmer & subtle)
          const trailChar = chars[Math.floor(Math.random() * chars.length)];
          if (isMidnight) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.shadowBlur = 0;
          } else {
            ctx.fillStyle = 'rgba(51, 65, 85, 0.45)';
            ctx.shadowBlur = 0;
          }
          ctx.fillText(trailChar, x, y - fontSize);
        }

        if (y > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    // Only animate while the hero is on screen and the tab is visible.
    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            if (onScreen) start();
            else stop();
          })
        : null;
    observer?.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    start();
    return () => {
      stop();
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', resize);
      clearCanvasRef.current = undefined;
    };
  }, []);

  return (
    <section className="min-h-screen flex flex-col justify-center items-center relative px-6 overflow-hidden pb-12 bg-background">
      {/* Matrix rain canvas background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-0 pointer-events-none opacity-40"
        aria-hidden="true"
      />

      <div className="text-center relative z-10 pt-24 md:pt-20 max-w-4xl mx-auto">
        <h1
          aria-label="Wasiq Mansoor."
          className="heading-brutal leading-[0.9] sm:leading-[0.85] tracking-tight px-2"
          style={{ fontSize: 'clamp(36px, 11vw, 140px)' }}
        >
          <span className="block">Wasiq</span>
          <span className="block text-foreground/20">Mansoor.</span>
        </h1>

        <p className="mt-7 font-mono text-[11px] sm:text-sm uppercase tracking-[0.18em] sm:tracking-[0.22em] text-foreground/70">
          Cybersecurity &amp; AI student{' '}
          <span aria-hidden="true" className="mx-1.5 text-foreground/30">
            ·
          </span>{' '}
          Linux &amp; open source
        </p>

        {/* Domain tags */}
        <div className="flex flex-wrap gap-2 justify-center mt-8 max-w-md mx-auto">
          {['Cyber Security', 'Artificial Intelligence', 'Linux'].map((tech) => (
            <span
              key={tech}
              onMouseEnter={playHover}
              className="px-3 py-1 font-mono text-xs border-2 border-foreground/40 bg-card/60 backdrop-blur-sm text-foreground/90 font-bold tracking-wider hover:bg-foreground hover:text-background transition-all duration-300 cursor-default rounded-none shadow-sm"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Social links */}
        <div className="flex gap-4 justify-center mt-10">
          {SOCIAL_LINKS.map((link) => {
            const Icon = ICON_MAP[link.id];
            if (!Icon) return null;
            const external = link.href.startsWith('http');
            return (
              <a
                key={link.id}
                href={link.href}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                aria-label={link.label}
                onClick={playClick}
                onMouseEnter={playHover}
                className="inline-flex items-center justify-center p-3 border-2 border-foreground bg-card text-foreground transition-colors duration-200 hover:bg-foreground hover:text-background rounded-none"
              >
                <Icon className="w-5 h-5" />
              </a>
            );
          })}
        </div>

        {/* Resume button follows the pointer and reports that the new resume is not ready yet. */}
        <div className="mt-8 sm:mt-10 flex flex-col items-center">
          <Magnetic strength={0.15}>
            <button
              type="button"
              aria-describedby={resumeNotice ? 'resume-not-available' : undefined}
              onClick={() => {
                playClick();
                setResumeNotice(true);
              }}
              onMouseEnter={(e) => {
                playHover();
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
              }}
              className="group relative inline-flex items-center gap-2 px-6 py-3.5 sm:px-8 sm:py-4 border-2 border-foreground bg-foreground text-background text-xs sm:text-sm font-bold tracking-[0.15em] sm:tracking-[0.2em] uppercase transition-all duration-300 hover:bg-card hover:text-foreground rounded-none"
              style={{ boxShadow: '6px 6px 0px 0px currentColor' }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.boxShadow = '6px 6px 0px 0px currentColor';
              }}
            >
              <span>Download Resume</span>
              <span className="w-2 h-2 border-r-2 border-b-2 border-current rotate-45 -translate-y-[1px] group-hover:translate-y-[1px] transition-transform duration-300" />
            </button>
          </Magnetic>
          <p
            id="resume-not-available"
            role="status"
            className={`mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-foreground/70 transition-opacity duration-200 ${
              resumeNotice ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {resumeNotice ? 'Resume not available' : '\u00A0'}
          </p>
        </div>
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10" aria-hidden="true">
        <ChevronDown className="w-5 h-5 text-foreground/60 animate-bounce motion-reduce:animate-none" />
      </div>
    </section>
  );
};

export default HeroSection;
