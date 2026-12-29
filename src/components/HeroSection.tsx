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
import { getVisitorIp } from '@/lib/visitorIp';
import XIcon from '@/components/icons/XIcon';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  github: Github,
  linkedin: Linkedin,
  x: XIcon,
  instagram: InstagramIcon,
  blog: BookOpen,
  email: Mail,
};

const VisitorGreeting = () => {
  const [address, setAddress] = useState('');
  const [count, setCount] = useState(0);
  const greeting = `Hello, ${address}`;

  useEffect(() => {
    let active = true;
    getVisitorIp().then((ip) => {
      if (active) setAddress(ip ?? 'there');
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (count >= greeting.length) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) {
      setCount(greeting.length);
      return;
    }
    const delay = count === 6 ? 180 : count < 7 ? 75 : 48;
    const timer = window.setTimeout(() => setCount(count + 1), delay);
    return () => window.clearTimeout(timer);
  }, [count, greeting.length]);

  return (
    <p className="mt-8 sm:mt-10 px-4 font-mono text-xs sm:text-sm font-bold text-foreground">
      <span className="sr-only">{greeting}</span>
      <span aria-hidden="true" className="inline-block max-w-full text-left whitespace-pre-wrap [overflow-wrap:anywhere]">
        <span className="text-foreground/70">&gt; </span>
        <span>{greeting.slice(0, count)}</span>
        <span className="visitor-cursor">_</span>
        <span className="invisible select-none">{greeting.slice(count)}</span>
      </span>
    </p>
  );
};

const HeroSection = () => {
  const { theme } = useTheme();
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
    <section className="min-h-[100svh] md:min-h-screen flex flex-col justify-center items-center relative px-6 overflow-hidden pb-12 bg-background">
      {/* Matrix rain canvas background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-0 pointer-events-none opacity-20 md:opacity-40"
        aria-hidden="true"
      />

      <div className="text-center relative z-10 pt-24 md:pt-20 max-w-4xl mx-auto">
        <h1
          aria-label="Wasiq Mansoor."
          className="max-md:!text-[clamp(44px,14vw,72px)] heading-brutal leading-[0.9] sm:leading-[0.85] tracking-tight px-2"
          style={{ fontSize: 'clamp(36px, 11vw, 140px)' }}
        >
          <span className="block">Wasiq</span>
          <span className="block text-foreground/75 md:text-foreground/20">Mansoor.</span>
        </h1>

        {/* Tagline */}
        <div className="flex justify-center mt-8">
          <span
            onMouseEnter={playHover}
            className="px-3 py-1 font-mono text-xs border-2 border-foreground/60 bg-card/60 backdrop-blur-sm text-foreground/90 font-bold tracking-wider hover:bg-foreground hover:text-background transition-all duration-300 cursor-default rounded-none shadow-sm"
          >
            ML Security Engineer
          </span>
        </div>

        {/* Social links */}
        <div className="flex gap-3 md:gap-4 justify-center mt-7 md:mt-10">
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

        <VisitorGreeting />
      </div>

      <a href="#about" aria-label="Scroll to About" className="absolute bottom-1 left-1/2 -translate-x-1/2 z-10 p-3">
        <ChevronDown className="w-5 h-5 text-foreground/70 animate-bounce motion-reduce:animate-none" />
      </a>
    </section>
  );
};

export default HeroSection;
