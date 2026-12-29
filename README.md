# Roger Jeremy’s portfolio

Astro builds the homepage and project articles as static HTML. Cloudflare serves
the files in `dist/` and runs a small Worker for article suggestions.
The portfolio uses no database.

## Local development

Use the Node.js version in [.nvmrc](.nvmrc) and npm. From the repository root, run

```sh
npm ci --ignore-scripts
npm run dev -- --background
npm run astro -- dev status
```

The status command prints the local URL. Use `npm run astro -- dev logs` to
inspect the server and `npm run astro -- dev stop` to shut it down.

Run `npm test` before publishing. It type-checks Astro and TypeScript, builds
the site, then checks project pages, links, media, drafts, metadata, and
suggestion handling with a simulated email service. [CI](.github/workflows/ci.yml) runs these checks on
pull requests and pushes to `main`. To generate just the static site, run
`npm run build`.

## Write a project

Create a Markdown file directly in [src/content/projects](src/content/projects).
Use a short, lowercase filename with hyphens. For example, `line-follower.md`
becomes `/projects/line-follower`. Keep the filename stable after publishing.

```md
---
title: Building a line-following robot
description: How I measured steering errors on tight turns.
tools: [Python, OpenCV]
year: 2026
draft: true
---

## The first experiment

Write the article here.
```

- Supply a title, description, and at least one tool. Use `##` headings to
  populate the article’s table of contents.
- Set `summary` for a shorter homepage description or `headline` for a
  different article heading. The [schema](src/content.config.ts) lists all
  supported fields. [TurtleBot](src/content/projects/turtlebot.md) shows how
  to add a repository link, an image with alt text, and a video highlight.
- Put public images and videos in `public/` and use paths such as
  `/images/projects/line-follower/track.webp`.
- Remove `draft: true` or set it to `false` to preview and publish the article.
  Drafts have no page or homepage link, including in development. Files in
  `public/` are always copied, and anyone with repository access can read the
  Markdown.

The homepage lists projects by year, newest first, then by ID. Undated projects
come last. Both the homepage and article routes use [the same query](src/projects.ts).

## Article suggestions

The [homepage form](src/components/SuggestionForm.astro) posts a single idea to
`/api/suggestions`. The [Worker](worker/index.ts) accepts up to 1,000 characters
and sends the text to Roger through Cloudflare Email Service. It does not save
or log the message. The email arrives in Roger's inbox with the subject
“Article suggestion”. Visitors don't need to supply an email address.

### Test locally

Astro alone serves the form without the Worker. To test the entire flow, run

```sh
npm run build
npx wrangler@4.177.0 dev --local --var SUGGESTION_FROM:suggestions@example.org
```

Use the local URL Wrangler prints. The [local simulator](https://developers.cloudflare.com/email-service/observability/local-development/sending/)
captures test emails and prints a path to their content. Use sample text.

### Configure delivery

1. [Verify Roger's destination address in Cloudflare](https://developers.cloudflare.com/email-service/configuration/destination-addresses/).
   The recipient in [src/contact.ts](src/contact.ts) must match the restricted
   `EMAIL` binding in [wrangler.jsonc](wrangler.jsonc).
2. On `https://roger-dev.<account>.workers.dev`, leave `SUGGESTION_FROM` unset.
   The Worker sends from `suggestions@<account>.workers.dev` automatically.
   [Cloudflare limits this sender to verified recipients](https://developers.cloudflare.com/email-service/get-started/send-emails/).
   If you rename the Worker, update the production origin in [worker/index.ts](worker/index.ts).
   For a custom domain, preview, or local test, set `SUGGESTION_FROM` explicitly.
   This override takes priority on every host. Without it, submissions outside
   the production Worker URL return HTTP 503.
3. Roger will add Turnstile separately. The form sends hidden fields along with
   the suggestion. Add [server-side verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
   in the Worker before sending email. The current rate limit allows three
   attempts per minute per IP at each Cloudflare location.

## If editing needs change

Git keeps the revision history. A Git-based editor can write to these same files
if editing in a browser becomes useful. If visitors later submit ideas that need
to be searched or moderated, store those submissions separately from the articles.

## Dependency maintenance

Run `npm audit` when updating the lockfile. As of December 29, 2026, Astro's
optional SVG optimizer depends on affected versions of
[domutils](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) and
[css-what](https://github.com/advisories/GHSA-4x64-245j-54h4). The optimizer
is disabled here. Recheck for compatible upstream fixes by January 12, 2027,
or before enabling SVG optimization.
