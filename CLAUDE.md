# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal portfolio site for Ka Thas, served at kathas.no. React 19 + Vite SPA, styled with Tailwind CSS v4, deployed on Vercel (a push to `main` deploys to production) with three serverless API routes: `api/visit.ts` (visitor counter), `api/stats.ts` (photo clicks and post views) and `api/photos-feed.js` (photo RSS feed).

## Commands

```bash
npm run dev      # Vite dev server (note: /api/* routes do NOT run here — see below)
npm run build    # production build to dist/
npm run preview  # serve the built dist/
npm run lint     # eslint over the repo
npm run sticker  # add stickers (see Sticker wall below)
npm run update-books -- <goodreads_export.csv>  # regenerate src/data/books.json
```

There is no test suite. Verify changes via `npm run dev` and the browser.

To exercise the `api/` functions locally you need the Vercel dev server (`vercel dev`), not `vite`, plus the Redis env vars in `.env.local` for `/api/visit`. `node --env-file=.env.local api/_test-redis.mjs` checks the Redis connection.

## Architecture

- **Routing** lives entirely in `src/App.jsx` via `react-router-dom`. Routes: `/`, `/projects`, `/projects/:slug`, `/social`, `/cv`, `/blog`, `/blog/:slug`, `/thesis`, `/photos` (lazy-loaded), and `*` (NotFound), all inside `SiteLayout` (which renders the `Navbar`). `/embed/thesis-timeline` sits outside it, with no navbar, for embedding in Notion. `ScrollToTop` renders outside `<Routes>` so it applies to every page (`HomeSticker` is there too but commented out). Vercel rewrites all non-`/api` paths to `index.html` (`vercel.json`) for client-side routing. **Link previews:** `scripts/page-previews.mjs` (a Vite plugin, build only) writes a copy of `index.html` per page (`dist/photos.html`, `dist/blog/<slug>.html`, `dist/projects/<slug>.html`) with its own `og:title` and description, served by `cleanUrls`. The preview image is the same on every page: the animated `public/og-image.gif`, made by `node scripts/og-gif.mjs` from the title image. **Page titles:** the main pages' title and description live in `src/lib/pages.js`, used for the page heading, the browser tab (`<PageTitle>`, "Photosynthesis - Ka Thas") and the preview; posts and projects use their frontmatter. Every page renders a `<PageTitle>`.

- **Pages** (`src/pages/`) compose **components** (`src/components/`). Each page typically imports `../styles/global.css` and renders its own `<Footer />`.

- **Blog is MDX-driven.** Posts are `.md` or `.mdx` files in `src/posts/` (the folder is an Obsidian vault) with frontmatter (`slug`, `title`, `date`, `description`). MDX is compiled at build time by the `@mdx-js/rollup` plugin (configured in `vite.config.js` with `remark-frontmatter` + `remark-mdx-frontmatter`). `BlogPage.jsx` and `BlogPostPage.jsx` discover posts with `import.meta.glob("../posts/**/*.{md,mdx}", { eager: true })` — **adding a post = dropping a new file in `src/posts/`**, no registration needed. Obsidian `[[wiki links]]` become `/blog/<name>` links (`remark-wiki-link`) and relative images are imported by `remark-mdx-images`. `publish: false` in the frontmatter keeps a note off the blog (list, page and search; `isPublished` in `src/lib/posts.js`). `unlisted: true` keeps it out of the lists and search but leaves the page up for anyone with the link (drafts to share). Markdown elements are mapped to Tailwind-styled components by the `md` object in `src/components/mdComponents.jsx` (used by blog posts and project pages); edit there to restyle note bodies. `src/posts/projects/` is left out of the blog (see below).

- **Search** (`src/lib/search.js`, MiniSearch) indexes the main pages (from `src/lib/pages.js`, plus `pageKeywords`), published posts (full text), projects and books; opened from the navbar (`SearchDialog.jsx`) and the blog page (`SearchBox.jsx`). Photos are not indexed.

- **Books**: `src/data/books.json` is generated from a Goodreads library export by `npm run update-books` (`scripts/update-books.mjs`; keeps existing covers, looks up new ones on Open Library). The export CSV is gitignored (private notes). Shown in the `books.mdx` post and in search.

- **Thesis page** (`/thesis`, `MasterThesisPage.jsx`) and the embed page share their timeline data in `src/data/thesisTimeline.js`; edit milestones there.

- **CV** (`/cv`, `CVPage.jsx`) links two PDFs in `public/`: `cv_Ka_Thas_english.pdf` and `cv_Ka_Thas.pdf` (Norwegian). Replace those files to update them.

- **Last updated** line on the front page (`CommitInfo.jsx`) fetches the latest `main` commit from the GitHub API in the browser.

- **Projects are notes in the Obsidian vault**: one `src/posts/projects/<Title>.md` per project. Frontmatter: `title`, `slug` (page at `/projects/<slug>`), `order` (sorted highest first on `/projects`: a new project takes the highest number under 100, + 1, so no other note changes; big priority projects use 100+ to stay above), and optional `demo` / `repo` URLs (the "Try it" / "GitHub" buttons). The body is the write-up; its first image (in `src/posts/attachments/projects/`) doubles as the card preview. `src/lib/projects.js` loads them for `ProjectsPage` (cards + `ProjectModal`), `ProjectPage` and search. **Adding a project = adding a note** there with its preview image.

- **The actual project demos are separate apps**, not part of this build. They live under `public/projects/` as **git submodules** (see `.gitmodules`) and are served at the `projects.kathas.no` subdomain — `projectsData` links point there. Run `git submodule update --init --recursive` if those directories are empty.

- **Photo gallery** (`/photos`) is fed at runtime by a `manifest.json` that Pothos publishes to a Cloudflare R2 bucket (`VITE_PHOTOS_BASE_URL`; dev falls back to `public/sample-photos/`; with the env var set, Vite's dev server proxies `/photos-bucket/*` to the bucket to avoid CORS, see `vite.config.js`). Captions are written in Pothos and come in the manifest. **RSS:** `api/photos-feed.js` builds `/photos/feed.xml` (rewrite in `vercel.json`) from the manifest on request, one item per day, cached 10 minutes on the CDN. Contract and infra setup: `docs/photos-manifest.md`. Data logic (`src/lib/photos.js`, `usePhotoManifest.js`) is kept apart from the layout: swap the `layouts` map in `PhotosPage.jsx` (each layout gets `{ groups, base, onOpen }`).

- **Visitor counter** is the other backend: `api/visit.ts` is a Vercel serverless function backed by Upstash Redis (`@upstash/redis`), incrementing the `visitor-count` key. It reads `KV_REST_API_*` env vars (Vercel KV integration) and falls back to `UPSTASH_REDIS_REST_*`. `src/components/VisitorButton.jsx` GETs the count on mount and POSTs (optimistically) on click.

- **Photo clicks and post views**: `api/stats.ts` (same Redis) counts photo opens on `/photos` (hash `photo-clicks`), blog post opens (hash `post-views`) and link clicks on `/social` (hash `social-clicks`, keyed by the link's lowercased text; `SocialCounts` context, so `LinktreeLink` elsewhere isn't tracked). A visitor (hashed IP) counts once per item per 10 minutes, at most 100 counts an hour. Client side is `src/lib/stats.js` (`track`, `useCounts`). **Dev view:** open any page with `?dev` (saved in localStorage, `?dev=off` to leave) to see a "Dev" pill next to the navbar logo (click it to leave), click counts and a green glow on photos and `/social` links, and view counts on `/blog`; your own clicks aren't counted while it is on, nor in `npm run dev`.

- **Image assets**: source images live in `src/assets/images/` (mostly `.webp`; convert with `cwebp -q 50 input.png -o output.webp`); project previews live in the vault instead. Several image manifest files (`portraitImages.js`, `stickerImages.js`, `captchaImages.js`) collect static imports into exported objects.

- **Sticker wall** (`src/posts/stickers.mdx` → `StickerWall.jsx`) shows every image in `src/posts/attachments/stickers/` (the nav stickers too). `src/lib/stickers.js` exports that list (`stickers`, `stickerByName`, `randomSticker()`) for use anywhere on the site. Add them with `npm run sticker` (clipboard), `npm run sticker -- <folder or files>`, or `npm run sticker -- <name> [file]`: it trims the transparent padding, fits each in 480px and saves a `.webp` there (`scripts/add-sticker.mjs`, uses `sharp`, falls back to macOS `sips` for HEIC). Tapping a sticker shows its comment in a bubble: one line each, in the table in `src/posts/sticker-comments.md` (`publish: false`, edit in Obsidian; the first column embeds the sticker), matched to the files by name in `lib/stickers.js` at build time. `npm run sticker` (or `node scripts/sticker-comments.mjs`) adds an empty row for every sticker the table lacks. Images already on the wall are skipped and taken names get `-2`. Claude then names the new stickers by content: first via Claude Code (`claude -p`, one call per batch, on the subscription), else the Claude API if `ANTHROPIC_API_KEY` is in `.env.local`, else they keep their file names (`--no-ai` to skip).

## Conventions

- Components are `.jsx` and authored as React 19 function components.
- **Styling is Tailwind utility classes inline in JSX**, on the site's light mint theme: `#f1fff8` background, with the `accent-green` (`#047857`) and `accent-yellow` (`#b45309`) tokens defined in `@theme` in `src/styles/global.css`. There is a dark theme too, switched off for now (`DARK_THEME` in `index.html` and `Navbar.jsx`) until the front-page sketch suits it (`.dark` on `<html>`: saved choice or system setting, set before paint in `index.html`, toggled by `ThemeToggle.jsx` in the navbar); `:root.dark` in `global.css` redefines the tokens. So use `ink` for text and lines (`text-ink/60`, `border-ink/10`) and `paper` for raised surfaces instead of black and white, and they flip by themselves; keep real `black` only for things that stay dark, like photo backdrops. Page-scoped CSS lives in `src/styles/` (`global.css`, `stickers.css`). Match the existing inline-utility style rather than adding new CSS files.
- ESLint flag config in `eslint.config.js`: `no-unused-vars` ignores PascalCase/CONSTANT identifiers (`varsIgnorePattern: '^[A-Z_]'`), so unused capitalized imports won't error. React Hooks rules are enforced.

## Git

- Commit as `Ka Thas <ka@kathas.no>` (set `git config --local user.name/user.email` first if needed). Never as Claude.
- Commit messages are a single subject line only: no body, no `Co-Authored-By` or `Claude-Session` trailers.
