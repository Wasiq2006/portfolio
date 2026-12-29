import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProjectIndex from '@/components/projects/ProjectIndex';
import ProjectDeck from '@/components/projects/ProjectDeck';
import ProjectsSection from '@/components/ProjectsSection';
import { PROJECTS, projectStatus } from '@/data/projects';

vi.mock('@/hooks/useSoundEffects', () => ({ playClick: vi.fn(), playHover: vi.fn() }));
// Skip fly-out animations so state changes are immediate in tests.
vi.mock('framer-motion', async (importOriginal) => ({
  ...(await importOriginal<typeof import('framer-motion')>()),
  useReducedMotion: () => true,
}));

const withRouter = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('projects data', () => {
  it('derives a status from the links each project has', () => {
    expect(PROJECTS.map(projectStatus)).toEqual([
      'Open source',
      'Open source',
      'Open source',
      'Live',
      'Write-up',
    ]);
  });

  it('has unique ids and exactly one featured project', () => {
    expect(new Set(PROJECTS.map((p) => p.id)).size).toBe(PROJECTS.length);
    expect(PROJECTS.filter((p) => p.featured)).toHaveLength(1);
  });

  it('provides contribution dates for GitHub-backed projects', () => {
    const dux = PROJECTS.find((p) => p.id === 'dux-agent-usage');
    const zabcal = PROJECTS.find((p) => p.id === 'zabcal');

    expect(dux?.contributionDates).toContain('2026-11-13');
    expect(zabcal?.contributionDates?.length).toBeGreaterThan(5);
    for (const date of zabcal?.contributionDates ?? []) {
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe('ProjectIndex (desktop)', () => {
  const headers = () => screen.getAllByRole('button').filter((button) => button.getAttribute('aria-controls')?.startsWith('project-panel-'));

  it('starts with all projects collapsed and toggles one row at a time on click', () => {
    withRouter(<ProjectIndex projects={PROJECTS} />);
    const [first, second] = headers();

    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(second).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(second);
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(second).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(second);
    expect(second).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens on mouse hover after an intent delay and auto-collapses on leave', () => {
    vi.useFakeTimers();
    try {
      withRouter(<ProjectIndex projects={PROJECTS} />);
      const [first, second] = headers();
      const secondRow = second.closest('li')!;

      fireEvent.pointerOver(secondRow, { pointerType: 'mouse', relatedTarget: null });
      act(() => vi.advanceTimersByTime(100));
      expect(second).toHaveAttribute('aria-expanded', 'false');

      act(() => vi.advanceTimersByTime(30));
      expect(second).toHaveAttribute('aria-expanded', 'true');
      expect(first).toHaveAttribute('aria-expanded', 'false');

      fireEvent.pointerOut(secondRow, { pointerType: 'mouse', relatedTarget: null });
      act(() => vi.advanceTimersByTime(200));
      expect(second).toHaveAttribute('aria-expanded', 'false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('ignores touch hover, pins on click, and closes on Escape', () => {
    vi.useFakeTimers();
    try {
      withRouter(<ProjectIndex projects={PROJECTS} />);
      const [, second] = headers();
      const secondRow = second.closest('li')!;

      fireEvent.pointerOver(secondRow, { pointerType: 'touch', relatedTarget: null });
      act(() => vi.advanceTimersByTime(150));
      expect(second).toHaveAttribute('aria-expanded', 'false');

      fireEvent.pointerOver(secondRow, { pointerType: 'mouse', relatedTarget: null });
      act(() => vi.advanceTimersByTime(130));
      expect(second).toHaveAttribute('aria-expanded', 'true');

      fireEvent.click(second);
      fireEvent.pointerOut(secondRow, { pointerType: 'mouse', relatedTarget: null });
      act(() => vi.advanceTimersByTime(300));
      expect(second).toHaveAttribute('aria-expanded', 'true');

      fireEvent.keyDown(window, { key: 'Escape' });
      expect(second).toHaveAttribute('aria-expanded', 'false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('reports the hovered project id so the graph can highlight its days', () => {
    const onProjectHover = vi.fn();
    withRouter(<ProjectIndex projects={PROJECTS} onProjectHover={onProjectHover} />);
    const [, second] = headers();
    const secondRow = second.closest('li')!;

    fireEvent.pointerOver(secondRow, { pointerType: 'mouse', relatedTarget: null });
    expect(onProjectHover).toHaveBeenLastCalledWith('shehri-ai');

    fireEvent.pointerOut(secondRow, { pointerType: 'mouse', relatedTarget: null });
    expect(onProjectHover).toHaveBeenLastCalledWith(null);
  });

  it('shows only the buttons a project has links for', () => {
    withRouter(<ProjectIndex projects={PROJECTS} />);
    const blogPanel = document.getElementById('project-panel-android-home-server')!;
    expect(within(blogPanel).getByRole('link', { name: /read write-up/i })).toHaveAttribute(
      'href',
      '/blog/android-home-server'
    );
    expect(within(blogPanel).queryByRole('link', { name: /source/i })).toBeNull();
  });
});

describe('ProjectDeck (phone)', () => {
  const topTitle = () => screen.getByText(/^\d\d \/ \d\d · /).textContent;

  it('keeps details optional and resets them when switching projects', async () => {
    withRouter(<ProjectDeck projects={PROJECTS} />);
    for (const project of PROJECTS) {
      fireEvent.click(screen.getByRole('button', { name: 'Show ' + project.title }));
      const toggle = screen.getByRole('button', { name: 'Read more about ' + project.title });
      expect(screen.queryByText(project.problem)).toBeNull();
      fireEvent.click(toggle);
      await waitFor(() => expect(screen.getByText(project.problem)).toBeVisible());
      expect(screen.getByText(project.approach)).toBeVisible();
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      fireEvent.click(toggle);
      expect(screen.queryByText(project.approach)).toBeNull();
      fireEvent.click(toggle);
    }
    fireEvent.click(screen.getByRole('button', { name: 'Show Dux Agent Usage' }));
    expect(screen.queryByText(PROJECTS[0].problem)).toBeNull();
  });

  it('has no arrow buttons, only dots', () => {
    withRouter(<ProjectDeck projects={PROJECTS} />);
    expect(screen.queryByRole('button', { name: /next project|previous project/i })).toBeNull();
    expect(screen.getAllByRole('button', { name: /^Show / })).toHaveLength(PROJECTS.length);
  });

  it('loops in both directions with the arrow keys', async () => {
    withRouter(<ProjectDeck projects={PROJECTS} />);
    const deck = screen.getByRole('region', { name: 'Projects' });
    const press = async (key: string) => {
      fireEvent.keyDown(deck, { key });
      await flush();
    };

    expect(topTitle()).toBe('01 / 05 · Dux Agent Usage');
    await press('ArrowLeft'); // back from the first card wraps to the last
    expect(topTitle()).toBe('05 / 05 · Android Based Home Server');
    await press('ArrowRight'); // forward from the last wraps to the first
    expect(topTitle()).toBe('01 / 05 · Dux Agent Usage');
    await press('ArrowRight');
    expect(topTitle()).toBe('02 / 05 · Shehri AI');
    await press('ArrowRight');
    expect(topTitle()).toBe('03 / 05 · WRAT');
  });

  it('jumps straight to a project from its dot', () => {
    withRouter(<ProjectDeck projects={PROJECTS} />);
    fireEvent.click(screen.getByRole('button', { name: 'Show Android Based Home Server' }));
    expect(topTitle()).toBe('05 / 05 · Android Based Home Server');
  });

  it('keeps card stacking local so cards never draw over the mobile menu', () => {
    withRouter(<ProjectDeck projects={PROJECTS} />);
    // Cards use z-index 47-50 to stack; `isolate` stops those competing with page layers.
    const stack = screen.getByTestId('project-deck-stack');
    expect(stack).toHaveClass('isolate');
  });

  it('hides the cards behind the top one from keyboard and screen readers', () => {
    withRouter(<ProjectDeck projects={PROJECTS} />);
    const topHeading = screen.getByRole('heading', { name: 'Dux Agent Usage' });
    // Behind cards are aria-hidden, so only the top card's heading is in the accessibility tree.
    expect(screen.getAllByRole('heading')).toEqual([topHeading]);
  });

  it('reports the active card so the graph can highlight its contribution days', async () => {
    const onProjectHover = vi.fn();
    withRouter(<ProjectDeck projects={PROJECTS} onProjectHover={onProjectHover} />);
    const deck = screen.getByRole('region', { name: 'Projects' });

    expect(onProjectHover).toHaveBeenLastCalledWith('dux-agent-usage');

    fireEvent.keyDown(deck, { key: 'ArrowRight' });
    await flush();
    expect(onProjectHover).toHaveBeenLastCalledWith('shehri-ai');

    fireEvent.click(screen.getByRole('button', { name: 'Show Android Based Home Server' }));
    expect(onProjectHover).toHaveBeenLastCalledWith('android-home-server');
  });

  it('leaves the contribution graph to the Activity section', () => {
    withRouter(<ProjectDeck projects={PROJECTS} />);
    expect(screen.queryByTestId('project-activity-preview')).toBeNull();
    expect(screen.queryByRole('link', { name: /full graph/i })).toBeNull();
  });

  it('clears the highlight when the deck scrolls out of view and restores it on return', () => {
    const callbacks: IntersectionObserverCallback[] = [];
    class MockIntersectionObserver {
      root = null;
      rootMargin = '';
      thresholds: number[] = [];
      constructor(callback: IntersectionObserverCallback) {
        callbacks.push(callback);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    try {
      const onProjectHover = vi.fn();
      withRouter(<ProjectDeck projects={PROJECTS} onProjectHover={onProjectHover} />);
      expect(onProjectHover).toHaveBeenLastCalledWith('dux-agent-usage');

      const notify = (ratio: number) => {
        const entry = {
          isIntersecting: ratio > 0,
          intersectionRatio: ratio,
        } as IntersectionObserverEntry;
        act(() => callbacks[0]([entry], {} as IntersectionObserver));
      };

      notify(0.2);
      expect(onProjectHover).toHaveBeenLastCalledWith(null);

      notify(0.8);
      expect(onProjectHover).toHaveBeenLastCalledWith('dux-agent-usage');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('ProjectsSection (responsive project highlight)', () => {
  const initialWidth = window.innerWidth;
  const setViewportWidth = (width: number) => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
  };

  afterEach(() => {
    setViewportWidth(initialWidth);
  });

  it('does not let the hidden phone deck highlight a project on desktop', () => {
    setViewportWidth(1024);
    const onProjectHover = vi.fn();
    withRouter(<ProjectsSection onProjectHover={onProjectHover} />);
    expect(onProjectHover).not.toHaveBeenCalled();
  });

  it('highlights the active phone card and clears it when unmounted', async () => {
    setViewportWidth(375);
    const onProjectHover = vi.fn();
    const { unmount } = withRouter(<ProjectsSection onProjectHover={onProjectHover} />);

    await waitFor(() => expect(onProjectHover).toHaveBeenLastCalledWith('dux-agent-usage'));

    fireEvent.click(screen.getByRole('button', { name: 'Show Shehri AI' }));
    expect(onProjectHover).toHaveBeenLastCalledWith('shehri-ai');

    unmount();
    expect(onProjectHover).toHaveBeenLastCalledWith(null);
  });
});
