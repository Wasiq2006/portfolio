/** Stagger the hover ripple across the calendar grid (~0–500ms). */
export const cellDelay = (date: string) => {
  const epochDay = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  const dayOfWeek = new Date(`${date}T00:00:00Z`).getUTCDay();
  const week = Math.floor(epochDay / 7) % 53;
  return `${week * 9 + dayOfWeek * 4}ms`;
};

const formatActivityDate = (date: string) => {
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
