import { render, screen } from '@testing-library/react';
import GithubGraph from '@/components/GithubGraph';
import { formatActivityTooltip } from '@/lib/githubActivity';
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
  it('marks the graph for hover effects and staggers cell animation delays', () => {
    const { container } = render(
      <ThemeProvider>
        <GithubGraph />
      </ThemeProvider>
    );

    expect(container.querySelector('.github-graph')).not.toBeNull();
    const cell = screen.getByTestId('calendar-cell');
    expect(cell.style.getPropertyValue('--gh-delay')).toMatch(/^\d+ms$/);
    expect(cell).toHaveStyle({ fill: '#737373' });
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

  it('highlights cells for the hovered project and dims the rest', () => {
    const { container } = render(
      <ThemeProvider>
        <GithubGraph
          highlightedDates={['2026-01-05']}
          highlightedProjectTitle="ZabCal"
        />
      </ThemeProvider>
    );

    expect(container.querySelector('.github-graph')).toHaveAttribute(
      'data-project-active',
      'true'
    );
    expect(screen.getByTestId('calendar-cell')).toHaveAttribute('data-project-match', 'true');
    expect(screen.getByText('// ZabCal contributions')).toBeInTheDocument();
  });

  it('leaves cells unmarked for dates outside the hovered project', () => {
    const { container } = render(
      <ThemeProvider>
        <GithubGraph highlightedDates={['2026-02-02']} highlightedProjectTitle="ZabCal" />
      </ThemeProvider>
    );

    expect(container.querySelector('.github-graph')).toHaveAttribute(
      'data-project-active',
      'true'
    );
    expect(screen.getByTestId('calendar-cell')).not.toHaveAttribute('data-project-match');
  });
});
