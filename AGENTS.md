# AGENTS.md — rules for every AI agent on this repo

This file is the single source of truth for **Claude Code** (Ben's agent) and **Gemini CLI** (friend's agent).
`CLAUDE.md` and `GEMINI.md` only point here. If a rule changes, change it **here**, in a PR both humans approve.

## Project
**Promise Keeper** — a Forge app (Jira + Confluence + Rovo) for Atlassian Codegeist 2026, category *Apps for Business Teams*.
It records promises made to customers, links them to the Jira work that delivers them, watches that work on a schedule,
and warns the promise owner before a promise breaks. Full plan: [`docs/PLAN.md`](docs/PLAN.md).
**Deadline: 22 Dec 2026, 12:00 PM PT.** Prefer working and simple over clever.

## ⚠️ Solo mode (active from 15 Dec 2026 until the friend is back)
The friend is travelling. Until this section is removed:
- **Claude Code also owns the friend's area** (`static/**`, `docs/demo/**`, `README.md`) and works on issues assigned to either human.
- Contract changes may be made with **Ben's** approval alone; tag `@potatoinmilkyway-netizen` in the PR so they see it on return.
- Reviews: Claude self-reviews against this file and the contract, Ben reviews and **merges**. Agents still never merge or push to `main`.
- `main` stays without a "1 approval required" rule while solo (Ben can't approve his own PRs). Turn it on when the friend is back.
- When the friend returns: they (and Gemini) read `git log` since 15 Dec and `docs/PLAN.md` §0, then take back `static/**` and the demo.

## Who owns what
| Area | Owner (human + agent) | Paths |
|---|---|---|
| Backend | Ben + Claude Code | `manifest.yml`, `src/**`, `seed/**`, `package.json` (root) |
| Frontend | Friend + Gemini CLI | `static/**` (each Custom UI app has its own `package.json`) |
| Demo & story | Friend + Gemini CLI | `docs/demo/**`, `README.md` |
| Shared — both must approve | both | `AGENTS.md`, `docs/CONTRACT.md`, `docs/PLAN.md`, `.github/**` |

**Never edit files outside your area.** If you need a change there, say so in your PR description or open an issue
labelled with the other area (`backend` / `frontend`).

## The contract
The UI and the backend talk **only** through Forge resolvers, defined in [`docs/CONTRACT.md`](docs/CONTRACT.md).
- Backend agent: implement resolvers exactly as written there.
- Frontend agent: call them only via `invoke()` from `static/<app>/src/api.ts`. While the backend isn't ready,
  `api.ts` returns mock data matching the contract (`VITE_USE_MOCKS=true`).
- Changing the contract = a dedicated PR touching only `docs/CONTRACT.md` (+ types), approved by both humans,
  **before** any code relies on the change.

## How to pick up work
1. Work comes from GitHub Issues. Only work on an issue your human assigned you. Read the whole issue first.
2. Branch from latest `main`: `feature/<issue-number>-<short-name>` (e.g. `feature/12-dashboard-filters`).
3. Keep PRs small (one issue per PR). Fill in the PR template, including `Closes #<n>`.
4. Before opening a PR: the code builds, lint passes, and you've tested what you changed (`forge tunnel` or `npm run dev` with mocks).
5. The **other** agent/human reviews. A **human** merges. Agents never merge, force-push, or push to `main`.

## Reviewing the other agent's PR
- Check: stays inside its owned paths, matches `docs/CONTRACT.md`, no secrets, builds.
- Leave concrete comments ("`listPromises` returns `items`, contract says `promises`"), not rewrites of their code.

## Tech conventions
- Forge, Node.js 22+ runtime, TypeScript everywhere.
- Backend: `@forge/resolver`, `@forge/api`, `@forge/kvs` (Custom Entity Store). Jira calls `asApp()` in scheduled jobs; Teamwork Graph calls are `asUser()` only (platform rule).
- Frontend: Custom UI with React 18 + Vite + `@atlaskit/*` components, `@forge/bridge`. Follow Atlassian design tokens (`@atlaskit/tokens`) — must look right in light and dark mode.
- Dates are ISO-8601 strings. IDs are strings. Statuses use the enum in the contract.
- No `console.log` left in merged code except deliberate logging in `src/` via a small `log()` helper.

## Never
- Commit secrets, API tokens, `.env` files or site URLs with credentials.
- Run `forge deploy -e production` (Ben does production deploys by hand).
- Add a new npm dependency without mentioning it in the PR description.
- Rewrite history on shared branches.
