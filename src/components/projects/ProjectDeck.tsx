import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from 'framer-motion';
import { playClick } from '@/hooks/useSoundEffects';
import type { Project } from '@/data/projects';
import { LatestWorkLabel, ProjectLinkButtons, ProjectTags } from './ProjectParts';
import ProjectActivityPreview from './ProjectActivityPreview';
import { getSwipeDirection } from './swipe';

type Direction = 'next' | 'prev';

/** How many cards are visible in the stack (top card + peeking ones). */
const VISIBLE_DEPTH = 3;
/** Thrown cards travel this many card widths, so they fully leave the screen. */
const FLY_DISTANCE = 1.3;
/** Dragging left past this many px brings the previous card in underneath. */
const PEEK_PREV_AT = 8;
const settle = { type: 'spring', stiffness: 380, damping: 34 } as const;

/**
 * Stack order (top first). Normally: active, next, next+1, ...
 * While the top card is dragged left, the previous card moves into second place,
 * so the card you're about to go back to is the one revealed underneath.
 */
const stackOrder = (active: number, total: number, peekPrev: boolean): number[] => {
  const order = Array.from({ length: total }, (_, k) => (active + k) % total);
  if (!peekPrev || total < 3) return order;
  const prev = order.pop()!;
  order.splice(1, 0, prev);
  return order;
};

/** Extra space under the active card for the peeking cards behind it. */
const STACK_PEEK_SPACE = 32;

interface DeckCardProps {
  project: Project;
  depth: number;
  reducedMotion: boolean;
  stackHeight: number | null;
  onTopHeight: (height: number) => void;
  onDragSide: (side: 'left' | 'right' | null) => void;
  onThrown: (dir: Direction) => void;
  registerThrow: (fn: ((dir: Direction) => Promise<void>) | null) => void;
}

const DeckCard = ({
  project,
  depth,
  reducedMotion,
  stackHeight,
  onTopHeight,
  onDragSide,
  onThrown,
  registerThrow,
}: DeckCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  // Pivot from the bottom edge, like a card held between fingers.
  const rotate = useTransform(x, [-320, 0, 320], [-16, 0, 16]);
  const fade = useMotionValue(1);
  const isTop = depth === 0;
  const wasTop = useRef(isTop);
  const width = () => cardRef.current?.offsetWidth || 320;

  // Shorter cards should not inherit the tallest card's height: report the active
  // card's natural height so the stack (and the pager/preview below it) hugs it.
  useLayoutEffect(() => {
    if (!isTop) return;
    const card = cardRef.current;
    if (!card) return;
    const measure = () => onTopHeight(card.offsetHeight);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(card);
    return () => observer.disconnect();
  }, [isTop, onTopHeight, project.id]);

  // A thrown card returns to the stack: reset its position (it's off-screen) and fade it in.
  useEffect(() => {
    if (wasTop.current && !isTop) {
      x.set(0);
      if (!reducedMotion) {
        fade.set(0);
        animate(fade, 1, { duration: 0.35, delay: 0.05 });
      }
    }
    wasTop.current = isTop;
  }, [isTop, reducedMotion, x, fade]);

  // Behind cards must not be reachable by keyboard.
  useEffect(() => {
    if (cardRef.current) cardRef.current.inert = !isTop;
  }, [isTop]);

  const throwCard = useCallback(
    async (dir: Direction, velocity = 0) => {
      if (!reducedMotion) {
        // Next flies off to the right, previous to the left (matches the swipe direction).
        const target = (dir === 'next' ? 1 : -1) * width() * FLY_DISTANCE;
        // Carry the finger's release speed into the throw, so it feels continuous.
        await animate(x, target, {
          type: 'spring',
          velocity,
          stiffness: 260,
          damping: 32,
          restDelta: 40,
          restSpeed: 400,
        });
      }
      onThrown(dir);
    },
    [reducedMotion, x, onThrown]
  );

  // Let the deck's arrow keys throw the top card the same way a swipe does.
  useEffect(() => {
    if (!isTop) return;
    registerThrow((dir) => throwCard(dir));
    return () => registerThrow(null);
  }, [isTop, registerThrow, throwCard]);

  const handleDrag = () => {
    const v = x.get();
    onDragSide(v > PEEK_PREV_AT ? 'right' : v < -PEEK_PREV_AT ? 'left' : null);
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const result = getSwipeDirection(info.offset.x, info.velocity.x, width());
    if (result) {
      throwCard(result, info.velocity.x);
    } else {
      onDragSide(null);
      animate(x, 0, { ...settle, velocity: info.velocity.x });
    }
  };

  const hidden = depth >= VISIBLE_DEPTH;

  return (
    // Outer layer: position in the stack. Inner layer: the drag.
    // The active card is in normal flow and sets the stack height; the cards
    // behind it are absolutely positioned and match that height.
    <motion.div
      className={`${
        isTop ? 'relative' : 'absolute inset-x-0 top-0 transition-[height] duration-300 ease-out'
      }`}
      style={{
        zIndex: 50 - depth,
        height: !isTop && stackHeight != null ? stackHeight : undefined,
      }}
      initial={false}
      animate={{
        scale: 1 - depth * 0.05,
        y: depth * 14,
        rotate: depth === 0 ? 0 : depth % 2 ? 2.5 : -2.5,
        opacity: hidden ? 0 : 1,
      }}
      transition={reducedMotion ? { duration: 0 } : settle}
      aria-hidden={!isTop}
    >
      <motion.div
        ref={cardRef}
        drag={isTop ? 'x' : false}
        dragMomentum={false}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        whileDrag={{ scale: 1.03 }}
        style={{ x, rotate, opacity: fade, transformOrigin: '50% 100%', touchAction: 'pan-y' }}
        className={`${
          isTop ? '' : 'h-full overflow-hidden'
        } relative border-4 border-foreground bg-card p-4 flex flex-col gap-3 rounded-none select-none ${isTop ? 'cursor-grab active:cursor-grabbing' : ''}`}
      >
        {project.featured && <LatestWorkLabel className="absolute -top-3 -right-2 rotate-6" />}
        <h3 className="text-xl font-black tracking-tighter leading-none">{project.title}</h3>
        <p className="line-clamp-4 text-[13px] font-light leading-snug text-foreground/80">
          {project.description}
        </p>
        <ProjectTags tags={project.tags} />
        <div className="mt-auto pt-3 border-t border-foreground/10">
          <ProjectLinkButtons project={project} />
        </div>
      </motion.div>
    </motion.div>
  );
};

interface ProjectDeckProps {
  projects: Project[];
  onProjectHover?: (projectId: string | null) => void;
}

/**
 * Phone layout: a looping stack of cards. Swipe right for the next project,
 * left to go back. Also driven by the dots and the arrow keys.
 */
const ProjectDeck = ({ projects, onProjectHover }: ProjectDeckProps) => {
  const total = projects.length;
  const [active, setActive] = useState(0);
  const [peekPrev, setPeekPrev] = useState(false);
  const reducedMotion = useReducedMotion() ?? false;
  const throwRef = useRef<((dir: Direction) => Promise<void>) | null>(null);
  const busy = useRef(false);
  const deckRef = useRef<HTMLDivElement>(null);
  const onProjectHoverRef = useRef(onProjectHover);
  const [inView, setInView] = useState(true);
  const [stackHeight, setStackHeight] = useState<number | null>(null);

  const handleTopHeight = useCallback((height: number) => {
    setStackHeight((current) => (current === height ? current : height));
  }, []);

  useEffect(() => {
    onProjectHoverRef.current = onProjectHover;
  }, [onProjectHover]);

  const canReportHighlight = onProjectHover != null;

  // Stop highlighting once the deck has mostly scrolled away, so the full
  // Activity graph below returns to its normal state.
  useEffect(() => {
    if (!canReportHighlight) return;
    const deck = deckRef.current;
    if (!deck || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= 0.5),
      { threshold: [0, 0.5, 1] }
    );
    observer.observe(deck);
    return () => observer.disconnect();
  }, [canReportHighlight]);

  // No hover on phones, so the visible deck's active card drives the highlight.
  const reportsHighlight = canReportHighlight && inView;
  useEffect(() => {
    if (!reportsHighlight) return;
    const project = projects[active];
    if (project) onProjectHoverRef.current?.(project.id);
  }, [active, projects, reportsHighlight]);

  // Clear the deck's highlight when it scrolls away, the desktop layout takes over, or it unmounts.
  useEffect(() => {
    if (!reportsHighlight) return;
    return () => onProjectHoverRef.current?.(null);
  }, [reportsHighlight]);

  const registerThrow = useCallback((fn: ((dir: Direction) => Promise<void>) | null) => {
    throwRef.current = fn;
  }, []);

  // Dragging left means "go back", so show the previous card underneath.
  const onDragSide = useCallback((side: 'left' | 'right' | null) => setPeekPrev(side === 'left'), []);

  const onThrown = useCallback(
    (dir: Direction) => {
      setPeekPrev(false);
      setActive((a) => (dir === 'next' ? (a + 1) % total : (a - 1 + total) % total));
    },
    [total]
  );

  const keyThrow = async (dir: Direction) => {
    if (busy.current) return;
    busy.current = true;
    playClick();
    if (dir === 'prev') setPeekPrev(true);
    await throwRef.current?.(dir);
    busy.current = false;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      keyThrow(e.key === 'ArrowRight' ? 'next' : 'prev');
    }
  };

  if (total === 0) return null;
  const order = stackOrder(active, total, peekPrev);

  return (
    <div
      ref={deckRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects"
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-foreground"
    >
      {/* The active card sets the stack height (smoothly animated) while the rest
          peek out behind it. `isolate` keeps the cards' z-indexes local to the deck,
          so they can never draw over page-level layers like the mobile menu curtain. */}
      <div
        data-testid="project-deck-stack"
        className="relative isolate pb-8 transition-[height] duration-300 ease-out"
        style={stackHeight != null ? { height: stackHeight + STACK_PEEK_SPACE } : undefined}
      >
        {projects.map((project, i) => (
          <DeckCard
            key={project.id}
            project={project}
            depth={order.indexOf(i)}
            reducedMotion={reducedMotion}
            stackHeight={stackHeight}
            onTopHeight={handleTopHeight}
            onDragSide={onDragSide}
            onThrown={onThrown}
            registerThrow={registerThrow}
          />
        ))}
      </div>

      <div className="flex flex-col items-center gap-1 mt-1">
        <div className="flex gap-2">
          {projects.map((project, i) => (
            <button
              key={project.id}
              type="button"
              onClick={() => {
                playClick();
                setPeekPrev(false);
                setActive(i);
              }}
              aria-label={`Show ${project.title}`}
              aria-current={i === active}
              className="p-2 -m-1"
            >
              <span
                className={`block w-2.5 h-2.5 border-2 border-foreground transition-colors ${i === active ? 'bg-foreground' : 'bg-transparent'}`}
              />
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] font-bold" aria-live="polite">
          {String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} · {projects[active].title}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/70">← Swipe →</span>
      </div>

      <div className="mt-3">
        <ProjectActivityPreview project={projects[active]} />
      </div>
    </div>
  );
};

export default ProjectDeck;
