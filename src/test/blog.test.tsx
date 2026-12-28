import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BlogSection from '@/components/BlogSection';

vi.mock('@/hooks/useSoundEffects', () => ({ playHover: vi.fn(), playClick: vi.fn() }));

const renderBlog = (onPostHover?: (publishedAt: string | null) => void) =>
  render(
    <MemoryRouter>
      <BlogSection onPostHover={onPostHover} />
    </MemoryRouter>
  );

describe('BlogSection', () => {
  it('reports the published date of the hovered write-up', () => {
    const onPostHover = vi.fn();
    renderBlog(onPostHover);

    const article = screen
      .getByRole('heading', { name: /What If Biological Viruses/i })
      .closest('article')!;

    fireEvent.mouseEnter(article);
    expect(onPostHover).toHaveBeenLastCalledWith('2026-08-18');

    fireEvent.mouseLeave(article);
    expect(onPostHover).toHaveBeenLastCalledWith(null);
  });

  it('shows reading time and topic tags on each write-up', () => {
    renderBlog();

    const first = screen.getByRole('heading', { name: /What If Biological Viruses/i }).closest('article')!;
    expect(within(first).getByText('15 min read')).toBeInTheDocument();
    expect(within(first).getByText('Cybersecurity')).toBeInTheDocument();
    expect(within(first).getByText('Malware')).toBeInTheDocument();

    const second = screen.getByRole('heading', { name: /Android-Based Home Server/i }).closest('article')!;
    expect(within(second).getByText('12 min read')).toBeInTheDocument();
    expect(within(second).getByText('Homelab')).toBeInTheDocument();
  });

  it('reports the publication date when a write-up button receives focus', () => {
    const onPostHover = vi.fn();
    renderBlog(onPostHover);

    const article = screen
      .getByRole('heading', { name: /Android-Based Home Server/i })
      .closest('article')!;
    const button = article.querySelector('button')!;

    fireEvent.focus(button);
    expect(onPostHover).toHaveBeenLastCalledWith('2024-03-23');

    fireEvent.blur(button);
    expect(onPostHover).toHaveBeenLastCalledWith(null);
  });
});
