import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const GithubGraph = lazy(() => import('./GithubGraph'));

interface GithubActivityProps {
  highlightedDates?: string[];
  highlightedProjectTitle?: string;
}

/** Delay the calendar chunk and its network request until it is near the viewport. */
const GithubActivity = ({ highlightedDates, highlightedProjectTitle }: GithubActivityProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setShow(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      {show ? (
        <Suspense fallback={<div className="border-4 border-foreground p-4 bg-card min-h-[180px]" aria-hidden="true" />}>
          <GithubGraph
            highlightedDates={highlightedDates}
            highlightedProjectTitle={highlightedProjectTitle}
          />
        </Suspense>
      ) : (
        <div className="border-4 border-foreground p-4 bg-card min-h-[180px]" aria-hidden="true" />
      )}
    </div>
  );
};

export default GithubActivity;
