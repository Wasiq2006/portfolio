import { flushSync } from 'react-dom';
import { Link, useNavigate, type LinkProps } from 'react-router-dom';
import { playClick } from '@/hooks/useSoundEffects';

type WritingLinkProps = Omit<LinkProps, 'onClick'> & { postId: string };

function parts(id: string) {
  const post = document.getElementById('writing-' + id);
  return [post?.querySelector('img'), post?.querySelector<HTMLElement>('h1, h3')];
}

let finish: (() => void) | undefined;

export default function WritingLink({ postId, to, ...props }: WritingLinkProps) {
  const navigate = useNavigate();
  return (
    <Link {...props} to={to} onClick={(event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      playClick();
      finish?.();
      if (!Element.prototype.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const origin = parts(postId).map(node => node?.getBoundingClientRect());
      if (!origin[0] || origin[0].bottom < 0) return;
      event.preventDefault();
      const closing = to === '/#blog';
      const duration = closing ? 245 : 320;
      flushSync(() => navigate(to));
      if (closing) document.getElementById('blog')?.scrollIntoView({ behavior: 'instant' });
      else window.scrollTo({ top: 0, behavior: 'instant' });

      // A solid curtain covers the route swap. The moving elements sit above it.
      const layer = document.createElement('div');
      layer.setAttribute('aria-hidden', 'true');
      layer.style.cssText = 'position:fixed;inset:0;z-index:1000;pointer-events:none;overflow:hidden';
      document.body.append(layer);
      const curtain = document.createElement('div');
      curtain.style.cssText = 'position:absolute;inset:0;background:hsl(var(--background))';
      layer.append(curtain);
      curtain.animate([{ opacity: 1 }, { opacity: 0 }], {
        delay: closing ? 35 : 155, duration: closing ? 210 : 165, fill: 'both',
      });

      const targets = parts(postId);
      targets.forEach((node, i) => {
        const from = origin[i];
        if (!node || !from) return;
        const end = node.getBoundingClientRect();
        const clone = node.cloneNode(true) as HTMLElement;
        const image = node instanceof HTMLImageElement;
        const style = getComputedStyle(node);
        Object.assign(clone.style, {
          position: 'absolute', margin: '0', left: end.x + 'px', top: end.y + 'px',
          width: end.width + 'px', height: end.height + 'px', objectFit: 'cover',
          fontSize: style.fontSize, lineHeight: style.lineHeight, transformOrigin: 'top left',
        });
        layer.append(clone);
        node.style.visibility = 'hidden';
        const scale = image ? 1 : from.height / end.height;
        clone.animate([
          { transform: `translate(${from.x - end.x}px, ${from.y - end.y}px) scale(${scale})`,
            width: from.width / scale + 'px', height: from.height / scale + 'px' },
          { transform: 'none', width: end.width + 'px', height: end.height + 'px' },
        ], { duration, easing: 'cubic-bezier(.22,.7,.28,1)', fill: 'both' });
      });

      const clean = () => {
        layer.remove();
        targets.forEach(node => node?.style.removeProperty('visibility'));
        window.removeEventListener('popstate', clean);
        if (finish === clean) finish = undefined;
      };
      finish = clean;
      window.addEventListener('popstate', clean);
      Promise.allSettled(layer.getAnimations({ subtree: true }).map(a => a.finished)).then(clean);
    }} />
  );
}
