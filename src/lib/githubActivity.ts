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

const ACTIVITY_RANGE_MS = 371 * 86_400_000;

/** Whether a date falls inside the rolling year shown by the contribution graph. */
export const isWithinActivityRange = (date: string, now = Date.now()) => {
  const time = Date.parse(`${date}T00:00:00Z`);
  return Number.isFinite(time) && time <= now + 86_400_000 && now - time <= ACTIVITY_RANGE_MS;
};
