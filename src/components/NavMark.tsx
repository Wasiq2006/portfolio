import omega from '@/data/omega.json';

const ROWS = omega.rows;

/**
 * Dot-matrix ω mark for the navbar. Hover/focus animations live in CSS
 * (`.nav-logo:hover .nav-dot`), staggered per dot with animationDelay.
 */
const NavMark = () => (
  <svg
    aria-hidden="true"
    viewBox="-0.4 -0.4 17.8 14.8"
    width="30"
    height="24"
    fill="currentColor"
    className="nav-mark overflow-visible"
  >
    {ROWS.flatMap((row, y) =>
      row.split('').map((cell, x) => {
        const lit = cell === '1';
        return (
          <circle
            key={`${x}-${y}`}
            cx={0.5 + x * 2}
            cy={0.5 + y * 2}
            r={lit ? 0.72 : 0.32}
            data-lit={lit}
            className={lit ? 'nav-dot nav-dot--lit' : 'nav-dot nav-dot--unlit'}
            style={{ animationDelay: `${(lit ? x + y : x + (ROWS.length - 1 - y)) * 26}ms` }}
          />
        );
      })
    )}
  </svg>
);

export default NavMark;
