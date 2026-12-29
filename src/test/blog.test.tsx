import BlogDetail from '@/pages/BlogDetail';
import blogsData from '@/data/blog.json';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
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

  it('shows compact dates, covers and reading times on each write-up', () => {
    renderBlog();

    const first = screen.getByRole('heading', { name: /What If Biological Viruses/i }).closest('article')!;
    expect(within(first).getByText('15 min')).toBeInTheDocument();
    expect(within(first).getByText('Aug 2026')).toBeInTheDocument();
    expect(first.querySelector('img')).toHaveAttribute('src', '/images/digital-virus.jpg');

    const second = screen.getByRole('heading', { name: /Android-Based Home Server/i }).closest('article')!;
    expect(within(second).getByText('12 min')).toBeInTheDocument();
    expect(within(second).getByText('Mar 2024')).toBeInTheDocument();
  });

  it('reports the publication date when a write-up link receives focus', () => {
    const onPostHover = vi.fn();
    renderBlog(onPostHover);

    const article = screen
      .getByRole('heading', { name: /Android-Based Home Server/i })
      .closest('article')!;
    const link = within(article).getByRole('link');
    expect(link).toHaveAttribute('href', '/blog/android-home-server');

    fireEvent.focus(link);
    expect(onPostHover).toHaveBeenLastCalledWith('2024-03-23');

    fireEvent.blur(link);
    expect(onPostHover).toHaveBeenLastCalledWith(null);
  });
});

describe('Article reader', () => {
  it.each(blogsData.blogs)('renders one title and cover for $id with reading navigation', (post) => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const { container } = render(
      <MemoryRouter initialEntries={[`/blog/${post.id}`]}>
        <Routes><Route path="/blog/:id" element={<BlogDetail />} /></Routes>
      </MemoryRouter>
    );
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { name: post.title })).toBeVisible();
    expect(container.querySelectorAll(`img[src="${post.image}"]`)).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'All writing' })).toHaveAttribute('href', '/#blog');
    const other = blogsData.blogs.find((item) => item.id !== post.id)!;
    expect(screen.getByRole('link', { name: /^(Next →|Previous ←)/ })).toHaveAttribute('href', `/blog/${other.id}`);
    expect(screen.getByRole('link', { name: /Read on Medium/ })).toHaveAttribute('href', post.mediumUrl);
    scroll.mockRestore();
  });
});
