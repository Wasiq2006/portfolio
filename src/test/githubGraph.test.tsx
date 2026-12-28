import { render, screen } from '@testing-library/react';
import GithubGraph from '@/components/GithubGraph';
import { cellDelay, formatActivityTooltip, isWithinActivityRange } from '@/lib/githubActivity';
import ThemeProvider from '@/components/ThemeProvider';

vi.mock('react-github-calendar', () => ({
  GitHubCalendar: ({
    renderBlock,
    tooltips,
  }: {
    renderBlock?: (
      block: React.ReactElement<{ style?: React.CSSProperties }>,
      activity: { date: string }
    ) => React.ReactElement;
    tooltips?: {
      activity: { text: (activity: { count: number; date: string }) => string };
    };
  }) => {
    const block = <rect data-testid="calendar-cell" data-level="2" style={{ fill: '#737373' }} />;
    const tooltipText = tooltips?.activity.text({ count: 3, date: '2026-01-05' });
    const rendered = renderBlock ? renderBlock(block, { date: '2026-01-05' }) : block;
    return (
      <svg>
        <desc data-testid="calendar-tooltip">{tooltipText}</desc>
        {rendered}
      </svg>
    );
  },
}));

describe('GithubGraph', () => {
  it('labels the graph as Activity and staggers cell animation delays', () => {
    const { container } = render(
      <ThemeProvider>
        <GithubGraph />
      </ThemeProvider>
    );

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Activity_');
    expect(container.querySelector('.github-graph')).not.toBeNull();
    const cell = screen.getByTestId('calendar-cell');
    expect(cell.style.getPropertyValue('--gh-delay')).toMatch(/^\d+ms$/);
    expect(cell).toHaveStyle({ fill: '#737373' });
  });

  it('stagger the ripple column by column from Sunday to Saturday', () => {
    const sunday = parseInt(cellDelay('2026-01-04'), 10);
    const saturday = parseInt(cellDelay('2026-01-10'), 10);
    const nextSunday = parseInt(cellDelay('2026-01-11'), 10);

    expect(saturday - sunday).toBe(12);
    expect(nextSunday - sunday).toBe(6);
  });

  it('shows the contribution count and date in the cell tooltip', () => {
    render(
      <ThemeProvider>
        <GithubGraph />
      </ThemeProvider>
    );

    expect(screen.getByTestId('calendar-tooltip')).toHaveTextContent(
      '3 contributions on Jan 5, 2026'
    );
  });

  it('uses singular wording for a single contribution', () => {
    expect(formatActivityTooltip({ count: 1, date: '2026-01-05' })).toBe(
      '1 contribution on Jan 5, 2026'
    );
  });

  it('checks whether a write-up date falls inside the graph year', () => {
    const now = Date.parse('2026-12-29T00:00:00Z');

    expect(isWithinActivityRange('2026-08-18', now)).toBe(true);
    expect(isWithinActivityRange('2024-03-23', now)).toBe(false);
  });

  it('highlights cells for the hovered project in green and dims the rest', () => {
    const { container } = render(
      <ThemeProvider>
        <GithubGraph
          highlight={{ kind: 'project', dates: ['2026-01-05'], label: 'ZabCal' }}
        />
      </ThemeProvider>
    );

    const graph = container.querySelector('.github-graph');
    expect(graph).toHaveAttribute('data-highlight-active', 'true');
    expect(graph).toHaveAttribute('data-highlight-kind', 'project');
    expect(screen.getByTestId('calendar-cell')).toHaveAttribute('data-highlight-match', 'true');
    expect(screen.getByText('// ZabCal contributions')).toBeInTheDocument();
  });

  it('highlights the write-up date with its own kind and caption', () => {
    const { container } = render(
      <ThemeProvider>
        <GithubGraph
          highlight={{ kind: 'writing', dates: ['2026-01-05'], label: 'Jan 5, 2026' }}
        />
      </ThemeProvider>
    );

    const graph = container.querySelector('.github-graph');
    expect(graph).toHaveAttribute('data-highlight-kind', 'writing');
    expect(screen.getByTestId('calendar-cell')).toHaveAttribute('data-highlight-match', 'true');
    expect(screen.getByText('// write-up · Jan 5, 2026')).toBeInTheDocument();
  });

  it('leaves cells unmarked for dates outside the highlighted range', () => {
    const { container } = render(
      <ThemeProvider>
        <GithubGraph
          highlight={{ kind: 'project', dates: ['2026-02-02'], label: 'ZabCal' }}
        />
      </ThemeProvider>
    );

    expect(container.querySelector('.github-graph')).toHaveAttribute(
      'data-highlight-active',
      'true'
    );
    expect(screen.getByTestId('calendar-cell')).not.toHaveAttribute('data-highlight-match');
  });
});
