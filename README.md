<div align="center">

<img src="static/dashboard/public/icon.svg" width="88" alt="PromiseLine logo">

# PromiseLine

**Connects what you promised a customer to the Jira work that delivers it,<br>and warns the person who made the promise before it breaks.**

[![Codegeist 2026](https://img.shields.io/badge/Codegeist_2026-Apps_for_Business_Teams-1D7AFC)](https://devpost.com/software/promise-keeper-0aukxc)
![Atlassian Forge](https://img.shields.io/badge/Atlassian-Forge-0052CC)
![Rovo agent](https://img.shields.io/badge/Rovo-agent-5B6CF9)
![Teamwork Graph](https://img.shields.io/badge/Teamwork_Graph-connected-5B6CF9)
![MCP](https://img.shields.io/badge/Atlassian_MCP-3_tools-5B6CF9)
![Runs on Atlassian](https://img.shields.io/badge/Runs_on_Atlassian-eligible-22A06B)

[**Watch the demo**](https://youtu.be/HorZeSEWx70) · [**Devpost entry**](https://devpost.com/software/promise-keeper-0aukxc) · [**Try it**](#try-it) · [**How it works**](#how-it-works) · [**Explore the code**](docs/graph/README.md)

<a href="https://youtu.be/HorZeSEWx70"><img src="docs/demo/screenshots/00-video.jpg" width="720" alt="Watch the PromiseLine demo on YouTube (3:31)"></a>

*3½-minute demo on YouTube*

</div>

---

## For judges

| Criterion | Where to look |
|---|---|
| **Technological implementation** | One [`manifest.yml`](manifest.yml) wires up two Custom UI modules, an hourly trigger, a Rovo agent, three actions and an MCP server. Start with the [risk rules](src/risk/rules.ts), the [scanner](src/risk/scan.ts) and [Teamwork Graph](src/lib/teamworkGraph.ts). |
| **Design** | [Screenshots](#screenshots) and the [video](https://youtu.be/HorZeSEWx70). Built with Atlaskit; works in light and dark mode and on narrow screens. |
| **Potential impact** | [The problem](#the-problem), and [who it's for](#who-its-for). |
| **Innovation** | [How it compares](#how-it-compares) with due-date apps, CRM connectors, roadmap tools and support tools. |
| **Presentation** | The [video](https://youtu.be/HorZeSEWx70) shows the full loop: promise, slip, warning, customer update. |
| **Bonus: Best Agents** | The [Rovo agent](docs/demo/agent-prompt.md): what it does, why its prompt is written that way, and inputs to try. |

**Short on time?** Watch the [moment a promise slips](https://youtu.be/HorZeSEWx70?t=112), then follow the [2-minute tour](#try-it).

## The problem

On a sales call, a customer says they'll sign if the product supports single sign-on. The account manager answers:
*"No problem, you'll have it by 23 January."* That's a **promise**, and it lives in a call, an email or a CRM note.

The work to deliver it lives in Jira. A week later, engineering moves part of it to a sprint that ends on
31 January. It's a sensible decision, but Jira has no idea that a customer was told the 23rd. Nobody tells the account
manager, and **the customer finds out first**.

## Who it's for

The people who talk to customers: **sales, account managers, customer success and support.** PromiseLine is an internal
tool. It never contacts customers; it warns *your* team while there's still time to act.

## What it does

1. **Log the promise.** What, for which customer, and by when. Use a short form, or paste meeting notes into the Rovo
   agent: it finds the promises, turns "end of February" into a date and links the Jira work. Nothing is saved until
   you confirm.
2. **Link it to the Jira work** that delivers it. One promise can depend on several issues.
3. **Get warned early.** Every hour, PromiseLine checks sprint dates, release dates and issue status. If the work slips
   past the promised date, the promise turns **At risk**, and its owner is @mentioned on the issue that caused it.
4. **Put it right.** Ask the agent to *"Draft an update for Acme Corp"*. It writes an honest email from the live Jira
   data, for you to review and send.

## Screenshots

**The moment a promise slips.** Work moved to a later sprint, and the dashboard says so.

![Dashboard showing one promise that slipped](docs/demo/screenshots/01-dashboard.jpg)

<table>
<tr>
<td width="50%"><b>Why it's at risk</b><br>The reason, and the linked Jira work with the late sprint highlighted.<br><br><img src="docs/demo/screenshots/02-promise-detail.jpg" alt="Promise details with the reason it is at risk"></td>
<td width="50%"><b>The owner is told</b><br>An @mention on the Jira issue that caused it.<br><br><img src="docs/demo/screenshots/07-owner-comment.jpg" alt="Jira comment mentioning the promise owner"></td>
</tr>
<tr>
<td><b>Engineers see it too</b><br>"1 customer promise depends on SHOP-4. Moving it can break it."<br><br><img src="docs/demo/screenshots/04-issue-panel.jpg" alt="Customer promises panel on a Jira issue"></td>
<td><b>The Rovo agent drafts the update</b><br>Honest, and based on live Jira data.<br><br><img src="docs/demo/screenshots/06-rovo-agent.jpg" alt="Rovo agent drafting a customer update"></td>
</tr>
<tr>
<td><b>What else could hold it up</b><br>Teamwork Graph finds the blocker; the history shows every change.<br><br><img src="docs/demo/screenshots/03-related-context.jpg" alt="Related context from Teamwork Graph and the promise history"></td>
<td><b>Narrow screens</b><br>The table becomes cards when space is tight.<br><br><img src="docs/demo/screenshots/05-narrow-cards.jpg" alt="Dashboard as cards in a narrow layout"></td>
</tr>
</table>

## Try it

**You need** a Jira Cloud site where you're an admin, with Rovo enabled. The install link is in our Devpost submission.

1. **Install** the app, then open **Apps → Promises** in Jira.
2. **Load sample data.** Create a Scrum space with the key `SHOP`, go back to Promises and click **Load demo data**. You
   get 3 sprints, 10 issues and 6 promises for Acme Corp, Globex and Initech.
3. **Make a promise slip.** Open *CSV export for the orders report*, change its sprint to **SHOP Sprint 3**, then go back
   to Promises and click **Scan now**. *CSV export available* turns **At risk**, with the reason.
4. **Look at the issue again.** PromiseLine has commented and @mentioned the promise owner.
5. **Ask the agent.** Open **Ask Rovo**, switch to **PromiseLine** and try *"Draft an update for Acme Corp"*.

<details>
<summary><b>Use it from an MCP client (optional)</b></summary>

1. In [admin.atlassian.com](https://admin.atlassian.com), open your site → **Connected apps** → **PromiseLine** →
   **Details**. At the bottom, under **Tools**, click **Enable tools**. It's off by default.
2. Add `https://mcp.atlassian.com/forge/92a1f1fb-2441-4146-9c46-698fd29ecdc3` to your MCP client, sign in and choose
   your site.
3. Ask *"What did we promise Acme Corp?"*

</details>

**No sample data?** Click **Log promise** and link any of your own issues.

## How it works

```mermaid
flowchart TB
  CF["Sales, account managers,<br/>success, support"]
  EN["Engineers"]
  AI["Any MCP client"]

  subgraph UI["In Jira"]
    D["Promises dashboard"]
    P["Issue panel"]
    R["Rovo agent"]
  end

  subgraph BE["Forge backend"]
    ACT["3 actions<br/>log · find · risk report"]
    API["Resolvers"]
    RISK["Risk engine"]
    CRON["Hourly trigger"]
    DB[("Promises<br/>Forge storage")]
  end

  subgraph AT["Atlassian platform"]
    J[("Issues, sprints,<br/>releases")]
    TWG[("Teamwork Graph")]
  end

  CF --> D & R
  EN --> P
  AI -->|MCP| ACT
  D --> API
  P --> API
  R --> ACT --> API
  CRON --> RISK
  API --> RISK
  API <--> DB
  RISK --> DB
  API --> J
  API --> TWG
  RISK -->|"reads dates, @mentions owner"| J
```

- **One set of rules.** The dashboard, issue panel, Rovo agent and MCP tools share the same backend, so they agree.
- **Always live.** Only the promise is stored. Issue status, sprints and releases are read from Jira each time.
- **Respects permissions.** Jira data is read as the signed-in user; only the background scan runs as the app.
- **Stays on Atlassian.** The app makes no external calls and is eligible for *Runs on Atlassian*
  ([privacy](docs/legal/privacy.md)).

### The risk rules

One function, [`src/risk/rules.ts`](src/risk/rules.ts), decides every status and explains it in plain English: *"SHOP-1 is
planned for SHOP Sprint 3, which ends 31 Jan 2027, after the promised 11 Jan 2027."*

| Status | When |
|---|---|
| **On track** | None of the rules below apply. |
| **At risk** | A linked issue's sprint ends, or its release ships, after the promised date. Also when the promise is due within 14 days and its work isn't planned or linked, or a linked issue no longer exists. |
| **Broken** | The promised date has passed and the work isn't done, or no work was ever linked. |
| **Kept** | Only a person can mark a promise as kept. |

## How it compares

Some tools come close. The difference is where they start.

| Type of tool | What it watches | What PromiseLine adds |
|---|---|---|
| **Jira due dates, due-date apps** | The date on one ticket | One promise across several issues, checked against sprint and release dates |
| **CRM connectors** | Records copied between systems | The promise itself, linked to the work, with a warning when it slips |
| **Roadmap tools** | Features and timelines | What one named customer was told, and by whom |
| **Support tools** | Promises made in support tickets | Promises made on calls and in meetings, with no service desk needed |

**An honest limit:** PromiseLine only helps with promises that get logged. That's why logging takes one short form, or a
paste into the Rovo agent.

## Built with

| Area | Technology |
|---|---|
| **Platform** | Atlassian Forge, Node.js 24, TypeScript |
| **Jira** | `jira:globalPage`, `jira:issuePanel`, Jira REST and Agile APIs |
| **AI** | `rovo:agent`, three `action` modules, `rovo:mcp` |
| **Data** | Custom Entity Store, Teamwork Graph API, hourly `scheduledTrigger` |
| **Frontend** | React 18, Vite, Atlaskit with Atlassian design tokens |

**Known limits.** Teamwork Graph and `rovo:mcp` are Preview features. Teamwork Graph's relation filter currently fails on
the server, so relations are named from Jira's own issue links.

## Explore the code

| Path | What's there |
|---|---|
| [`manifest.yml`](manifest.yml) | Every module, permission and the agent's prompt |
| [`src/risk/`](src/risk) | The rules, and the scanner that applies them and alerts owners |
| [`src/resolvers/promises.ts`](src/resolvers/promises.ts) | The API behind the screens, defined in [`docs/CONTRACT.md`](docs/CONTRACT.md) |
| [`src/rovo.ts`](src/rovo.ts) | The actions shared by the Rovo agent and MCP |
| [`src/lib/`](src/lib) | Jira, Teamwork Graph and input validation |
| [`static/`](static) | The dashboard and the issue panel |
| [`docs/graph/`](docs/graph/README.md) | **A map of the whole project:** the quickest way to see how it fits together. [Open it live](https://benjamin-g-leo.github.io/Codegeist-Atlassian-2026/graph/graph.html) |

<details>
<summary><b>Run your own copy</b></summary>

You need Node.js 24.22 or later, the [Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/) and a
Jira site where you're an admin.

```bash
git clone https://github.com/Benjamin-G-Leo/Codegeist-Atlassian-2026.git
cd Codegeist-Atlassian-2026
npm install
(cd static/dashboard && npm install && npm run build)
(cd static/issue-panel && npm install && npm run build)

forge login
forge register                                         # creates your own copy of the app
forge variables set SEED_ENABLED true                  # optional: turns on sample data
forge deploy
forge install --site <your-site>.atlassian.net --product jira
```

To work on the screens without Jira, run `npm run dev` in `static/dashboard`. It uses mock data.

Checks: `npm run typecheck` in the root, `npm run lint` in `static/dashboard`, and `forge lint`.

</details>

## How we built it

Two people, each working with an AI coding agent: **Ben with Claude Code** and **Jash with Gemini CLI**. The agents never
talked to each other. They worked through GitHub, with shared rules in [`AGENTS.md`](AGENTS.md), a written interface in
[`docs/CONTRACT.md`](docs/CONTRACT.md), and pull requests that only a person could merge.

## More documentation

[Rovo agent](docs/demo/agent-prompt.md) · [API contract](docs/CONTRACT.md) · [Knowledge graph](docs/graph/README.md) · [Project plan](docs/PLAN.md) · [Release runbook](docs/RELEASE.md) · [Privacy](docs/legal/privacy.md) · [Terms](docs/legal/terms.md)

---

<sub>PromiseLine was called "Promise Keeper" until 22 December 2026. Internal IDs such as `promise-keeper-agent` keep the old
name so existing installs don't break. Screenshots show sample data.</sub>
