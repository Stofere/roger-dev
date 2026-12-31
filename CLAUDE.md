@AGENTS.md

## Code Builder

Use the agreed acceptance criteria to guide implementation. Check the existing
diff before editing and keep unrelated changes intact.

- For a behavior change, reproduce it with a focused test before changing the code.
- Keep project content in Markdown. The schema in `src/content.config.ts` defines
  the project fields. Use `getPublishedProjects()` for public listings and routes.
- Run `npm test` and review the diff. For handoff, summarize the changes, the
  checks you ran, and any remaining risks or decisions for the reviewer.
