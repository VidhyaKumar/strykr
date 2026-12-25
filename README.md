# strykr.dev

Use Bun 1.5 or newer. Run `bun install` and `bun run dev` to edit the site. Astro requires Node.js 22.23.4 or newer.

## Lint and format

Run `bun lint` to check JavaScript and TypeScript. Run `bun fmt` to format the project, including MDX. Bun reads `.prettierrc` and delegates `.astro` files to Prettier with `prettier-plugin-astro`.

Run `bun run check` to run `bun lint`, `bun fmt --check` and `astro check`.

## Write a note

Create `notes/my-slug.mdx`. The filename becomes `/notes/my-slug/`.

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

All MDX files in this folder are included in the build, including future dates. The newest four appear on the homepage. Each app card opens its latest article.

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

## Production Lighthouse

After Cloudflare reports a successful `Workers Builds: web` check on main,
[Production Lighthouse](https://github.com/VidhyaKumar/strykr/actions/workflows/lighthouse.yml)
audits every built page at https://strykr.dev on mobile and desktop.
Any category below 100 fails the run. The summary lists results by device and route.
Download the HTML reports from the run’s artifacts for up to 14 days.

Use **Run workflow** on main to recheck production without deploying.
Manual `bun run deploy` runs the same checks locally after publishing, except with
`--dry-run`. Install Chrome or set `CHROME_PATH` first. Run `bun run audit:production`
after building to save reports in `reports/production/`. A failed audit leaves
the deployment live. Direct Cloudflare dashboard changes bypass both triggers.
