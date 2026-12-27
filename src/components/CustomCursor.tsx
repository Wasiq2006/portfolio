import { useState, useEffect } from 'react';

const CURSOR_QUERY = '(hover: hover) and (pointer: fine) and (min-width: 768px)';

const CustomCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Only replace the native cursor when the custom one can actually render:
    // fine pointer, desktop width (it has `hidden md:block`) and motion allowed.
    const finePointer = window.matchMedia?.(CURSOR_QUERY).matches ?? false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');

    let raf = 0;
    let latest = { x: 0, y: 0 };

    const onMouseMove = (e: MouseEvent) => {
      latest = { x: e.clientX, y: e.clientY };
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setPosition(latest);
        setIsVisible(true);
      });
    };

    const onMouseDown = () => setIsClicking(true);
    const onMouseUp = () => setIsClicking(false);

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      setIsHovering(Boolean(target?.closest?.('a, button, [role="button"]')));
    };

    const onMouseLeave = () => setIsVisible(false);
    const onMouseEnter = () => setIsVisible(true);

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mouseover', onMouseOver, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mouseover', onMouseOver);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed top-0 left-0 pointer-events-none z-[9999] transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
      }}
    >
      {/* Outer Square */}
      <div
        className={`absolute -translate-x-1/2 -translate-y-1/2 border-2 border-foreground bg-background transition-all duration-200 ease-out rounded-none ${
          isHovering ? 'w-10 h-10 rotate-45 bg-foreground' : 'w-6 h-6 rotate-0'
        } ${isClicking ? 'scale-75' : 'scale-100'}`}
        style={{
          boxShadow: isHovering ? 'none' : '4px 4px 0px 0px currentColor',
        }}
      />

      {/* Inner Dot/X */}
      <div
        className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-200 ${
          isHovering ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="w-1 h-1 bg-foreground rounded-none" />
      </div>

      {/* Hover "Plus" sign inside when hovering */}
      <div
        className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-200 ${
          isHovering ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
        }`}
      >
        <div className="w-4 h-[2px] bg-foreground absolute -translate-x-1/2 -translate-y-1/2" />
        <div className="h-4 w-[2px] bg-foreground absolute -translate-x-1/2 -translate-y-1/2" />
      </div>
    </div>
  );
};

export default CustomCursor;
