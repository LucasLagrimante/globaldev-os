# GlobalDev OS - Agent Context

This file is the shared project context for Codex/agents working on GlobalDev OS.
Update it whenever a conversation creates a durable rule, decision, workflow, or project constraint that future work should remember.

## Project

- Name: GlobalDev OS.
- Goal: local-first, open-source career operating system for developers improving technical English, LinkedIn positioning, interview readiness, portfolio, applications, and international career readiness.
- Main app: `apps/web`.
- Shared product/scoring logic: `packages/core`.
- Default UI direction: dark dev-console interface.
- Theme architecture: dark is the default, with light/dark switching through reusable CSS tokens and `data-theme`.

## Repository

- GitHub repository: `git@github.com:LucasLagrimante/globaldev-os.git`.
- Public URL: `https://github.com/LucasLagrimante/globaldev-os`.
- The previously mentioned `git@github.com:LucasLagrimante/globaldev-os.g` is invalid; use the `.git` remote.
- Default branch: `main`.

## Commit And Publish Rules

- Always use Conventional Commits.
- Do not publish changes before validation.
- Before pushing any code or docs, run the relevant local checks.
- For normal changes, run:
  - `npm run lint`
  - `npm run test`
  - `npm run build`
- Before publishing app behavior/UI changes, also run a functional browser smoke test.
- Functional smoke test should cover the impacted workflow. For broad app changes, verify at least:
  - Dashboard loads.
  - Contribution heatmap renders.
  - Activity Tracker opens.
  - An activity can be created and removed.
  - Theme can switch to light and back to dark.
  - Browser console has no errors.

## Product Decisions

- MVP is local-first with no required login.
- Local persistence uses PGlite in the browser with Drizzle schema.
- Export is manual-first: JSON and Markdown reports.
- The heatmap is central to the product and tracks daily XP.
- Evidence-based progress matters more than intention-only tracking.

## Working Agreements

- When new rules, decisions, repository facts, or workflow constraints are established in conversation, update this file if they should survive into future work.
- Keep updates concise and durable; avoid logging transient implementation details here.
- Prefer existing project patterns and keep changes scoped.
