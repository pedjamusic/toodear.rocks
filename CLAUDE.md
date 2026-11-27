# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Too Dear Rocks (toodear.rocks) is Predrag's personal website. Right now it mostly showcases old work (music releases, earlier web design), and it is expected to grow over the coming decade(s). Favor changes that keep it simple and long-lived over trendy tooling.

## Repository and deployment

- **Repo:** [github.com/pedjamusic/toodear.rocks](https://github.com/pedjamusic/toodear.rocks), **public**. It was renamed from `toodear.dev`, so treat any `toodear.dev` URL as stale. Never commit secrets or material from other projects.
- **Deploy:** Coolify builds `main` with Railpack, Site Type **Static**: `pnpm run build`, then nginx serves `dist/`. There is intentionally no `start` script; Railpack would treat it as the production start command.

## Commands

Requires Node ≥ 22.23.4 (`.nvmrc` pins 24, so run `nvm use`) and pnpm 12.

```sh
pnpm install --frozen-lockfile
pnpm dev        # Astro dev server
pnpm check      # astro check: type-checks .astro/.ts files (the only "lint"/verification step)
pnpm build      # static output to dist/
pnpm preview    # serve the built dist/
pnpm upd        # interactive upgrade of all deps to latest
```

There is no test suite and no linter/formatter config beyond `.prettierignore`. `pnpm check` plus `pnpm build` is how changes get verified.

## Architecture

- **Static Astro 7 site**, no SSR adapter. `astro.config.mjs` enables the React and MDX integrations, but neither is used by any page yet. Everything is plain `.astro` components.
- **Page shell:** every page wraps itself in `src/layouts/Layout.astro`. It imports fonts (`@fontsource` Rubik + Fira Sans), `destyle.css` (a reset), then `src/styles/global.css` and `theme.css`, and renders `Header` (the whole `<head>`, despite the name), `Navbar`, `<slot />`, and `Footer`.
- **Site data lives in `src/data/`:** `siteMetadata.ts` (title/description used by Header, Navbar, Hero) and `navigation.ts` (nav links). To add a page, create `src/pages/<name>.astro` and add an entry to `navigation.ts`.
- **Content collections:** defined in `src/content.config.ts` (import `z` from `astro/zod`; the `astro:content` export is deprecated). Entries live in `src/content/<collection>/`, and the filename is the entry `id`. A schema violation only drops the entry in `pnpm dev`, but fails `pnpm check` and `pnpm build`.
- **Discography carousel:** `Slider.astro` loads the `discography` collection (`src/content/discography/*.md`), sorts it by `order`, and renders one `Slide.astro` per entry, with the Markdown body as the slide text. Frontmatter `cover` is a path relative to the `.md` file (validated by `image()`), plus `coverAlt`, `coverCaption`, and `title`. Splide (`@splidejs/splide`) mounts in a client `<script>` against the `.splide` selector, so only one slider per page works as written.
- **Footer** reads the Astro version straight from `package.json` `dependencies.astro` (stripping `^`) to display it, so renaming or moving that dependency will break the footer.

## Styling

Vanilla CSS only. The site was migrated off Tailwind (`tailwind.config.mjs.old` and `postcss.config.mjs` with no plugins are leftovers; `*.old` is gitignored). Don't reintroduce Tailwind or utility frameworks.

- `theme.css` defines OKLCH color tokens on `:root` (each with a named hex comment) and theme maps (`--color-bg`, `--color-text`, …). `[data-theme="dark"]` and `[data-theme="coffee"]` exist, but nothing sets `data-theme` yet.
- `global.css` is mobile-first with a single breakpoint, `@media (min-width: 48em)`. Above it, `.content-grid` becomes a named-line grid: children default to the centered `greatness` column (max 48rem), `.shackless` spans wider, and `.full-width` spans edge to edge. Use these classes rather than ad-hoc widths.
- Small hand-named utilities (`.breathe`, `.center`, `.limit-width`, `.text-gradient`, `.color-gray-600`, `.smaller-text`, …) live under the `UTILITIES` comment in `global.css`.

## Gotchas

- `.gitignore` ignores everything in `/public/` except `/public/favicon/`, so `public/fonts/` and `public/favicon.ico` exist locally but are not committed. Put new tracked static assets under `public/favicon/` or, for images, in `src/images/` (processed by `astro:assets`).
- `mongodb` is a dependency and `pnpm db:run`/`db:stop` start a Homebrew MongoDB service, but no source code uses it yet.
- `pnpm-workspace.yaml` lists `apps/**` and `packages/**`, but neither directory exists. This is a single-package repo.
- `Header.astro` has a hardcoded `<meta name="description" content="Astro description">`, separate from `siteInfo.description`.
