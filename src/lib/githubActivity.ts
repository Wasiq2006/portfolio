/** Stagger the hover ripple across the calendar grid (~0–340ms). */
export const cellDelay = (date: string) => {
  const epochDay = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  const dayOfWeek = new Date(`${date}T00:00:00Z`).getUTCDay();
  // Calendar columns start on Sunday; epoch day 0 (Thu) needs +4 to align weeks.
  const week = Math.floor((epochDay + 4) / 7) % 53;
  return `${week * 6 + dayOfWeek * 2}ms`;
};

export const formatActivityDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

export const formatActivityTooltip = (activity: { count: number; date: string }) => {
  const contribution = activity.count === 1 ? 'contribution' : 'contributions';
  return `${activity.count} ${contribution} on ${formatActivityDate(activity.date)}`;
};

export type ActivityHighlightKind = 'project' | 'writing';

export interface ActivityHighlight {
  kind: ActivityHighlightKind;
  /** Dates (YYYY-MM-DD) whose cells should light up. */
  dates: string[];
  /** Project title or formatted write-up date shown in the caption. */
  label: string;
}

export interface ActivityDay {
  date: string;
  count: number;
  level: number;
}

export interface ActivityYearSummary {
  year: number;
  activities: ActivityDay[];
  total: number;
}

export const ACTIVITY_USERNAME = 'Wasiq2006';
export const GITHUB_PROFILE_URL = `https://github.com/${ACTIVITY_USERNAME}`;
export const ACTIVITY_API_URL = `https://github-contributions-api.jogruber.de/v4/${ACTIVITY_USERNAME}?y=all`;

/** Matches the ActivityCalendar props: 12px blocks with a 4px gap. */
export const ACTIVITY_BLOCK_STEP = 16;

const DAY_MS = 86_400_000;

export const sortActivities = (activities: ActivityDay[]) =>
  [...activities].sort((a, b) => a.date.localeCompare(b.date));

/** Group a continuous activity list into calendar years for totals and navigation. */
export const groupActivitiesByYear = (
  activities: ActivityDay[],
  totals: Record<string, number> = {}
): ActivityYearSummary[] => {
  const byYear = new Map<number, ActivityDay[]>();
  for (const activity of sortActivities(activities)) {
    const year = Number(activity.date.slice(0, 4));
    const list = byYear.get(year);
    if (list) {
      list.push(activity);
    } else {
      byYear.set(year, [activity]);
    }
  }
  return [...byYear.entries()]
    .sort(([a], [b]) => a - b)
    .map(([year, yearActivities]) => ({
      year,
      activities: yearActivities,
      total:
        totals[String(year)] ??
        yearActivities.reduce((sum, activity) => sum + activity.count, 0),
    }));
};

const calendarStartDate = (firstDate: string) => {
  const start = new Date(`${firstDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) return start;
  // ActivityCalendar pads the first partial week back to Sunday (weekStart = 0).
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());
  return start;
};

/** Determine the year at the center of the visible graph viewport. */
export const getActivityYearAtScroll = (
  scrollLeft: number,
  viewportWidth: number,
  firstDate: string,
  blockStep = ACTIVITY_BLOCK_STEP
): number | null => {
  if (viewportWidth <= 0) return null;
  const start = calendarStartDate(firstDate);
  if (Number.isNaN(start.getTime())) return null;

  const centerX = Math.max(0, scrollLeft + viewportWidth / 2);
  const weekIndex = Math.floor(centerX / blockStep);
  // Use the middle of the week so the year flips when months cross the center.
  const center = new Date(start.getTime() + (weekIndex * 7 + 3) * DAY_MS);
  return center.getUTCFullYear();
};

/** Scroll offset that brings a year's first week to the left edge (clamped). */
export const activityYearScrollLeft = (
  year: number,
  firstDate: string,
  blockStep = ACTIVITY_BLOCK_STEP,
  maxScroll = Number.POSITIVE_INFINITY
) => {
  const start = calendarStartDate(firstDate);
  if (Number.isNaN(start.getTime())) return 0;
  const days = Math.max(0, Math.round((Date.UTC(year, 0, 1) - start.getTime()) / DAY_MS));
  const left = Math.floor(days / 7) * blockStep;
  return Math.min(left, Math.max(0, maxScroll));
};
