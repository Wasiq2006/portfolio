import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ArrowUpRight } from 'lucide-react';
import { playClick, playHover } from '@/hooks/useSoundEffects';
import { projectStatus, type Project } from '@/data/projects';
import { LatestWorkLabel, ProjectLinkButtons, ProjectTags } from './ProjectParts';

/** Wait this long before a hover opens a panel, so sweeping across rows doesn't flicker. */
const HOVER_OPEN_DELAY = 120;
/** Give the pointer time to cross from the row into the panel before collapsing. */
const HOVER_CLOSE_DELAY = 180;

interface OpenPanel {
  id: string;
  /** Clicked/keyboard-opened panels stay open after the pointer leaves. */
  pinned: boolean;
}

/**
 * Desktop layout: a studio-style project index. All rows start collapsed.
 * Hovering a row (mouse only) opens its panel after a short delay; leaving
 * collapses it again. Clicking pins/toggles a panel, and keyboard/touch users
 * use the button as a normal accordion control.
 */
interface ProjectIndexProps {
  projects: Project[];
  onProjectHover?: (projectId: string | null) => void;
}

const ProjectIndex = ({ projects, onProjectHover }: ProjectIndexProps) => {
  const [open, setOpen] = useState<OpenPanel | null>(null);
  const openRef = useRef<OpenPanel | null>(null);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);

  const commitOpen = (next: OpenPanel | null) => {
    openRef.current = next;
    setOpen(next);
  };

  const clearOpenTimer = () => {
    if (openTimer.current !== null) {
      window.clearTimeout(openTimer.current);
      openTimer.current = null;
    }
  };

  const clearCloseTimer = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  useEffect(
    () => () => {
      if (openTimer.current !== null) window.clearTimeout(openTimer.current);
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    },
    []
  );

  // Escape dismisses the open panel (required for hover-revealed content).
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !openRef.current) return;
      // Don't fight with the terminal dialog's own Escape handling.
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (openTimer.current !== null) window.clearTimeout(openTimer.current);
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
      openRef.current = null;
      setOpen(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handlePointerEnter = (id: string) => (e: ReactPointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== 'mouse') return;
    onProjectHover?.(id);
    clearCloseTimer();
    clearOpenTimer();
    if (openRef.current?.id === id) return;

    openTimer.current = window.setTimeout(() => {
      openTimer.current = null;
      if (openRef.current?.id === id) return;
      commitOpen({ id, pinned: false });
    }, HOVER_OPEN_DELAY);
  };

  const handlePointerLeave = (e: ReactPointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== 'mouse') return;
    onProjectHover?.(null);
    clearOpenTimer();
    clearCloseTimer();
    const current = openRef.current;
    if (!current || current.pinned) return;
    const id = current.id;

    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      const latest = openRef.current;
      if (!latest || latest.id !== id || latest.pinned) return;
      // Keep the panel open if keyboard focus moved into it.
      const panel = document.getElementById(`project-panel-${id}`);
      if (panel?.contains(document.activeElement)) return;
      commitOpen(null);
    }, HOVER_CLOSE_DELAY);
  };

  const handleToggle = (id: string) => {
    clearOpenTimer();
    clearCloseTimer();
    const current = openRef.current;

    if (current?.id === id) {
      if (current.pinned) {
        // Clicking a pinned panel closes it.
        commitOpen(null);
      } else {
        // Clicking a hover-opened panel pins it open.
        commitOpen({ id, pinned: true });
      }
      return;
    }

    commitOpen({ id, pinned: true });
  };

  return (
    <div>
      <ul className="border-t-4 border-foreground">
        {projects.map((project, i) => {
          const isOpen = open?.id === project.id;
          const panelId = `project-panel-${project.id}`;
          const number = String(i + 1).padStart(2, '0');

          return (
            <li
              key={project.id}
              className="border-b-2 border-foreground"
              onPointerEnter={handlePointerEnter(project.id)}
              onPointerLeave={handlePointerLeave}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onMouseEnter={playHover}
                  onFocus={() => onProjectHover?.(project.id)}
                  onBlur={(e) => {
                    const next = e.relatedTarget as Node | null;
                    if (!next || !e.currentTarget.closest('li')?.contains(next)) {
                      onProjectHover?.(null);
                    }
                  }}
                  onClick={() => {
                    playClick();
                    handleToggle(project.id);
                  }}
                  className="group w-full grid grid-cols-[3rem_minmax(0,1fr)_minmax(0,16rem)_7rem_2rem] lg:grid-cols-[4rem_minmax(0,1fr)_minmax(0,20rem)_8rem_2rem] items-center gap-4 py-6 text-left transition-colors duration-200 hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background focus-visible:outline-none px-2 -mx-2"
                >
                  <span className="font-mono text-sm text-current opacity-50">{number}</span>
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-2 min-w-0">
                    <span className="text-3xl lg:text-5xl font-black tracking-tighter leading-[0.95] break-words transition-transform duration-300 group-hover:translate-x-2">
                      {project.title}
                    </span>
                    {project.featured && <LatestWorkLabel className="shrink-0 group-hover:bg-background group-hover:text-foreground" />}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider opacity-60 truncate">
                    {project.tags.slice(0, 3).join(' · ')}
                  </span>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest opacity-80">
                    {projectStatus(project)}
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className={`w-6 h-6 justify-self-end transition-transform duration-300 ${isOpen ? 'rotate-90' : 'group-hover:rotate-45'}`}
                  />
                </button>
              </h3>

              {/* grid-rows 0fr -> 1fr animates to the content's natural height without measuring it */}
              <div
                id={panelId}
                role="region"
                aria-label={project.title}
                // Collapsed panels: links inside must not be reachable by Tab.
                ref={(el) => {
                  if (el) el.inert = !isOpen;
                }}
                className={`grid transition-[grid-template-rows] duration-500 [transition-timing-function:cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
              >
                <div className="overflow-hidden">
                  <div className="grid grid-cols-[3rem_minmax(0,1fr)] lg:grid-cols-[4rem_minmax(0,1fr)] gap-4 pb-8 pt-1">
                    <span aria-hidden />
                    <div className="space-y-6 max-w-3xl">
                      <p className="body-text">{project.description}</p>
                      <ProjectTags tags={project.tags} />
                      <ProjectLinkButtons project={project} />
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ProjectIndex;
