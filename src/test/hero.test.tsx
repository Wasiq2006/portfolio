import { act, render, screen } from '@testing-library/react';
import HeroSection from '@/components/HeroSection';
import ThemeProvider from '@/components/ThemeProvider';

vi.mock('@/hooks/useSoundEffects', () => ({ playClick: vi.fn(), playHover: vi.fn() }));

const renderHero = () =>
  render(
    <ThemeProvider>
      <HeroSection />
    </ThemeProvider>
  );

describe('HeroSection', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    // jsdom has no canvas implementation; the hero treats a null context as "no effect".
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows an accessible name and no positioning subtitle', () => {
    renderHero();

    expect(screen.getByRole('heading', { level: 1, name: 'Wasiq Mansoor.' })).toBeInTheDocument();
    expect(screen.queryByText(/Cybersecurity & AI student/i)).toBeNull();
    expect(screen.queryByText(/Linux & open source/i)).toBeNull();
    expect(screen.queryByText(/Security Researcher/i)).toBeNull();
  });

  it('shows only the ML Security Engineer tagline', () => {
    renderHero();

    expect(screen.getByText('ML Security Engineer')).toBeInTheDocument();
    expect(screen.queryByText('Cyber Security')).toBeNull();
    expect(screen.queryByText('Artificial Intelligence')).toBeNull();
    expect(screen.queryByText('Linux')).toBeNull();
  });

  it('replaces the resume button with a greeting', async () => {
    const { container } = renderHero();

    expect(container.querySelector('a[href="/resume.pdf"]')).toBeNull();
    expect(screen.queryByRole('button', { name: /resume/i })).toBeNull();
    expect(await screen.findByText('Hello, there', { selector: '.sr-only' })).toBeInTheDocument();
  });

  it('types the greeting one character at a time before the cursor', async () => {
    vi.useFakeTimers();
    try {
      const { container } = renderHero();
      const typed = container.querySelector('.visitor-cursor')!.previousElementSibling!;
      expect(typed.textContent).toBe('');
      await act(async () => { await vi.advanceTimersByTimeAsync(75); });
      expect(typed.textContent).toBe('H');
      await act(async () => { await vi.advanceTimersByTimeAsync(75); });
      expect(typed.textContent).toBe('He');
    } finally {
      vi.useRealTimers();
    }
  });

  it('greets the visitor with their address', async () => {
    const ip = '203.0.113.5';
    vi.mocked(fetch).mockResolvedValue(Response.json({ ip }));
    renderHero();
    expect(await screen.findByText(`Hello, ${ip}`, { selector: '.sr-only' })).toBeInTheDocument();
  });
});
