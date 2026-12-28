# Wasiq Mansoor — Portfolio

**Cyber Security & Artificial Intelligence**

[**Live Site**](https://www.wasiq.tech/)

A neo-brutalist, static React portfolio: matrix-rain hero, interactive terminal
(Ctrl/Cmd+K), projects index / swipeable phone deck, markdown blog, GitHub
contribution graph, sound effects and two themes.

---

## Quick Start

```bash
git clone https://github.com/Wasiq2006/portfolio.git
cd portfolio
npm install
npm run dev
```

The dev server runs at **http://localhost:8080**.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Build to `dist/`, then generate static blog pages + `sitemap.xml` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | ESLint |
| `npm run type-check` | `tsc --noEmit` |
| `npm run icons` | Rebuild favicon files from the SVG sources in `public/` |

---

## Features

- Neo-brutalist design defaulting to the midnight-indigo dark theme, with a light theme toggle (circular View Transition reveal)
- Matrix-rain hero with reduced-motion fallbacks
- Projects: desktop hover accordion, phone swipe deck with keyboard support
- Separate Experience and Education sections
- Writing with a small built-in markdown renderer and per-post static HTML for link previews
- Interactive terminal (Ctrl/Cmd+K) with commands, history, themes and a number game
- Scrollable multi-year contribution graph with year display, green project highlights on desktop hover and phone card swipes (with an inline phone preview), amber write-up highlights, tech stack and a Let's Connect contact footer
- Synthesized Web Audio sound effects with a mute toggle
- Konami-code easter egg
- SPA fallback on Vercel so unknown routes render the styled 404 page

---

## Tech Stack

- **React 18** + TypeScript
- **Vite 5** (SWC plugin)
- **Tailwind CSS 3** with CSS variables
- **framer-motion**, **Lenis** (smooth scrolling)
- **React Router 6**
- **lucide-react** icons
- **@vercel/analytics**
- **Vitest** + Testing Library + jsdom

---

## Project Structure

```
public/                  # Served as-is: favicon, fonts, robots.txt, images/
scripts/
  generate-blog-static-pages.js   # Post-build blog HTML + sitemap.xml
  optimize-og-images.js           # Create <image>_og.jpg link-preview images
  generate-favicon.js             # Rebuild favicon.ico / apple-touch-icon.png
src/
  components/            # Sections and effects (Terminal, Hero, Experience, ...)
  pages/                 # Index, BlogDetail, NotFound
  data/                  # constants.ts, projects.ts, blog.json, omega.json
  hooks/                 # useTheme, useSoundEffects, use-mobile
  lib/                   # initialScroll, scroll, utils
  test/                  # Vitest tests + setup
```

See [`CLAUDE.md`](CLAUDE.md) for architecture notes and conventions.

---

## License

This project is open source. Feel free to use it as inspiration for your own portfolio.
