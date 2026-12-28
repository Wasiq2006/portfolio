import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar } from 'lucide-react';
import { useEffect } from 'react';
import blogsData from '@/data/blog.json';
import { playClick } from '@/hooks/useSoundEffects';
import { SITE_URL } from '@/data/constants';

interface BlogPost {
  id: string;
  title: string;
  brief: string;
  publishedAt: string;
  readTime: string;
  tags?: string[];
  image?: string;
  mediumUrl?: string;
  content: string;
}

const BlogDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const blog = (blogsData.blogs as BlogPost[]).find((b) => b.id === id);

  // Scroll to top and set page title & metadata when blog detail page loads
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!blog) return;

    const ogImageUrl = blog.image
      ? blog.image.startsWith('http')
        ? blog.image
        : `${SITE_URL}${blog.image}`
      : `${SITE_URL}/images/Banner.png`;

    const overrides: Array<[selector: string, content: string, attr?: string]> = [
      ['meta[name="description"]', blog.brief],
      ['meta[property="og:title"]', blog.title],
      ['meta[property="og:description"]', blog.brief],
      ['meta[property="og:url"]', `${SITE_URL}/blog/${blog.id}`],
      ['meta[property="og:image"]', ogImageUrl],
      ['meta[property="og:image:secure_url"]', ogImageUrl],
      ['meta[name="twitter:title"]', blog.title],
      ['meta[name="twitter:description"]', blog.brief],
      ['meta[name="twitter:image"]', ogImageUrl],
      ['meta[property="og:image:alt"]', blog.title],
      ['meta[name="twitter:image:alt"]', blog.title],
      ['meta[property="og:type"]', 'article'],
      ['link[rel="canonical"]', `${SITE_URL}/blog/${blog.id}`, 'href'],
    ];

    // Remember the homepage values so they can be put back when leaving the post.
    const previousTitle = document.title;
    const restore: Array<() => void> = [];
    for (const [selector, content, attr = 'content'] of overrides) {
      const el = document.querySelector(selector);
      if (!el) continue;
      const previous = el.getAttribute(attr);
      el.setAttribute(attr, content);
      restore.push(() => (previous === null ? el.removeAttribute(attr) : el.setAttribute(attr, previous)));
    }
    document.title = `${blog.title} | Wasiq Mansoor`;

    return () => {
      document.title = previousTitle;
      restore.forEach((undo) => undo());
    };
  }, [blog]);

  // Navigate back to the blog section; SmoothScroll scrolls to the #blog hash.
  const handleBackToBlog = () => {
    playClick();
    navigate('/#blog');
  };

  if (!blog) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-4xl font-black mb-4">404 - Blog Not Found</h1>
          <p className="text-lg mb-6">Sorry, we couldn't find the blog you're looking for.</p>
          <button
            onClick={handleBackToBlog}
            className="inline-flex items-center gap-2 px-6 py-3 border-2 border-foreground bg-card text-foreground text-xs font-bold uppercase tracking-widest transition-all duration-300 hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] hover:bg-foreground hover:text-background rounded-none"
            style={{ boxShadow: '4px 4px 0px 0px currentColor' }}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blog
          </button>
        </div>
      </div>
    );
  }

  // Render formatted inline markdown (links, bold, italic, inline code)
  const renderFormattedText = (text: string): React.ReactNode => {
    // Link URLs may contain one level of balanced parentheses (e.g. Wikipedia).
    const regex = /(\[[^\]]*\]\((?:[^()]|\([^()]*\))*\)|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      const token = match[0];
      if (token.startsWith('[')) {
        const linkMatch = token.match(/^\[([^\]]*)\]\(([\s\S]*)\)$/);
        const linkText = linkMatch ? linkMatch[1] : token;
        let url = linkMatch ? linkMatch[2].trim() : '';
        if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('mailto:') && !url.startsWith('#') && !url.startsWith('/')) {
          url = `https://${url}`;
        }
        parts.push(
          <a
            key={match.index}
            href={url}
            target={url.startsWith('#') ? undefined : '_blank'}
            rel={url.startsWith('#') ? undefined : 'noopener noreferrer'}
            className="text-blue-600 dark:text-blue-400 font-bold underline decoration-2 underline-offset-2 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            {linkText}
          </a>
        );
      } else if (token.startsWith('**')) {
        parts.push(<strong key={match.index} className="font-black text-foreground">{token.slice(2, -2)}</strong>);
      } else if (token.startsWith('*')) {
        parts.push(<em key={match.index} className="italic text-foreground/90">{token.slice(1, -1)}</em>);
      } else if (token.startsWith('`')) {
        parts.push(
          <code key={match.index} className="bg-muted px-1.5 py-0.5 font-mono text-sm border border-foreground/20">
            {token.slice(1, -1)}
          </code>
        );
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  // Parse markdown content
  const renderContent = (content: string) => {
    const lines = content.split('\n');
    const elements: JSX.Element[] = [];
    let inCodeBlock = false;
    let codeContent = '';
    let pendingList: { ordered: boolean; items: string[]; start: number } | null = null;

    const flushList = () => {
      if (!pendingList) return;
      const { ordered, items, start } = pendingList;
      const className =
        'list-inside mb-6 space-y-2 bg-card border-l-4 border-foreground p-4 sm:p-6 rounded-none text-sm sm:text-base ' +
        (ordered ? 'list-decimal' : 'list-disc');
      const children = items.map((item, i) => (
        <li key={i} className="text-foreground/80 font-medium break-words">
          {renderFormattedText(item)}
        </li>
      ));
      elements.push(
        ordered ? (
          <ol key={`list-${start}`} className={className}>
            {children}
          </ol>
        ) : (
          <ul key={`list-${start}`} className={className}>
            {children}
          </ul>
        )
      );
      pendingList = null;
    };

    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx];
      const trimmed = line.trim();

      // Code blocks (fenced with ```)
      if (inCodeBlock) {
        if (trimmed.startsWith('```')) {
          elements.push(
            <pre
              key={`code-${idx}`}
              className="bg-[#0c0c0c] text-green-400 p-4 sm:p-6 rounded-none border-2 sm:border-4 border-foreground my-6 sm:my-8 overflow-x-auto font-mono text-xs sm:text-sm max-w-full"
              style={{ boxShadow: '4px 4px 0px 0px currentColor' }}
            >
              <code>{codeContent}</code>
            </pre>
          );
          inCodeBlock = false;
          codeContent = '';
        } else {
          codeContent += line + '\n';
        }
        continue;
      }
      if (trimmed.startsWith('```')) {
        flushList();
        inCodeBlock = true;
        codeContent = '';
        continue;
      }

      // Lists (unordered: * / -, ordered: 1.)
      const isUnordered = trimmed.startsWith('* ') || trimmed.startsWith('- ');
      const orderedMatch = trimmed.match(/^\d+\.\s+/);
      if (isUnordered || orderedMatch) {
        const ordered = Boolean(orderedMatch);
        const itemText = isUnordered
          ? trimmed.slice(2).trim()
          : trimmed.slice(orderedMatch![0].length).trim();
        if (pendingList && pendingList.ordered === ordered) {
          pendingList.items.push(itemText);
        } else {
          flushList();
          pendingList = { ordered, items: [itemText], start: idx };
        }
        continue;
      }
      flushList();

      if (trimmed.startsWith('![') && trimmed.includes('](')) {
        // Banner / Content Image matching Brutalist Design (Image 2)
        const alt = trimmed.slice(2, trimmed.indexOf(']'));
        const url = trimmed.slice(trimmed.indexOf('(') + 1, trimmed.lastIndexOf(')'));
        elements.push(
          <div key={idx} className="my-8 sm:my-10 flex flex-col items-center w-full">
            <div
              className="w-full max-w-3xl border-4 border-foreground bg-card overflow-hidden rounded-none"
              style={{ boxShadow: '6px 6px 0px 0px currentColor' }}
            >
              <img
                src={url}
                alt={alt}
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-cover max-h-[500px] rounded-none block"
              />
            </div>
            {alt && (
              <p className="text-xs font-mono text-foreground/80 mt-3 text-center tracking-wide">
                {alt}
              </p>
            )}
          </div>
        );
      } else if (trimmed.startsWith('<iframe')) {
        // Extract src & title from raw iframe tag to render a clean, 100% responsive YouTube frame (Image 1 fix)
        const srcMatch = trimmed.match(/src="([^"]+)"/i);
        const titleMatch = trimmed.match(/title="([^"]+)"/i);
        const videoSrc = srcMatch ? srcMatch[1] : '';
        const videoTitle = titleMatch ? titleMatch[1] : 'YouTube Video Player';

        elements.push(
          <div
            key={idx}
            className="my-8 sm:my-10 flex flex-col items-center w-full"
          >
            <div
              className="relative w-full max-w-3xl aspect-video border-4 border-foreground bg-[#0c0c0c] overflow-hidden rounded-none"
              style={{ boxShadow: '6px 6px 0px 0px currentColor' }}
            >
              <iframe
                src={videoSrc}
                title={videoTitle}
                loading="lazy"
                className="w-full h-full absolute inset-0 border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        );
      } else if (trimmed.startsWith('>')) {
        // Group consecutive quote lines into one blockquote; lines inside it can
        // form a bullet list (e.g. a Sources & References block).
        const quoteLines: string[] = [];
        while (idx < lines.length && lines[idx].trim().startsWith('>')) {
          quoteLines.push(lines[idx].trim().replace(/^>\s?/, ''));
          idx++;
        }
        idx--; // the for-loop increment moves past the last quote line

        const quoteChildren: React.ReactNode[] = [];
        let quoteList: string[] = [];
        const flushQuoteList = () => {
          if (quoteList.length === 0) return;
          quoteChildren.push(
            <ul
              key={`qlist-${quoteChildren.length}`}
              className="list-disc list-inside space-y-1 mt-1"
            >
              {quoteList.map((item, i) => (
                <li key={i}>{renderFormattedText(item)}</li>
              ))}
            </ul>
          );
          quoteList = [];
        };
        quoteLines.forEach((quoteLine, i) => {
          const text = quoteLine.trim();
          if (!text) return;
          if (text.startsWith('- ') || text.startsWith('* ')) {
            quoteList.push(text.slice(2).trim());
          } else {
            flushQuoteList();
            quoteChildren.push(
              <p key={`qp-${i}`} className="mb-1 last:mb-0">
                {renderFormattedText(text)}
              </p>
            );
          }
        });
        flushQuoteList();

        elements.push(
          <blockquote
            key={idx}
            className="my-6 border-l-4 border-foreground bg-card/60 p-4 sm:p-5 pl-5 sm:pl-6 font-medium text-foreground/90 italic rounded-none text-sm sm:text-base"
            style={{ boxShadow: '4px 4px 0px 0px currentColor' }}
          >
            {quoteChildren}
          </blockquote>
        );
      } else if (trimmed.startsWith('# ')) {
        elements.push(
          <h1 key={idx} className="text-2xl sm:text-4xl md:text-5xl font-black mt-10 sm:mt-16 mb-4 sm:mb-6 border-b-2 sm:border-b-4 border-foreground pb-3 sm:pb-4 leading-tight break-words">
            {renderFormattedText(trimmed.replace('# ', ''))}
          </h1>
        );
      } else if (trimmed.startsWith('## ')) {
        elements.push(
          <h2 key={idx} className="text-xl sm:text-3xl font-black mt-8 sm:mt-12 mb-3 border-b-2 border-foreground pb-2 sm:pb-3 leading-snug break-words">
            {renderFormattedText(trimmed.replace('## ', ''))}
          </h2>
        );
      } else if (trimmed.startsWith('### ')) {
        elements.push(
          <h3 key={idx} className="text-lg sm:text-2xl font-bold mt-6 sm:mt-8 mb-2 leading-snug break-words">
            {renderFormattedText(trimmed.replace('### ', ''))}
          </h3>
        );
      } else if (trimmed.startsWith('---')) {
        elements.push(
          <div key={idx} className="my-8 sm:my-10 border-t-2 sm:border-t-4 border-foreground" />
        );
      } else if (trimmed) {
        elements.push(
          <p key={idx} className="text-foreground/80 mb-5 sm:mb-6 leading-relaxed text-base sm:text-lg break-words">
            {renderFormattedText(trimmed)}
          </p>
        );
      }
    }

    flushList();
    return elements;
  };

  return (
    <div id="main-content" className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="border-b-4 border-foreground bg-background">
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-12 sm:py-16 md:py-24">
          <button
            onClick={handleBackToBlog}
            className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest border-b-2 border-foreground pb-1 hover:gap-4 transition-all mb-6 sm:mb-8 hover:translate-x-1"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blog
          </button>

          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-6 sm:mb-8 leading-tight break-words">
            {blog.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm border-t-2 border-foreground pt-4 sm:pt-6">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span className="font-medium">
                {new Date(blog.publishedAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
            <span className="font-mono font-bold uppercase tracking-widest bg-foreground text-background px-2.5 py-1 text-[11px] sm:text-xs">
              {blog.readTime}
            </span>

            {blog.tags && blog.tags.length > 0 && (
              <ul className="flex flex-wrap items-center gap-2" aria-label="Topics">
                {blog.tags.map((tag) => (
                  <li
                    key={tag}
                    className="border border-foreground/25 bg-card px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-foreground/75"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}

            {blog.mediumUrl && (
              <a
                href={blog.mediumUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 border-2 border-foreground bg-card text-foreground text-xs font-bold uppercase tracking-wider transition-all duration-300 hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-foreground hover:text-background rounded-none ml-auto"
                style={{ boxShadow: '3px 3px 0px 0px currentColor' }}
              >
                <span>Read On Medium:</span>
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42c1.87 0 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
                </svg>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <article className="max-w-4xl mx-auto px-4 md:px-6 py-8 sm:py-12 md:py-20">
        <div className="max-w-none">
          {renderContent(blog.content)}
        </div>

        {/* Back and Medium Action Buttons */}
        <div className="mt-12 sm:mt-20 pt-6 sm:pt-8 border-t-2 sm:border-t-4 border-foreground flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={handleBackToBlog}
            className="inline-flex items-center gap-2 px-6 py-3.5 sm:px-8 sm:py-4 border-2 sm:border-3 border-foreground bg-card text-foreground text-xs font-bold uppercase tracking-widest transition-all duration-300 hover:shadow-none hover:translate-x-1 hover:translate-y-1 hover:bg-foreground hover:text-background rounded-none"
            style={{ boxShadow: '4px 4px 0px 0px currentColor' }}
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            Back to All Blogs
          </button>

          {blog.mediumUrl && (
            <a
              href={blog.mediumUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playClick()}
              className="inline-flex items-center gap-2 px-6 py-3.5 sm:px-8 sm:py-4 border-2 sm:border-3 border-foreground bg-card text-foreground text-xs font-bold uppercase tracking-widest transition-all duration-300 hover:shadow-none hover:translate-x-1 hover:translate-y-1 hover:bg-foreground hover:text-background rounded-none"
              style={{ boxShadow: '4px 4px 0px 0px currentColor' }}
            >
              <span>Read On Medium:</span>
              <svg className="w-4 h-4 sm:w-5 sm:h-5 fill-current" viewBox="0 0 24 24">
                <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42c1.87 0 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
              </svg>
            </a>
          )}
        </div>
      </article>
    </div>
  );
};

export default BlogDetail;
