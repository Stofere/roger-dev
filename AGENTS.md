## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Engineering workflow

- Codex designs the change, defines acceptance tests, and delegates implementation to Claude Opus 5.6 as Code Builder.
- Claude implements the agreed scope and reports the checks it ran. Codex reviews the diff, verifies the behavior, and reports any remaining risks.
- Use `npm test` for type checking, a production build, and the site tests. Keep local changes separate from publishing.
- Keep project articles in Git as validated Markdown. Preserve published URLs and exclude drafts from both listings and routes.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
