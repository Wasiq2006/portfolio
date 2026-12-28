import { fireEvent, render, screen } from '@testing-library/react';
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

  it('shows the square domain tags', () => {
    renderHero();

    expect(screen.getByText('Cyber Security')).toBeInTheDocument();
    expect(screen.getByText('Artificial Intelligence')).toBeInTheDocument();
    expect(screen.getByText('Linux')).toBeInTheDocument();
  });

  it('keeps the resume button clickable and says it is not available', () => {
    const { container } = renderHero();

    expect(container.querySelector('a[href="/resume.pdf"]')).toBeNull();
    const resume = screen.getByRole('button', { name: /resume/i });
    expect(resume).toBeEnabled();

    fireEvent.click(resume);
    expect(screen.getByRole('status')).toHaveTextContent('Resume not available');
  });
});
