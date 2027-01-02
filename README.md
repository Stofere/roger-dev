# Roger Jeremy’s portfolio

Astro builds the homepage and project articles as static HTML. Cloudflare serves
the files in `dist/`. The portfolio uses no server code and no database.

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
the site, then checks project pages, links, media, drafts, and metadata.
[CI](.github/workflows/ci.yml) runs these checks on pull requests and pushes to
`main`. To generate just the static site, run `npm run build`.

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

## Add a freelance website

Create a Markdown file in [src/content/websites](src/content/websites) with the
same fields as [Protego](src/content/websites/protego-detailing.md). The
homepage shows it under Freelance Websites and links to the live site. It has no
page of its own.

Put the screenshot in `public/images/websites/`. A 3:2 picture, for example
1440 × 960, is shown without cropping. Set `draft: true` to hide the website.

## If editing needs change

Git keeps the revision history. A Git-based editor can write to these same files
if editing in a browser becomes useful.

## Dependency maintenance

Run `npm audit` when updating the lockfile. As of December 29, 2026, Astro's
optional SVG optimizer depends on affected versions of
[domutils](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) and
[css-what](https://github.com/advisories/GHSA-4x64-245j-54h4). The optimizer
is disabled here. Recheck for compatible upstream fixes by January 12, 2027,
or before enabling SVG optimization.
