import WritingLink from './WritingLink';
import { ArrowUpRight } from 'lucide-react';
import SectionBlock from './SectionBlock';

import { playHover } from '@/hooks/useSoundEffects';
import blogsData from '@/data/blog.json';

interface BlogSectionProps {
  onPostHover?: (publishedAt: string | null) => void;
}

const BlogSection = ({ onPostHover }: BlogSectionProps) => (
  <SectionBlock id="blog" title="Writing">
    <div className="divide-y-2 divide-foreground border-y-2 border-foreground">
      {blogsData.blogs.map((post) => (
        <article
          key={post.id}
          id={`writing-${post.id}`}
          onMouseEnter={() => {
            playHover();
            onPostHover?.(post.publishedAt);
          }}
          onMouseLeave={() => onPostHover?.(null)}
        >
          <WritingLink
            to={`/blog/${post.id}`}
            postId={post.id}
            onFocus={() => onPostHover?.(post.publishedAt)}
            onBlur={() => onPostHover?.(null)}
            className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-5 sm:gap-6 sm:px-3 md:py-7 hover:bg-card focus-visible:bg-card focus-visible:outline-2 active:bg-foreground/10"
          >
            <img src={post.image} alt="" className="h-10 w-16 border-2 border-foreground object-cover grayscale shadow-[3px_3px_0_currentColor] md:h-[72px] md:w-32" />
            <div>
              <h3 className="text-base font-black leading-tight tracking-tight sm:text-2xl md:text-3xl group-hover:underline underline-offset-4">{post.title}</h3>
              <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-wider sm:text-xs">
                <time className="text-foreground/75" dateTime={post.publishedAt}>
                  {new Date(post.publishedAt).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'short', timeZone: 'UTC',
                  })}
                </time>
                <span className="bg-foreground px-1.5 py-0.5 text-background">{post.readTime.replace(/ read$/, '')}</span>
              </div>
            </div>
            <ArrowUpRight aria-hidden strokeWidth={2.5} className="size-5 sm:size-8 motion-safe:transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </WritingLink>
        </article>
      ))}
      {!blogsData.blogs.length && <p className="py-5">No posts yet.</p>}
    </div>
  </SectionBlock>
);

export default BlogSection;
