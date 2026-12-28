# strykr.dev

Use Bun 1.5 or newer. Run `bun install` and `bun run dev` to edit the site. Astro requires Node.js 22.23.4 or newer.

## Lint and format

Run `bun lint` to check JavaScript and TypeScript. Run `bun fmt` to format the project, including MDX. Bun reads `.prettierrc` and delegates `.astro` files to Prettier with `prettier-plugin-astro`.

Run `bun run check` to run `bun lint`, `bun fmt --check` and `astro check`.

## Write a note

Create `notes/my-slug.mdx` from the repo root. The `notes` symlink points to `src/content/notes`. The filename becomes `/notes/my-slug/`. Subfolders become part of the URL.

```mdx
---
title: A short title
date: 2026-12-25
category: Development
description: This appears as the opening paragraph, page description and RSS summary.
app: trackable
---

Continue the article here.
```

Omit `app` for an unrelated note. App keys and card content live in `src/apps.ts`. See `notes/auslan.mdx` for a named code block with a copy button and a full-width illustration.

All MDX files in this folder are included in the build, including future dates. The newest six appear on the homepage. Each app card opens its latest article.

## Verify a release

1. Run `bun run check`.
2. Run `bun run build`.
3. Run `bun test scripts/metadata.test.js` to check the sitemap, metadata and generated images in `dist/og/`.
4. Run `bun run preview --host 127.0.0.1` on port 4321.
5. Run `bun run audit:site` with Chrome installed. Set `CHROME_PATH` if Chrome is outside the default installation directory.

The audit checks all built pages with the mobile and desktop Lighthouse presets. It saves HTML reports under `reports/` and exits unsuccessfully for any category below 100. Use `bun run audit:site / /notes/auslan/` to check specific routes.

Only `dist/` contains the deployable site. The original prototype is in `reference/index.html`.

## Deploy to Cloudflare Workers

Cloudflare Workers Builds runs `bun run build` on each push. Both deployment commands use the `web` Worker defined in `cloudflare.config.ts`.

- On `main`, `bunx cf deploy dist` publishes to https://strykr.dev.
- On other branches, `bunx cf previews deploy dist` creates or updates a preview protected by Cloudflare Access.

Run `bun run deploy --dry-run` to rebuild and validate the static assets locally. To publish production manually, follow these steps.

1. Sign in with `bunx cf login` if needed.
2. Run `bun run deploy` to rebuild and publish `dist/` to the `web` Worker.

## Manual production Lighthouse audit

Run `bun run build` to refresh the route list, then `bun run audit:production` to
check every built page on https://strykr.dev. To check only the homepage, run
`bun run audit:production /`. Install Chrome or set `CHROME_PATH` first.

The command saves mobile and desktop reports in `reports/production/` and exits
with a nonzero status if any category scores below 100.

## Production vitals report

Run `bun run build` to refresh the route list, then `bun run audit:vitals` with
Chrome and `agent-browser` installed. The scripts in `scripts/vitals/` run mobile
and desktop Lighthouse checks and collect three desktop interaction samples per
page. Open `reports/vitals/index.html` for the summary.

Keep generated output in `reports/`. Git and TypeScript ignore this directory.
