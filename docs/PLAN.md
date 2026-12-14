# Promise Keeper — Team Plan (Codegeist 2026)

> **Deadline: Tuesday 22 Dec 2026, 12:00 PM PT** (per Atlassian's community announcement — confirm on Devpost).
> Re-planned on 14 Dec (setup started 2 days late) → **8 days**. Submission-ready on **21 Dec**; 22 Dec morning is buffer.

**Category:** Apps for Business Teams
**Bonus prizes targeted:** Rovo agents · Atlassian MCP (`rovo:mcp`) · Teamwork Graph · (stretch) Marketplace

---

## 1. The product

Sales, customer-success and support people make promises to customers ("SSO ships by March"). The work lives in Jira; the promise lives in someone's head, a CRM note or a Confluence page. **Promise Keeper** records every promise (who, what, by when, which customer), links it to the Jira work that delivers it, watches that work on a schedule, and warns the owner *before* the customer notices a slip — with a drafted customer update ready to send.

### What the demo must show
1. Paste meeting notes into the Rovo agent → it extracts promises and links them to Jira issues.
2. **Promises dashboard** (Jira global page): grouped by customer, status On track / At risk / Broken / Kept.
3. **Issue panel** on SHOP-42: "1 customer promise depends on this issue".
4. Move SHOP-42 to a later sprint → **risk scan** flags *At risk*, comments @owner with the reason.
5. "Draft an update for Acme" → agent writes an honest customer email.
6. External MCP client: "What did we promise Acme?" (MCP bonus).

---

## 2. Team: two humans, two agents

| | **Ben + Claude Code** | **Friend + Gemini CLI** (Google AI Pro) |
|---|---|---|
| Role | Backend lead, release owner | Frontend lead, demo & story owner |
| Owns | `manifest.yml`, `src/**`, `seed/**` | `static/**`, `docs/demo/**`, `README.md` |
| Builds | Storage, resolvers, Jira linking, risk scanner, Rovo agent + actions, Teamwork Graph, MCP, deploys | Dashboard, promise drawer, issue panel, agent prompt text, demo script, video, Devpost copy |
| Side tools | — | AI Studio for mockups, prompt testing, image assets |

### How the agents coordinate (no direct chat — GitHub is the channel)
- **`AGENTS.md`** = shared rules both agents load automatically (`CLAUDE.md` and `GEMINI.md` import it).
- **`docs/CONTRACT.md`** = the only interface between UI and backend. Frontend builds against mocks of it; backend implements it. Changes go through a contract-only PR both humans approve.
- **GitHub Issues** = task board. Labels: `backend`, `frontend`, `demo`, `setup`, `bonus`, `phase-0`…`phase-4`. Humans assign; agents only work on assigned issues.
- **Pull requests** = hand-off. Claude reviews Gemini's PRs and vice versa (agent comments + human glance). **Humans merge. Agents never merge or push to `main`.**
- **Daily 15-min human sync** (call/chat): move issues, unblock, decide contract changes.

### A typical loop
```
Human assigns issue #14 → tells their agent "work on #14"
  → agent branches feature/14-…, codes inside its folders, tests, opens PR (template)
  → other human asks their agent "review PR #22 against AGENTS.md and the contract"
  → fixes → a human merges → issue auto-closes
```

---

## 3. Phases (issues are created on GitHub for Phases 0–1; later phases get issues as we reach them)

### Phase 0 — Setup & contract (Mon 14 Dec)
| Ben + Claude | Friend + Gemini |
|---|---|
| Demo site via `forge site provision` (done: one-atlas-zgpl.atlassian.net), confirm Rovo on | Own dev site, Node 22+, Forge CLI, `forge login` |
| Forge CLI, `forge create` (Custom UI), push skeleton | Install Gemini CLI, clone repo, confirm it loads `AGENTS.md` |
| Add friend as app contributor; branch protection on `main` | Mockups of dashboard, drawer, issue panel (AI Studio) |
| Request Teamwork Graph API access/scopes | Scaffold `static/dashboard` + `static/issue-panel` with mocks |
| **Both:** review & approve `docs/CONTRACT.md` v0.1, fill friend's username in `CODEOWNERS` | |

**Exit:** skeleton installs on Ben's site; UI renders mock data with `npm run dev`.

### Phase 1 — Core MVP (Tue 15 – Wed 16 Dec)
| Ben + Claude | Friend + Gemini |
|---|---|
| Custom Entity Store `promise` + indexes | Dashboard: customer groups, lozenges, filters |
| CRUD resolvers, `listCustomers`, `getPromisesForIssue`, `searchIssues` | "New promise" modal with issue picker |
| Jira data for linked issues (status, sprint, fix version) | Promise detail drawer (linked issues, history) |
| `jira:globalPage` + `jira:issuePanel` modules wired to `static/` builds | Issue panel UI |
| Seed script (Acme / Globex / Initech, ~10 issues, 2 sprints) | Switch mocks → real `invoke`, test with `forge tunnel` |

**Exit:** create a promise in the UI → shows on dashboard and issue panel on the real site.

### Phase 2 — Intelligence (Thu 17 – Fri 18 Dec)
| Ben + Claude | Friend + Gemini |
|---|---|
| Risk engine rules + hourly `scheduledTrigger` + `scanNow` | Risk reasons, "Scan now", history timeline, at-risk banner |
| Issue comment @owner on status change | "Related context" section (TWG) |
| `rovo:agent` + actions: log, find, risk report, draft update | Write & test agent prompt + conversation starters → PR as text in `docs/demo/agent-prompt.md` |
| Teamwork Graph `getRelatedContext` (asUser) | Demo script v1 |

**Exit:** moving an issue to a later sprint flips a promise to *At risk* within one scan; agent can log/find/draft.

### Phase 3 — Bonus & polish (Sat 19 – Sun 20 Dec)
| Ben + Claude | Friend + Gemini |
|---|---|
| `rovo:mcp` exposing find/log/risk-report; test from MCP client | Empty/loading/error states, dark mode, copy pass |
| (Stretch) Teamwork Graph connector writing promises | Screenshots, architecture diagram |
| Permission checks, logging cleanup | (Stretch) Marketplace listing copy, logo, privacy policy |
| Production deploy on clean demo site + distribution link | |

**Exit:** full flow works on a fresh install from the distribution link.

### Phase 4 — Ship (Sun 21 – Tue 22 Dec AM)
- **Both:** rehearsal on the clean site from the seed script. Bug fixes only.
- **Friend:** record + edit video (< 5 min), YouTube **public**.
- **Ben:** requirements explanation + bonus-prize write-ups; test install link in incognito.
- **Both:** fill Devpost on 21 Dec evening; submit by **22 Dec 09:00 PT**.

---

## 4. Requirements checklist

### Accounts
- [ ] Atlassian account ×2. Demo site: `forge site provision` (the web signup asks for a corporate email; the CLI doesn't)
- [ ] Developer Space "Promise Keeper" (created) — add friend as app contributor in the developer console
- [ ] Rovo enabled on the demo site
- [ ] Teamwork Graph API access/scopes (EAP/Preview — check)
- [ ] Site admin on demo site (to enable external MCP access)
- [ ] GitHub: friend added as collaborator; branch protection on `main` (1 approving review)
- [ ] Devpost (both on one submission), YouTube channel
- [ ] (Stretch) Marketplace vendor account

### Tools
- [ ] Node.js **22.23.4+ or 24.22.1+** (Forge CLI 16 refuses older) and git (both). Ben: Node 24.24 via nvm.
- [ ] Forge CLI: `npm i -g @forge/cli`, then `forge login` (both)
- [ ] Ben: Claude Code · Friend: Gemini CLI (`npm i -g @google/gemini-cli`, sign in with the Google AI Pro account) + AI Studio
- [ ] GitHub CLI `gh` (lets agents read issues/PRs and leave reviews) — `brew install gh` then `gh auth login` (both)
- [ ] Screen recorder + editor (OBS / QuickTime + CapCut / DaVinci)

### Tech stack
- Forge (Node 22 runtime), Custom UI (React + Vite + Atlaskit + tokens), `@forge/bridge`, `@forge/api`, `@forge/resolver`, `@forge/kvs`
- Modules: `jira:globalPage`, `jira:issuePanel`, `scheduledTrigger`, `rovo:agent`, `action`, `rovo:mcp`, (stretch) Teamwork Graph connector
- Jira REST v3 + Agile API, Teamwork Graph GraphQL (`asUser`)

### Key docs
- Forge: https://developer.atlassian.com/platform/forge/
- Rovo MCP module: https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/
- Teamwork Graph API: https://developer.atlassian.com/platform/forge/call-the-teamwork-graph-api/
- Distribution: https://developer.atlassian.com/platform/forge/distribute-your-apps/

---

## 5. Demo video outline (≤ 4:30)
1. **0:00 Problem** (30 s) — "Sales promised Acme a feature. Engineering slipped. Acme found out first."
2. **0:30 Log** (45 s) — paste meeting notes into the agent → promises extracted and linked.
3. **1:15 Dashboard** (30 s) — customers, statuses, issue panel.
4. **1:45 Slip** (60 s) — move SHOP-42 to next sprint → Scan → At risk, comment @owner.
5. **2:45 Act** (45 s) — "Draft an update for Acme".
6. **3:30 Bonus** (45 s) — MCP query; Teamwork Graph related context.
7. **4:15 Close** (15 s) — who it's for, why it matters.

---

## 6. Risks & fallbacks
| Risk | Fallback |
|---|---|
| Teamwork Graph access not granted in time | Feature flag off; `available: false` in contract; still compete for Rovo + MCP |
| External MCP access unavailable | Show `rovo:mcp` tools via Rovo chat; explain in video |
| Agents produce conflicting code | Folder ownership + contract-only PRs; humans merge |
| Running out of time | Cut: TWG connector → external MCP demo → Marketplace. Never cut: dashboard, risk scan, agent, video |
