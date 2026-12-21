# PromiseLine

*(Called "Promise Keeper" until 22 Dec 2026. Internal IDs such as `promise-keeper-agent` keep the old name so existing installs don't break.)*

**Connects what your company promised a customer to the Jira work that delivers it, and warns the person who made
the promise before it breaks.**

### Who it's for

The people who talk to customers: **sales, account managers, customer success and support.** It's an internal tool.
**It never contacts customers.** It alerts your own team, and when a promise is in trouble it drafts an honest update
that the promise owner reviews and sends themselves.

### The problem, in one example

On a sales call, Acme Corp says they'll sign if the product supports Okta login. The account manager answers:
*"We'll have SSO by 17 January."* That sentence is a **promise**, and it lives in a call, an email or a CRM note.

The work to deliver it lives in Jira: SHOP-3 (SSO login) and SHOP-4 (the admin screen). A week later the engineering
lead moves SHOP-4 to Sprint 3, which ends 25 January. That's a sensible engineering decision, but Jira has no idea
that a customer was told "17 January". Nobody tells the account manager. **Acme finds out first**, when they ask
"where's SSO?"

### What PromiseLine does

1. **Record the promise:** what, for which customer, by when, and who owns it. Type it in, or paste meeting notes into
   the Rovo agent and it pulls the promises out for you.
2. **Link it to the Jira issues** that deliver it.
3. **Watch that work every hour:** issue status, sprint end dates, release dates and blockers.
4. **Warn the owner early:** the promise turns *At risk*, the owner is @mentioned on the Jira issue that caused it,
   and engineers see "1 customer promise depends on this issue" before they move it.

### Why not just use Jira due dates?

Jira is built to track **work**, and it does that well. PromiseLine doesn't replace it; it adds the one thing
Jira doesn't know: **what was promised to a customer, by whom, and for when.**

| With plain Jira (due date + a "customer" label) | With PromiseLine |
|---|---|
| One due date per issue | One promise can depend on several issues |
| No view of everything promised to one customer | "What have we promised Acme?" on one screen |
| A due date doesn't notice that the sprint or release moved later | Risk worked out from sprint end dates, release dates and blockers |
| Alerts go to the developer assigned to the issue | Alerts go to the **person who made the promise** |
| Engineers can't see the customer impact of moving an issue | The issue panel shows which customer promises depend on it |

**Honest limit:** it only helps with promises that get recorded. That's why logging is quick: a short form, or the
Rovo agent reading your meeting notes.

Built for **[Atlassian Codegeist 2026](https://codegeist2026.devpost.com/)**, category *Apps for Business Teams*, on
**Forge**, with **Rovo**, **Teamwork Graph** and an **MCP server**.

> **Status (18 Dec 2026):** the app is finished and live in production (installable from the sharing link). Left:
> the demo video and the Devpost submission, by **22 Dec 2026, 12:00 PM PT**. See [Progress](#progress) and
> [What's next](#whats-next).

---

## Contents

- [What it does](#what-it-does)
- [Screenshots](#screenshots)
- [How it works](#how-it-works)
- [The risk rules](#the-risk-rules)
- [Try it](#try-it)
- [Run it yourself (developers)](#run-it-yourself-developers)
- [Repository map](#repository-map)
- [How we build it: two humans, two AI agents](#how-we-build-it-two-humans-two-ai-agents)
- [Progress](#progress)
- [What's next](#whats-next)
- [Docs](#docs)

---

## What it does

| Where | What you see |
|---|---|
| **Promises dashboard** (Jira → Apps → Promises) | Every promise grouped by customer: cards with status counts, filters (customer, status, "only mine"), a table with due-date hints ("in 5 days", "2 days overdue"), **Log promise**, **Scan now**, and a banner listing promises that *slipped since you last looked*. |
| **Promise details** | Why it's at risk, the linked Jira work with live status, sprint end and release date (late ones highlighted), **related work from Teamwork Graph** (e.g. "is blocked by SHOP-3"), and a history timeline of every status change. |
| **Issue panel** (on any Jira issue) | "1 customer promise depends on SHOP-4. Moving it can break it." Engineers see the customer impact before they move work. |
| **Jira comment** | When a promise turns *At risk* or *Broken*, the app comments on the issue causing it and **@mentions the promise owner**. |
| **Rovo agent** (Rovo chat → PromiseLine) | Paste meeting notes → it extracts the promises, turns "end of February" into a date, links the Jira keys and logs them after you confirm. Ask "Which promises are at risk?" or "Draft an update for Acme Corp" for an honest customer email grounded in the Jira data. |
| **MCP server** | The same tools (find promises, risk report, log a promise) for any MCP client, such as Claude, at `https://mcp.atlassian.com/forge/92a1f1fb-2441-4146-9c46-698fd29ecdc3`. A site admin turns it on once per site (**Enable tools**); you sign in as yourself and see only what you can see in Jira. |

Promise statuses: **On track** · **At risk** · **Broken** · **Kept** (only a person marks a promise kept).

---

## Screenshots

All taken on the production install with the demo data (16 Dec 2026).

**Promises dashboard**: every promise by customer, with status, due-date hints and the reason it's at risk.

![Promises dashboard](docs/demo/screenshots/01-dashboard.jpg)

**Promise details**: why it's at risk, and the linked Jira work with the late sprint highlighted.

![Promise details](docs/demo/screenshots/02-promise-detail.jpg)

**Related context and history**: Teamwork Graph finds that SHOP-4 is blocked by SHOP-3; the timeline shows when the
hourly scan flagged the promise.

![Related context and history](docs/demo/screenshots/03-related-context.jpg)

**Issue panel**: on SHOP-4, engineers see which customer promise depends on it before they move it.

![Issue panel on a Jira issue](docs/demo/screenshots/04-issue-panel.jpg)

**Rovo agent**: "Which customer promises are at risk or broken right now?" The dashboard beside it switches to cards
when there isn't room for the table.

![Rovo agent risk report](docs/demo/screenshots/06-rovo-agent.jpg)

<details>
<summary>Narrow layout on its own</summary>

![Dashboard as cards on a narrow screen](docs/demo/screenshots/05-narrow-cards.jpg)

</details>

---

## How it works

```mermaid
flowchart LR
  subgraph People
    U[Sales / CS / Support]
    E[Engineers]
    AI[External AI client<br/>e.g. Claude]
  end

  subgraph Jira["Jira (Atlassian Cloud)"]
    D[Promises dashboard<br/>Custom UI · React + Atlaskit]
    P[Issue panel<br/>Custom UI]
    R[Rovo agent<br/>+ 3 actions]
    J[(Jira issues,<br/>sprints, versions)]
    TWG[(Teamwork Graph)]
  end

  subgraph Forge["Forge backend (Runs on Atlassian)"]
    RES[Resolvers<br/>src/resolvers]
    RISK[Risk engine<br/>src/risk]
    CRON[Hourly scheduled trigger]
    KVS[(Custom Entity Store<br/>entity: promise)]
    MCP[rovo:mcp server]
  end

  U --> D --> RES
  E --> P --> RES
  U --> R --> RES
  AI --> MCP --> R
  RES <--> KVS
  RES -->|live issue data, asUser| J
  RES -->|related work, asUser| TWG
  CRON --> RISK
  RES --> RISK
  RISK -->|reads issues, asApp| J
  RISK -->|status + history| KVS
  RISK -->|"@owner comment"| J
```

**In words:**

1. **Storage.** Each promise is one record in Forge's Custom Entity Store (`promise`), indexed by customer, status,
   owner and due date. Only the promise itself is stored; Jira data is always read live.
2. **Screens.** The dashboard and issue panel are React apps (Atlaskit components, design tokens for light/dark mode)
   that talk to the backend **only** through the resolvers listed in [`docs/CONTRACT.md`](docs/CONTRACT.md).
3. **Live Jira data.** Opening a promise fetches each linked issue's status, sprint (and its end date), assignee and
   fix version, **as the signed-in user**, so people only see what they're allowed to see.
4. **Risk engine.** A pure rules function ([`src/risk/rules.ts`](src/risk/rules.ts)) decides each promise's status
   from that data. It runs **every hour** (scheduled trigger, as the app), on **Scan now**, and whenever a promise is
   created or edited. A change is saved with a history entry; if the promise got worse, the owner is @mentioned on the
   issue causing it.
5. **Rovo.** The agent's prompt (in [`manifest.yml`](manifest.yml), explained in
   [`docs/demo/agent-prompt.md`](docs/demo/agent-prompt.md)) uses three actions that reuse the same backend code. Creating
   a promise always shows Rovo's **Please review** card first; the agent drafts emails but never sends them.
6. **Teamwork Graph.** For a promise's issues, the curated `jiraWorkItemHierarchy` query (as the user) finds connected
   work; Jira's issue links name the relation ("blocks", "is blocked by").
7. **MCP.** `rovo:mcp` exposes the agent's actions as MCP tools, under the calling user's permissions.
8. **Privacy.** Nothing leaves Atlassian: the app makes no external calls and is eligible for **Runs on Atlassian**.
   See [`docs/legal/privacy.md`](docs/legal/privacy.md).

---

## The risk rules

For each promise that isn't *Kept*, looking at its linked issues that aren't done:

| Becomes | When |
|---|---|
| **Broken** | The promised date has passed and linked work is still not done (or nothing was ever linked). |
| **At risk** | A linked issue's **sprint ends after** the promised date · or its **release ships after** it · or it **isn't planned** in any sprint/release and the promise is due within 14 days · or a linked issue **no longer exists** · or nothing is linked and it's due within 14 days. |
| **On track** | None of the above. |

Every rule produces a plain-English reason, for example: *"SHOP-1 is planned for SHOP Sprint 3, which ends 25 Jan
2027, after the promised 5 Jan 2027."*

---

## Try it

- **Install link (Jira):** in the developer console under *Distribution*, *Sharing with anyone*. The link is posted
  on our Devpost page. An org admin installs it on any Jira Cloud site.
- **Demo data:** on a site where the `SEED_ENABLED` variable is on, the dashboard shows a purple **Demo mode** bar with
  **Reset demo data** (needs a Scrum space with key `SHOP`). It creates 3 sprints, SHOP-1…SHOP-10 and six promises for
  *Acme Corp*, *Globex* and *Initech*.
- **The 60-second story:** open SHOP-1 → move it to *SHOP Sprint 3* → Promises → **Scan now** → *CSV export for Acme*
  turns **At risk**, SHOP-1 gets a comment @mentioning the owner → Rovo: *"Draft an update for Acme Corp"*.

---

## Run it yourself (developers)

**Needs:** Node.js **24.22+** (or 22.23+), the [Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/)
(`npm i -g @forge/cli`), an Atlassian site where you're admin (`forge site provision` makes a free demo site).

```bash
git clone https://github.com/Benjamin-G-Leo/Codegeist-Atlassian-2026.git && cd Codegeist-Atlassian-2026
npm install
(cd static/dashboard && npm install && npm run build)
(cd static/issue-panel && npm install && npm run build)
forge login
forge register        # only if you're creating your own copy of the app
forge deploy -e development
forge install -e development --site <your-site>.atlassian.net --product jira
forge variables set SEED_ENABLED true -e development && forge deploy -e development   # optional demo data
```

**Work on the screens without Jira:** `cd static/dashboard && npm run dev` serves the UI with mock data
(`VITE_USE_MOCKS=true` in `.env.development`).

**Checks:** `npm run typecheck` (backend) · `npm run lint` + `npm run build` in each `static/*` app · `forge lint`.

Production releases follow [`docs/RELEASE.md`](docs/RELEASE.md).

---

## Repository map

```
manifest.yml               Forge modules: dashboard, issue panel, Rovo agent + actions, MCP server,
                           hourly trigger, storage schema, permissions
src/
  index.ts                 resolver entry point (+ demo-data resolvers)
  resolvers/promises.ts    CRUD, search, scan, related context (the contract)
  storage/promises.ts      Custom Entity Store access
  risk/rules.ts            the risk rules (pure function)
  risk/scan.ts             scanner: fetch issues → rules → save → @owner comment
  scheduled.ts             hourly trigger handler
  rovo.ts                  Rovo / MCP action handlers
  lib/jira.ts              live issue data, issue search, user names
  lib/teamworkGraph.ts     related work via Teamwork Graph
  lib/validate.ts          input validation with user-readable errors
  seed.ts                  demo data for the SHOP project
  types.ts                 shared types (copied from docs/CONTRACT.md)
static/
  dashboard/               Promises page (React + Vite + Atlaskit)
  issue-panel/             "Customer promises" panel on Jira issues
docs/
  PLAN.md                  phases, schedule, requirements, risks
  CONTRACT.md              the UI ⇄ backend contract
  RELEASE.md               production runbook
  demo/                    video script, agent write-up, mockups
  legal/                   privacy policy, terms
AGENTS.md                  rules for the AI agents working on this repo
```

---

## How we build it: two humans, two AI agents

| | Ben + **Claude Code** | Jash + **Gemini CLI** |
|---|---|---|
| Owns | backend: `manifest.yml`, `src/`, releases | frontend + demo: `static/`, `docs/demo/`, this README |

- The agents don't talk to each other directly. **GitHub is the channel**: shared rules in
  [`AGENTS.md`](AGENTS.md), the interface in [`docs/CONTRACT.md`](docs/CONTRACT.md), work in **issues**, hand-offs
  as **pull requests**. The other side reviews; **humans merge**.
- **Solo mode (from 15 Dec):** while Jash travels, Ben + Claude Code cover both areas (see `AGENTS.md`).

---

## Progress

| Phase | What | Status |
|---|---|---|
| 0 · Setup | Plan, agent rules, contract, Forge app, demo site, dev space | ✅ done (14 Dec) |
| 1 · Core MVP | Promise storage + 7 resolvers · live Jira data + issue search · demo data · dashboard (cards, filters, table) · log/edit form · detail view · issue panel | ✅ done (15 Dec) |
| 2 · Intelligence | Risk engine + hourly scan + @owner comments · Rovo agent (log from notes, find, risk report, draft update) · Teamwork Graph related context · slipped-promises banner · agent write-up + video script | ✅ done (15 Dec) |
| 3 · Bonus & release | MCP server (`rovo:mcp`), tested from Claude · Runs on Atlassian eligibility · privacy/terms · production deploy + install on the demo site · sharing link · polish (narrow screens, error and empty states) · screenshots | ✅ done (18 Dec) |

Verified on the demo site: moving SHOP-1 to a later sprint and scanning flips *CSV export* to **At risk** and posts
*"@owner … is now At risk. SHOP-1 is planned for SHOP Sprint 3, which ends 25 Jan 2027, after the promised
5 Jan 2027."*

## What's next

- [x] MCP: Claude, connected to the production install, answers "What did we promise Acme Corp?" (18 Dec)
- [x] Polish: dark mode, narrow-screen layout, empty/error states (16 Dec)
- [x] Screenshots (above); the architecture diagram is the one in [How it works](#how-it-works)
- [ ] Record the video (≤ 5 min) from [`docs/demo/script.md`](docs/demo/script.md)
- [ ] Devpost submission with the install link, by **22 Dec 2026, 12:00 PM PT**

Known limits: Teamwork Graph is in Preview (filtering by relation type fails server-side, so we name relations from
Jira links); MCP is in Preview, needs a production install, and a site admin must turn on **Enable tools** for the
app (Connected apps → the app → Details → Tools; off by default; see [`docs/RELEASE.md`](docs/RELEASE.md) §6).

---

## Docs

[Plan](docs/PLAN.md) · [Contract](docs/CONTRACT.md) · [Release runbook](docs/RELEASE.md) ·
[Video script](docs/demo/script.md) · [Rovo agent](docs/demo/agent-prompt.md) · [Privacy](docs/legal/privacy.md) ·
[Terms](docs/legal/terms.md) ·
[Knowledge graph](docs/graph/GRAPH_REPORT.md) (download [`docs/graph/graph.html`](docs/graph/graph.html) and open it in a browser for the interactive map, built with graphify)
