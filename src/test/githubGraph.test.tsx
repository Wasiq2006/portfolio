import { Fragment } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import GithubGraph from '@/components/GithubGraph';
import ThemeProvider from '@/components/ThemeProvider';
import {
  activityYearScrollLeft,
  cellDelay,
  formatActivityTooltip,
  getActivityYearAtScroll,
  groupActivitiesByYear,
  type ActivityDay,
  type ActivityHighlight,
} from '@/lib/githubActivity';

vi.mock('react-activity-calendar', () => ({
  ActivityCalendar: ({
    data,
    renderBlock,
    tooltips,
    theme,
    colorScheme,
  }: {
    data: ActivityDay[];
    renderBlock?: (
      block: React.ReactElement<{ style?: React.CSSProperties }>,
      activity: ActivityDay
    ) => React.ReactElement;
    tooltips?: {
      activity?: { text: (activity: ActivityDay) => string };
    };
    theme: { light: string[]; dark: string[] };
    colorScheme: 'light' | 'dark';
  }) => {
    const tooltipActivity = data.find((entry) => entry.date === '2026-01-05') ?? data[0];
    return (
      <svg>
        <desc data-testid="calendar-tooltip">{tooltips?.activity?.text(tooltipActivity)}</desc>
        {data.map((activity) => {
          const block = (
            <rect
              data-testid={`calendar-cell-${activity.date}`}
              data-date={activity.date}
              data-level={activity.level}
              style={{
                fill: colorScheme === 'dark' ? theme.dark[0] : theme.light[0],
              }}
            />
          );
          const rendered = renderBlock ? renderBlock(block, activity) : block;
          return <Fragment key={activity.date}>{rendered}</Fragment>;
        })}
      </svg>
    );
  },
}));

const ACTIVITY_RESPONSE = {
  total: { '2024': 1, '2025': 149, '2026': 432 },
  contributions: [
    { date: '2026-01-05', count: 3, level: 2 },
    { date: '2025-12-30', count: 1, level: 1 },
    { date: '2024-03-23', count: 1, level: 1 },
    { date: '2026-04-01', count: 0, level: 0 },
  ] satisfies ActivityDay[],
};

const renderGraph = (highlight?: ActivityHighlight) =>
  render(
    <ThemeProvider>
      <GithubGraph highlight={highlight} />
    </ThemeProvider>
  );

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ACTIVITY_RESPONSE,
    })
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('GithubGraph', () => {
  it('labels the graph as Activity with the latest year, legend and View GitHub link', async () => {
    const { container } = renderGraph();

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Activity_');
    expect(await screen.findByText('2026')).toBeInTheDocument();
    expect(screen.getByText('432 contributions in 2026')).toBeInTheDocument();

    const cell = screen.getByTestId('calendar-cell-2026-01-05');
    expect(cell.style.getPropertyValue('--gh-delay')).toMatch(/^\d+ms$/);
    expect(cell).toHaveStyle({ fill: '#1D1D1D' });

    const legend = container.querySelector('.react-activity-calendar__legend-colors');
    expect(legend?.querySelectorAll('svg')).toHaveLength(5);

    const link = screen.getByRole('link', { name: /view github/i });
    expect(link).toHaveAttribute('href', 'https://github.com/Wasiq2006');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('stagger the ripple column by column from Sunday to Saturday', () => {
    const sunday = parseInt(cellDelay('2026-01-04'), 10);
    const saturday = parseInt(cellDelay('2026-01-10'), 10);
    const nextSunday = parseInt(cellDelay('2026-01-11'), 10);

    expect(saturday - sunday).toBe(12);
    expect(nextSunday - sunday).toBe(6);
  });

  it('shows the contribution count and date in the cell tooltip', async () => {
    renderGraph();

    expect(await screen.findByTestId('calendar-tooltip')).toHaveTextContent(
      '3 contributions on Jan 5, 2026'
    );
  });

  it('uses singular wording for a single contribution', () => {
    expect(formatActivityTooltip({ count: 1, date: '2026-01-05' })).toBe(
      '1 contribution on Jan 5, 2026'
    );
  });

  it('moves between years with the previous and next controls', async () => {
    renderGraph();
    await screen.findByText('2026');

    const previous = screen.getByRole('button', { name: 'Previous year' });
    const next = screen.getByRole('button', { name: 'Next year' });
    expect(next).toBeDisabled();

    fireEvent.click(previous);
    expect(screen.getByText('2025')).toBeInTheDocument();
    expect(screen.getByText('149 contributions in 2025')).toBeInTheDocument();

    fireEvent.click(previous);
    expect(screen.getByText('2024')).toBeInTheDocument();
    expect(screen.getByText('1 contribution in 2024')).toBeInTheDocument();
    expect(previous).toBeDisabled();

    fireEvent.click(next);
    expect(screen.getByText('2025')).toBeInTheDocument();
  });

  it('highlights cells for the hovered project in green and dims the rest', async () => {
    const { container } = renderGraph({
      kind: 'project',
      dates: ['2026-01-05'],
      label: 'ZabCal',
    });
    await screen.findByText('2026');

    const graph = container.querySelector('.github-graph');
    expect(graph).toHaveAttribute('data-highlight-active', 'true');
    expect(graph).toHaveAttribute('data-highlight-kind', 'project');
    expect(screen.getByTestId('calendar-cell-2026-01-05')).toHaveAttribute(
      'data-highlight-match',
      'true'
    );
    expect(screen.getByTestId('calendar-cell-2025-12-30')).not.toHaveAttribute(
      'data-highlight-match'
    );
    expect(screen.getByText('// ZabCal contributions')).toBeInTheDocument();
  });

  it('highlights older write-up dates in the multi-year graph', async () => {
    const { container } = renderGraph({
      kind: 'writing',
      dates: ['2024-03-23'],
      label: 'Mar 23, 2024',
    });
    await screen.findByText('2026');

    const graph = container.querySelector('.github-graph');
    expect(graph).toHaveAttribute('data-highlight-kind', 'writing');
    expect(screen.getByTestId('calendar-cell-2024-03-23')).toHaveAttribute(
      'data-highlight-match',
      'true'
    );
    expect(screen.getByText('// write-up · Mar 23, 2024')).toBeInTheDocument();
  });

  it('shows a tapped cell count and date in the caption, and clears it on a second tap', async () => {
    const { container } = renderGraph();
    await screen.findByText('2026');
    const caption = () => container.querySelector('.activity-footer > span');

    const cell = screen.getByTestId('calendar-cell-2026-01-05');
    fireEvent.click(cell);
    expect(caption()).toHaveTextContent('3 contributions on Jan 5, 2026');
    expect(cell).toHaveAttribute('data-selected', 'true');

    fireEvent.click(cell);
    expect(caption()).toHaveTextContent('432 contributions in 2026');
    expect(cell).not.toHaveAttribute('data-selected');
  });

  it('clears a tapped cell caption when moving to another year', async () => {
    const { container } = renderGraph();
    await screen.findByText('2026');
    const caption = () => container.querySelector('.activity-footer > span');

    fireEvent.click(screen.getByTestId('calendar-cell-2026-01-05'));
    expect(caption()).toHaveTextContent('3 contributions on Jan 5, 2026');

    fireEvent.click(screen.getByRole('button', { name: 'Previous year' }));
    expect(caption()).toHaveTextContent('149 contributions in 2025');
  });

  it('does not change level 0 cells when selected', async () => {
    const { container } = renderGraph();
    await screen.findByText('2026');
    const caption = () => container.querySelector('.activity-footer > span');

    const zero = screen.getByTestId('calendar-cell-2026-04-01');
    fireEvent.click(zero);
    expect(caption()).toHaveTextContent('0 contributions on Apr 1, 2026');
    expect(zero).not.toHaveAttribute('data-selected');
  });

  it('ignores highlight dates that are not in the loaded activity data', async () => {
    const { container } = renderGraph({
      kind: 'writing',
      dates: ['2019-01-05'],
      label: 'Jan 5, 2019',
    });
    await screen.findByText('2026');

    const graph = container.querySelector('.github-graph');
    expect(graph).not.toHaveAttribute('data-highlight-active');
    expect(container.querySelector('[data-highlight-match]')).toBeNull();
    expect(screen.getByText('432 contributions in 2026')).toBeInTheDocument();
  });
});

describe('activity graph helpers', () => {
  it('groups sorted activity by year with totals', () => {
    const summaries = groupActivitiesByYear(ACTIVITY_RESPONSE.contributions, ACTIVITY_RESPONSE.total);

    expect(summaries.map((summary) => summary.year)).toEqual([2024, 2025, 2026]);
    expect(summaries.map((summary) => summary.total)).toEqual([1, 149, 432]);
    expect(summaries[2].activities[0].date).toBe('2026-01-05');
  });

  it('derives the visible year from the center of the scrolled graph', () => {
    expect(getActivityYearAtScroll(0, 1000, '2024-01-01', 16)).toBe(2024);
    expect(getActivityYearAtScroll(832, 1000, '2024-01-01', 16)).toBe(2025);
    expect(getActivityYearAtScroll(1700, 1000, '2024-01-01', 16)).toBe(2026);
  });

  it('calculates clamped scroll offsets for each year', () => {
    expect(activityYearScrollLeft(2024, '2024-01-01', 16, 2000)).toBe(0);
    expect(activityYearScrollLeft(2025, '2024-01-01', 16, 2000)).toBe(832);
    expect(activityYearScrollLeft(2026, '2024-01-01', 16, 1400)).toBe(1400);
  });
});
