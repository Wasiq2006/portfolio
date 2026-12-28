import { useMemo } from 'react';
import type { Project } from '@/data/projects';

const DAY_MS = 86_400_000;
const CELL = 4;
const GAP = 1;
const STEP = CELL + GAP;

interface PreviewCell {
  date: string;
  match: boolean;
  x: number;
  y: number;
}

const buildYearGrid = (year: number, dates: Set<string>) => {
  const jan1 = new Date(Date.UTC(year, 0, 1));
  const dec31 = new Date(Date.UTC(year, 11, 31));
  // Align the grid to Sunday-start weeks, matching the full Activity graph.
  const gridStart = new Date(jan1);
  gridStart.setUTCDate(gridStart.getUTCDate() - gridStart.getUTCDay());
  const gridEnd = new Date(dec31);
  gridEnd.setUTCDate(gridEnd.getUTCDate() + (6 - gridEnd.getUTCDay()));

  const weeks = Math.round((gridEnd.getTime() - gridStart.getTime() + DAY_MS) / (7 * DAY_MS));
  const cells: PreviewCell[] = [];
  let matched = 0;

  for (let day = 0; day < weeks * 7; day++) {
    const date = new Date(gridStart.getTime() + day * DAY_MS);
    if (date.getUTCFullYear() !== year) continue;
    const iso = date.toISOString().slice(0, 10);
    const match = dates.has(iso);
    if (match) matched++;
    cells.push({
      date: iso,
      match,
      x: Math.floor(day / 7) * STEP,
      y: date.getUTCDay() * STEP,
    });
  }

  return {
    cells,
    matched,
    width: weeks * STEP - GAP,
    height: 7 * STEP - GAP,
  };
};

interface ProjectActivityPreviewProps {
  project: Project;
}

/**
 * Compact year heatmap shown with the phone project deck, so swiping cards
 * updates a visible contribution view without scrolling down to Activity.
 */
const ProjectActivityPreview = ({ project }: ProjectActivityPreviewProps) => {
  const dates = useMemo(() => new Set(project.contributionDates ?? []), [project.contributionDates]);
  const year = useMemo(() => {
    if (dates.size === 0) return new Date().getFullYear();
    return Math.max(...[...dates].map((date) => Number(date.slice(0, 4))));
  }, [dates]);
  const grid = useMemo(() => buildYearGrid(year, dates), [year, dates]);

  const caption =
    grid.matched === 0
      ? '// no GitHub contribution days'
      : `// ${grid.matched} contribution ${grid.matched === 1 ? 'day' : 'days'} highlighted`;

  return (
    <div
      className="border-2 border-foreground/25 bg-card px-3 py-2.5"
      data-testid="project-activity-preview"
      data-project={project.id}
    >
      <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider">
        <span>Activity_</span>
        <span>{year}</span>
      </div>
      <svg
        viewBox={`0 0 ${grid.width} ${grid.height}`}
        className="mt-2 h-auto w-full"
        role="img"
        aria-label={`${project.title} contribution preview for ${year}: ${grid.matched} highlighted ${grid.matched === 1 ? 'day' : 'days'}`}
      >
        {grid.cells.map((cell) => (
          <rect
            key={cell.date}
            x={cell.x}
            y={cell.y}
            width={CELL}
            height={CELL}
            className={
              cell.match
                ? 'project-preview-cell project-preview-cell--match'
                : 'project-preview-cell'
            }
            data-date={cell.date}
            data-match={cell.match ? 'true' : undefined}
          />
        ))}
      </svg>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <p className="font-mono text-[10px] leading-snug text-foreground/75">{caption}</p>
        <a
          href="#activity"
          className="ml-auto shrink-0 whitespace-nowrap font-mono text-[10px] font-bold uppercase tracking-wider underline decoration-1 underline-offset-2 text-foreground/80 transition-colors hover:text-foreground"
        >
          Full graph <span aria-hidden="true">↓</span>
        </a>
      </div>
    </div>
  );
};

export default ProjectActivityPreview;
