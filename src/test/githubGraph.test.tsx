import { render, screen } from '@testing-library/react';
import GithubGraph from '@/components/GithubGraph';
import ThemeProvider from '@/components/ThemeProvider';

vi.mock('react-github-calendar', () => ({
  GitHubCalendar: ({
    renderBlock,
  }: {
    renderBlock?: (
      block: React.ReactElement<{ style?: React.CSSProperties }>,
      activity: { date: string }
    ) => React.ReactElement;
  }) => {
    const block = <rect data-testid="calendar-cell" data-level="2" style={{ fill: '#737373' }} />;
    return (
      <svg>
        {renderBlock ? renderBlock(block, { date: '2026-01-05' }) : block}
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
});
