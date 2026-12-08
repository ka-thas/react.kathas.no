# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal portfolio site for Ka Thas, served at kathas.no. React 19 + Vite SPA, styled with Tailwind CSS v4, deployed on Vercel with a single serverless API route.

## Commands

```bash
npm run dev      # Vite dev server (note: /api/* routes do NOT run here — see below)
npm run build    # production build to dist/
npm run preview  # serve the built dist/
npm run lint     # eslint over the repo
```

There is no test suite. Verify changes via `npm run dev` and the browser.

To exercise the `/api/visit` serverless function locally you need the Vercel dev server (`vercel dev`), not `vite`, plus the Redis env vars in `.env.local`.

## Architecture

- **Routing** lives entirely in `src/App.jsx` via `react-router-dom`. Routes: `/`, `/projects`, `/social`, `/cv`, `/blog`, `/blog/:slug`, `/photos` (lazy-loaded), and `*` (NotFound). `ScrollToTop` and `HomeSticker` render outside `<Routes>` so they apply to every page. Vercel rewrites all non-`/api` paths to `index.html` (`vercel.json`) for client-side routing. **Link previews:** `scripts/page-previews.mjs` (a Vite plugin, build only) writes a copy of `index.html` per page (`dist/photos.html`, `dist/blog/<slug>.html`, `dist/projects/<slug>.html`) with its own `og:title` and description, served by `cleanUrls`. The preview image is the same on every page: the animated `public/og-image.gif`, made by `node scripts/og-gif.mjs` from the title image. **Page titles:** the main pages' title and description live in `src/lib/pages.js`, used for the page heading, the browser tab (`<PageTitle>`, "Photosynthesis - Ka Thas") and the preview; posts and projects use their frontmatter. Every page renders a `<PageTitle>`.

- **Pages** (`src/pages/`) compose **components** (`src/components/`). Each page typically imports `../styles/global.css` and renders its own `<Footer />`.

- **Blog is MDX-driven.** Posts are `.mdx` files in `src/posts/` with frontmatter (`slug`, `title`, `date`, `description`). MDX is compiled at build time by the `@mdx-js/rollup` plugin (configured in `vite.config.js` with `remark-frontmatter` + `remark-mdx-frontmatter`). `BlogPage.jsx` and `BlogPostPage.jsx` discover posts with `import.meta.glob("../posts/**/*.{md,mdx}", { eager: true })` — **adding a post = dropping a new `.mdx` file in `src/posts/`**, no registration needed. `publish: false` in the frontmatter keeps a note off the blog (list, page and search; `isPublished` in `src/lib/posts.js`). `unlisted: true` keeps it out of the lists and search but leaves the page up for anyone with the link (drafts to share). Markdown elements are mapped to Tailwind-styled components by the `md` object in `src/components/mdComponents.jsx` (used by blog posts and project pages); edit there to restyle note bodies. `src/posts/projects/` is left out of the blog (see below).

- **Projects are notes in the Obsidian vault**: one `src/posts/projects/<Title>.md` per project. Frontmatter: `title`, `slug` (page at `/projects/<slug>`), `order` (sorted highest first on `/projects`: a new project takes the highest number under 100, + 1, so no other note changes; big priority projects use 100+ to stay above), and optional `demo` / `repo` URLs (the "Try it" / "GitHub" buttons). The body is the write-up; its first image (in `src/posts/attachments/projects/`) doubles as the card preview. `src/lib/projects.js` loads them for `ProjectsPage` (cards + `ProjectModal`), `ProjectPage` and search. **Adding a project = adding a note** there with its preview image.

- **The actual project demos are separate apps**, not part of this build. They live under `public/projects/` as **git submodules** (see `.gitmodules`) and are served at the `projects.kathas.no` subdomain — `projectsData` links point there. Run `git submodule update --init --recursive` if those directories are empty.

- **Photo gallery** (`/photos`) is fed at runtime by a `manifest.json` that Pothos publishes to a Cloudflare R2 bucket (`VITE_PHOTOS_BASE_URL`; dev falls back to `public/sample-photos/`). Captions are written in Pothos and come in the manifest. **RSS:** `api/photos-feed.js` builds `/photos/feed.xml` (rewrite in `vercel.json`) from the manifest on request, one item per day, cached 10 minutes on the CDN. Contract and infra setup: `docs/photos-manifest.md`. Data logic (`src/lib/photos.js`, `usePhotoManifest.js`) is kept apart from the layout: swap the `layouts` map in `PhotosPage.jsx` (each layout gets `{ groups, base, onOpen }`).

- **Visitor counter** is the other backend: `api/visit.ts` is a Vercel serverless function backed by Upstash Redis (`@upstash/redis`), incrementing the `visitor-count` key. It reads `KV_REST_API_*` env vars (Vercel KV integration) and falls back to `UPSTASH_REDIS_REST_*`. `src/components/VisitorButton.jsx` GETs the count on mount and POSTs (optimistically) on click.

- **Image assets**: source images live in `src/assets/images/` (mostly `.webp`; convert with `cwebp -q 50 input.png -o output.webp`); project previews live in the vault instead. Several image manifest files (`portraitImages.js`, `stickerImages.js`, `captchaImages.js`) collect static imports into exported objects.

- **Sticker wall** (`src/posts/stickers.mdx` → `StickerWall.jsx`) shows every image in `src/posts/attachments/stickers/` (the nav stickers too). `src/lib/stickers.js` exports that list (`stickers`, `stickerByName`, `randomSticker()`) for use anywhere on the site. Add them with `npm run sticker` (clipboard), `npm run sticker -- <folder or files>`, or `npm run sticker -- <name> [file]`: it trims the transparent padding, fits each in 480px and saves a `.webp` there (`scripts/add-sticker.mjs`, uses `sharp`, falls back to macOS `sips` for HEIC). Tapping a sticker shows its comment in a bubble: one line each, in the table in `src/posts/sticker-comments.md` (`publish: false`, edit in Obsidian; the first column embeds the sticker), matched to the files by name in `lib/stickers.js` at build time. `npm run sticker` (or `node scripts/sticker-comments.mjs`) adds an empty row for every sticker the table lacks. Images already on the wall are skipped and taken names get `-2`. Claude then names the new stickers by content: first via Claude Code (`claude -p`, one call per batch, on the subscription), else the Claude API if `ANTHROPIC_API_KEY` is in `.env.local`, else they keep their file names (`--no-ai` to skip).

## Conventions

- Components are `.jsx` and authored as React 19 function components.
- **Styling is Tailwind utility classes inline in JSX**, on the site's light mint theme: `#f1fff8` background, with the `accent-green` (`#047857`) and `accent-yellow` (`#b45309`) tokens defined in `@theme` in `src/styles/global.css`. There is a dark theme too, switched off for now (`DARK_THEME` in `index.html` and `Navbar.jsx`) until the front-page sketch suits it (`.dark` on `<html>`: saved choice or system setting, set before paint in `index.html`, toggled by `ThemeToggle.jsx` in the navbar); `:root.dark` in `global.css` redefines the tokens. So use `ink` for text and lines (`text-ink/60`, `border-ink/10`) and `paper` for raised surfaces instead of black and white, and they flip by themselves; keep real `black` only for things that stay dark, like photo backdrops. Page-scoped CSS lives in `src/styles/` (`global.css`, `stickers.css`). Match the existing inline-utility style rather than adding new CSS files.
- ESLint flag config in `eslint.config.js`: `no-unused-vars` ignores PascalCase/CONSTANT identifiers (`varsIgnorePattern: '^[A-Z_]'`), so unused capitalized imports won't error. React Hooks rules are enforced.

## Git

- Commit as `Ka Thas <ka@kathas.no>` (set `git config --local user.name/user.email` first if needed). Never as Claude.
- Commit messages are a single subject line only: no body, no `Co-Authored-By` or `Claude-Session` trailers.
