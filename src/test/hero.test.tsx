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

  it('shows one clear positioning line and an accessible name', () => {
    renderHero();

    expect(screen.getByRole('heading', { level: 1, name: 'Wasiq Mansoor.' })).toBeInTheDocument();
    expect(screen.getByText(/Cybersecurity & AI student/i)).toBeInTheDocument();
    expect(screen.queryByText(/Security Researcher/i)).toBeNull();
  });

  it('keeps the resume disabled and does not link to the old PDF', () => {
    const { container } = renderHero();

    expect(container.querySelector('a[href="/resume.pdf"]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Resume coming soon' })).toBeDisabled();
  });
});
