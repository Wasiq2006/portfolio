import { render, screen } from '@testing-library/react';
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
    // jsdom has no canvas implementation; the hero treats a null context as "no effect".
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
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

  it('replaces the resume button with a greeting', () => {
    const { container } = renderHero();

    expect(container.querySelector('a[href="/resume.pdf"]')).toBeNull();
    expect(screen.queryByRole('button', { name: /resume/i })).toBeNull();
    expect(screen.getByText(/Hi, I'm Wasiq\./)).toBeInTheDocument();
    expect(screen.getByText(/This portfolio is my resume\./)).toBeInTheDocument();
  });
});
