# CLAUDE.md — Wasiq Mansoor's Portfolio

Context and conventions for AI assistants working on this codebase.

## Project Overview

Personal portfolio for Wasiq Mansoor (Cyber Security & Artificial Intelligence), live at **https://www.wasiq.tech**. It is a static, client-side React SPA with a neo-brutalist look: matrix-rain hero, an interactive terminal (Ctrl+K), a GitHub contribution graph, a projects index (desktop) / swipeable card deck (phone), a markdown blog, sound effects and a two-theme toggle.

There is **no backend**. It deploys to Vercel as static files (`vercel.json`, with a catch-all rewrite to `/index.html` so client-side routes fall through to React Router instead of Vercel's 404).

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript (`strict` on) |
| Bundler | Vite 5 with SWC plugin |
| Styling | Tailwind CSS 3 + CSS variables, `tailwindcss-animate` |
| Animation | framer-motion, Lenis (smooth scroll), Web Animations API |
| Routing | React Router DOM v6 |
| Icons | lucide-react |
| Analytics | `@vercel/analytics` |
| Testing | Vitest + Testing Library + jsdom |
| Package manager | npm |

## Directory Structure

```
public/                 # Served as-is: favicon.svg, fonts/, robots.txt, images/
scripts/
  generate-blog-static-pages.js   # Post-build: per-post HTML for link previews + sitemap.xml
  optimize-og-images.js           # Makes <image>_og.jpg previews from blog PNGs
src/
  App.tsx               # ThemeProvider, router, theme-transition overlay, lazy BlogDetail
  data/
    constants.ts        # PROFILE, SOCIAL_LINKS, SITE_URL — single source of profile data
    blog.json           # Blog posts (markdown in `content`)
  pages/                # Index (all sections), BlogDetail (/blog/:id), NotFound
  components/           # One file per section + effects (Terminal, Hero, Experience, EasterEgg, ...)
    ThemeProvider.tsx   # Owns theme + transition state
    ui/badge.tsx        # Only remaining shadcn primitive
  hooks/
    useTheme.ts         # ThemeContext + useTheme() (must be under <ThemeProvider>)
    useSoundEffects.ts  # Web Audio click/hover/terminal sounds
    use-mobile.tsx      # 768px breakpoint
  test/                 # setup.ts (matchMedia mock) + *.test.tsx
```

## Commands

```bash
npm run dev          # Dev server at http://localhost:8080
npm run build        # vite build + generate blog pages and sitemap → dist/
npm run preview      # Serve dist/
npm run lint         # ESLint
npm test             # Vitest (once)
npm run type-check   # tsc --noEmit
```

## Key Conventions

- Use the `@/` alias for imports from `src/`.
- Profile data, links and the site URL live in `src/data/constants.ts`. Don't hardcode them in components.
- **Canonical origin is `https://www.wasiq.tech`** (with `www`). It is defined as `SITE_URL` in both `src/data/constants.ts` and `scripts/generate-blog-static-pages.js`; keep them in sync.
- Theme: two themes, `light` and `midnight-indigo` (default), applied as a class on `<html>`. `midnight-indigo` is used unless the visitor explicitly saved `light` in `localStorage`. Read and toggle them via `useTheme()`; never create a second source of theme state. A small inline script in `index.html` applies the same default/saved preference before first paint to avoid a flash; keep its storage key and colors in sync with `ThemeProvider.tsx`.
- Wrap new portfolio sections in `<SectionBlock id=... title=...>` and add them to `src/pages/Index.tsx` plus a nav link in `Navbar.tsx`.
- Before adding a dependency, check it's actually needed; unused shadcn/Radix starter packages were removed on purpose.

## Blog

- Posts live in `src/data/blog.json` (`id`, `title`, `brief`, `publishedAt`, `readTime`, `image`, `mediumUrl`, `content`).
- `BlogDetail.tsx` has its own small markdown renderer (headings, lists, code blocks, quotes, images, links).
- On build, `generate-blog-static-pages.js` writes `dist/blog/<id>/index.html` with that post's title/OG/canonical tags (crawlers like WhatsApp don't run JS) and generates `dist/sitemap.xml`. Adding a post to `blog.json` is enough; don't hand-edit a sitemap.
- For a new post image `Foo.png`, add it to the `imageFiles` list in `scripts/optimize-og-images.js`, then run `node scripts/optimize-og-images.js` to create `Foo_og.jpg` (small enough for WhatsApp previews).

## Implementation Notes

- `HeroSection.tsx` matrix rain uses `requestAnimationFrame`, respects `prefers-reduced-motion`, and pauses while off-screen or the tab is hidden; always cancel the loop in the effect cleanup.
- `Terminal.tsx` registers a global Ctrl/Cmd+K listener; commands are `case` branches in its command handler.
- `Finale.tsx` is the footer and the only contact section (`id="contact"`: the navbar Contact link points here). Its "Let's Connect" heading sits above the social links; there is no separate contact form section.
- `GithubGraph.tsx` fetches all `Wasiq2006` activity years (`?y=all`) and renders `ActivityCalendar` directly under the `Activity_` heading with the visible year on the right. The graph opens on the latest activity and scrolls/drags horizontally across years; the year updates from the scroll position and prev/next buttons jump between years. The footer shows the visible year's total, the legend, and a `View GitHub` link. On phones a `Swipe months` hint sits above the scrollable graph. Projects list `contributionDates` in `projects.ts`; hovering a desktop project row or swiping the phone `ProjectDeck` highlights the active project's days in GitHub green. The phone deck shows a compact `ProjectActivityPreview` year heatmap under its pager so the highlight is visible while swiping, and its highlight clears once the deck is mostly scrolled out of view so the full Activity graph returns to normal. Hovering a write-up in `BlogSection.tsx` highlights its `publishedAt` date in amber. Both pass through `Index.tsx`, which dims unrelated days.
- `SmoothScroll.tsx` runs Lenis and starts after the `loading-animation-complete` event from `LoadingPage`. It also intercepts in-page `#hash` links so they scroll through Lenis. Use `scrollToTarget()` from `src/lib/scroll.ts` for programmatic scrolling instead of `window.scrollTo`.
- The resume button stays clickable and displays "Resume not available"; `public/resume.pdf` is removed until a new resume is ready.
- `Navbar.tsx` shows the dot-matrix `NavMark.tsx` next to the links; its dots animate on hover/focus through `.nav-logo` rules in `src/index.css`.
- `Terminal.tsx` is a modal dialog: it traps Tab, restores focus on close, and is mounted on both `Index` and `NotFound`.
- **ω mark:** a 9×7 dot-matrix omega defined in `src/data/omega.json`, rendered by `OmegaMark.tsx` in the loading screen and `NavMark.tsx` in the navbar (plus the mobile `MenuGlyph`).
- **Icons:** `public/favicon.svg` (tab icon: plain ω, white on black) and `public/apple-touch-icon.svg` (180px home-screen icon: ω on a faint LED grid) are the sources. After editing either, run `npm run icons` to rebuild `favicon.ico` and `apple-touch-icon.png`.
- **Loader** (`LoadingAnimation.tsx`): ω lights up on a faint grid, pulses, then wipes up once fonts + `load` are done (capped at 1 s), animated with the Web Animations API (no GSAP). Any click/key/scroll/touch skips it. It is a custom dot bitmap on purpose: Nothing's NDot font is brand-restricted, and Google's Doto has no ω glyph.

## Git

- Default branch: `main`. Deploys happen through Vercel's Git integration.
