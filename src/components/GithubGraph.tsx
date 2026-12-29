import { cloneElement, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityCalendar } from 'react-activity-calendar';
import 'react-activity-calendar/tooltips.css';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import {
  ACTIVITY_API_URL,
  ACTIVITY_BLOCK_STEP,
  GITHUB_PROFILE_URL,
  activityYearScrollLeft,
  cellDelay,
  formatActivityTooltip,
  getActivityYearAtScroll,
  groupActivitiesByYear,
  sortActivities,
  type ActivityDay,
  type ActivityHighlight,
  type ActivityYearSummary,
} from '@/lib/githubActivity';

const LIGHT_THEME = ['#e5e5e5', '#a3a3a3', '#737373', '#404040', '#171717'];
const DARK_THEME = ['#1D1D1D', '#343434', '#4F4F4F', '#666666', '#7B7B7B'];

const BLOCK_SIZE = 12;
const BLOCK_MARGIN = 4;

interface GithubGraphProps {
  highlight?: ActivityHighlight;
}

interface ActivityApiResponse {
  total?: Record<string, number>;
  contributions?: ActivityDay[];
}

const nearestYear = (years: number[], target: number) =>
  years.reduce((best, year) =>
    Math.abs(year - target) < Math.abs(best - target) ? year : best
  );

const GithubGraph = ({ highlight }: GithubGraphProps) => {
  const { theme } = useTheme();
  const colorScheme = theme === 'midnight-indigo' ? 'dark' : 'light';
  const palette = colorScheme === 'dark' ? DARK_THEME : LIGHT_THEME;

  const [activities, setActivities] = useState<ActivityDay[] | null>(null);
  const [yearSummaries, setYearSummaries] = useState<ActivityYearSummary[]>([]);
  const [visibleYear, setVisibleYear] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [error, setError] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const didDragRef = useRef(false);
  const dragRef = useRef<{ pointerId: number; startX: number; startScrollLeft: number } | null>(
    null
  );
  const suppressScrollSync = useRef(false);
  const releaseTimer = useRef<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(ACTIVITY_API_URL, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Failed to load GitHub activity');
        return response.json() as Promise<ActivityApiResponse>;
      })
      .then((json) => {
        const sorted = sortActivities(json.contributions ?? []);
        if (!sorted.length) throw new Error('No GitHub activity found');
        const summaries = groupActivitiesByYear(sorted, json.total);
        setActivities(sorted);
        setYearSummaries(summaries);
        setVisibleYear(summaries[summaries.length - 1].year);
      })
      .catch((err: unknown) => {
        if ((err as Error).name !== 'AbortError') setError(true);
      });

    return () => {
      controller.abort();
      if (releaseTimer.current != null) window.clearTimeout(releaseTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!activities?.length || !yearSummaries.length) return;
    const scroller = scrollRef.current;
    if (!scroller) return;

    const years = yearSummaries.map((item) => item.year);
    const firstDate = activities[0].date;

    const syncVisibleYear = () => {
      if (suppressScrollSync.current) return;
      const computed = getActivityYearAtScroll(
        scroller.scrollLeft,
        scroller.clientWidth,
        firstDate,
        ACTIVITY_BLOCK_STEP
      );
      if (computed == null) return;
      const nextYear = nearestYear(years, computed);
      setVisibleYear(nextYear);
      setSelectedDate((date) =>
        date && Number(date.slice(0, 4)) !== nextYear ? null : date
      );
    };

    // Open on the latest activity so narrow screens still show the most recent months.
    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    scroller.scrollLeft = maxScroll;
    syncVisibleYear();

    scroller.addEventListener('scroll', syncVisibleYear, { passive: true });
    window.addEventListener('resize', syncVisibleYear);
    return () => {
      scroller.removeEventListener('scroll', syncVisibleYear);
      window.removeEventListener('resize', syncVisibleYear);
    };
  }, [activities, yearSummaries]);

  const matchDates = useMemo(() => {
    const available = new Set((activities ?? []).map((activity) => activity.date));
    return new Set((highlight?.dates ?? []).filter((date) => available.has(date)));
  }, [activities, highlight?.dates]);
  const hasHighlight = matchDates.size > 0;

  const highlightCaption =
    hasHighlight && highlight
      ? highlight.kind === 'writing'
        ? `// write-up · ${highlight.label}`
        : `// ${highlight.label} contributions`
      : null;

  const selectedActivity = useMemo(
    () => (selectedDate ? activities?.find((activity) => activity.date === selectedDate) ?? null : null),
    [activities, selectedDate]
  );

  const visibleTotal =
    visibleYear != null
      ? (yearSummaries.find((item) => item.year === visibleYear)?.total ?? 0)
      : 0;
  const statusText =
    highlightCaption ??
    (selectedActivity ? formatActivityTooltip(selectedActivity) : null) ??
    (visibleYear != null
      ? `${visibleTotal} ${visibleTotal === 1 ? 'contribution' : 'contributions'} in ${visibleYear}`
      : '');

  const selectActivity = (activity: ActivityDay) => {
    if (didDragRef.current) return;
    setSelectedDate((current) => (current === activity.date ? null : activity.date));
  };

  const visibleYearIndex =
    visibleYear != null ? yearSummaries.findIndex((item) => item.year === visibleYear) : -1;
  const previousYear =
    visibleYearIndex > 0 ? yearSummaries[visibleYearIndex - 1].year : null;
  const nextYear =
    visibleYearIndex >= 0 && visibleYearIndex < yearSummaries.length - 1
      ? yearSummaries[visibleYearIndex + 1].year
      : null;

  const scrollToYear = (year: number) => {
    const scroller = scrollRef.current;
    const firstDate = activities?.[0]?.date;
    if (!scroller || !firstDate) return;

    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const target = activityYearScrollLeft(
      year,
      firstDate,
      ACTIVITY_BLOCK_STEP,
      maxScroll
    );
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    setVisibleYear(year);
    setSelectedDate(null);
    suppressScrollSync.current = true;
    if (typeof scroller.scrollTo === 'function') {
      scroller.scrollTo({ left: target, behavior: reduceMotion ? 'auto' : 'smooth' });
    } else {
      scroller.scrollLeft = target;
    }

    if (releaseTimer.current != null) window.clearTimeout(releaseTimer.current);
    releaseTimer.current = window.setTimeout(
      () => {
        suppressScrollSync.current = false;
        const computed = getActivityYearAtScroll(
          scroller.scrollLeft,
          scroller.clientWidth,
          firstDate,
          ACTIVITY_BLOCK_STEP
        );
        if (computed != null) {
          setVisibleYear(
            nearestYear(
              yearSummaries.map((item) => item.year),
              computed
            )
          );
        }
      },
      reduceMotion ? 0 : 450
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    didDragRef.current = false;
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const scroller = scrollRef.current;
    // Leave native scrollbar dragging to the browser.
    if (!scroller || e.target === scroller) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startScrollLeft: scroller.scrollLeft,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const scroller = scrollRef.current;
    if (!scroller) return;
    const delta = e.clientX - drag.startX;
    if (Math.abs(delta) < 2 && scroller.scrollLeft === drag.startScrollLeft) return;
    didDragRef.current = true;
    e.preventDefault();
    scroller.scrollLeft = drag.startScrollLeft - delta;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div className="border-4 border-foreground p-4 bg-card text-foreground hover:shadow-[8px_8px_0px_0px_currentColor] transition-all duration-300">
      <div className="flex items-center justify-between gap-4 mb-4 border-b-2 border-foreground pb-2">
        <h3 className="font-mono text-xl font-bold uppercase tracking-tighter">Activity_</h3>
        {visibleYear != null && (
          <div className="flex items-center gap-1 font-mono">
            <button
              type="button"
              aria-label="Previous year"
              disabled={previousYear == null}
              onClick={() => previousYear != null && scrollToYear(previousYear)}
              className="flex h-8 w-8 items-center justify-center border-2 border-transparent transition-colors hover:border-foreground disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:border-transparent"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
            </button>
            <span
              aria-live="polite"
              className="min-w-[3.5ch] text-center text-lg font-bold tracking-tight"
            >
              {visibleYear}
            </span>
            <button
              type="button"
              aria-label="Next year"
              disabled={nextYear == null}
              onClick={() => nextYear != null && scrollToYear(nextYear)}
              className="flex h-8 w-8 items-center justify-center border-2 border-transparent transition-colors hover:border-foreground disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:border-transparent"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </div>
        )}
      </div>

      {error ? (
        <p className="font-mono text-xs text-foreground/75">// could not load GitHub activity</p>
      ) : !activities ? (
        <div className="min-h-[180px]" aria-hidden="true" />
      ) : (
        <>
          <p
            className="mb-1 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-foreground/70 md:hidden"
            aria-hidden="true"
          >
            ← Swipe months · tap a day →
          </p>
          <div
            ref={scrollRef}
            role="region"
            aria-label="GitHub contributions by year"
            tabIndex={0}
            className="github-graph cursor-grab select-none overflow-x-auto pb-2 pr-1 active:cursor-grabbing [content-visibility:auto] [contain-intrinsic-size:auto_160px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
            data-highlight-active={hasHighlight ? 'true' : undefined}
            data-highlight-kind={hasHighlight ? highlight?.kind : undefined}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={endDrag}
          >
            <ActivityCalendar
              data={activities}
              colorScheme={colorScheme}
              style={{ fontFamily: 'monospace' }}
              theme={{ light: [...LIGHT_THEME], dark: [...DARK_THEME] }}
              blockSize={BLOCK_SIZE}
              blockMargin={BLOCK_MARGIN}
              fontSize={12}
              showTotalCount={false}
              showColorLegend={false}
              tooltips={{
                activity: {
                  text: formatActivityTooltip,
                },
              }}
              renderBlock={(block, activity) =>
                cloneElement(block, {
                  style: {
                    ...block.props.style,
                    '--gh-delay': cellDelay(activity.date),
                  } as React.CSSProperties,
                  onClick: () => selectActivity(activity),
                  'data-highlight-match': matchDates.has(activity.date)
                    ? 'true'
                    : undefined,
                  'data-selected':
                    selectedDate === activity.date && activity.level > 0 ? 'true' : undefined,
                } as React.SVGProps<SVGRectElement>)
              }
            />
          </div>

          <div className="activity-footer mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-foreground/75">
            <span aria-live="polite">{statusText}</span>
            <div className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-2">
              <div
                className="react-activity-calendar__legend-colors flex items-center gap-[3px]"
                aria-label="Contribution intensity legend"
              >
                <span className="mr-1">Less</span>
                {palette.map((color) => (
                  <svg key={color} width={BLOCK_SIZE} height={BLOCK_SIZE} aria-hidden="true">
                    <rect
                      width={BLOCK_SIZE}
                      height={BLOCK_SIZE}
                      rx={2}
                      ry={2}
                      fill={color}
                      style={{
                        stroke:
                          colorScheme === 'dark'
                            ? 'rgba(255, 255, 255, 0.04)'
                            : 'rgba(0, 0, 0, 0.08)',
                      }}
                    />
                  </svg>
                ))}
                <span className="ml-1">More</span>
              </div>
              <a
                href={GITHUB_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-1 underline-offset-4 transition-colors hover:text-foreground"
              >
                View GitHub <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default GithubGraph;
