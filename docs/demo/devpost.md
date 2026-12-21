# Devpost submission: Promise Keeper

Ready-to-paste text for **[Codegeist 2026](https://codegeist2026.devpost.com/)**. Each section below is one field
(or part of one) on the *Enter a Submission* form. Replace the two `‹…›` placeholders before submitting.

**Checked against the official 2026 rules (18 Dec 2026):**
- **Deadline:** Tue 22 Dec 2026, **12:00 PM Pacific**. Devpost lets you save a draft first; nothing can change after the
  deadline.
- **Required:**
  - **Video:** under 5 minutes, on **YouTube**, public.
  - **Install link,** with **complete set-up instructions for judges.**
  - **A text description.**
  - **How the app meets the technology requirement.**
  - **Category and bonus prizes,** with a write-up for each bonus.
- **Judging:** five equally weighted criteria.
  - **Technological implementation:** real and non-trivial, not one hard-coded path.
  - **Design:** a complete, coherent product.
  - **Potential impact:** a real problem for a real audience.
  - **Innovation.**
  - **Presentation:** the video shows it end to end and says who it's for and why it matters.
- **Prizes:** one entry can win **one grand prize and one bonus prize**. We select three bonus categories; the judges
  pick at most one.
- **"Runs on Atlassian" is not a 2026 bonus prize.** We mention it as a trust point, not as a prize entry.

---

## Project name

Promise Keeper

## Elevator pitch (Devpost limit: 200 characters)

> Connects what your company promised a customer to the Jira work that delivers it, and warns the person who made the
> promise before it breaks.

*(141 characters)*

## Category

**Apps for Business Teams**: the rules name sales and support among its audiences, and those are exactly our users.

## Bonus prizes to select

- [x] **Best Agents (Rovo/Assignable agents):** `rovo:agent` + three reusable `action` modules
- [x] **Best app with Atlassian MCP:** `rovo:mcp` exposing the same three tools
- [x] **Best apps with Teamwork Graph integration:** consumes the Teamwork Graph API
- [ ] Best Marketplace published app: not entered (not published)

## Links

| Field | Value |
|---|---|
| Video (YouTube, public) | ‹YouTube link› |
| Installation link (Jira) | ‹install link: developer console → promise-keeper → Distribution› |
| Source code | https://github.com/Benjamin-G-Leo/Codegeist-Atlassian-2026 |
| MCP endpoint | https://mcp.atlassian.com/forge/92a1f1fb-2441-4146-9c46-698fd29ecdc3 |

## Built with (tags)

`atlassian-forge` `jira` `rovo` `rovo-agents` `mcp` `teamwork-graph` `custom-ui` `react` `typescript` `atlaskit`
`forge-storage` `node.js`

---

## About the project (main description, Markdown)

### Inspiration

On a sales call, a customer says they'll sign if the product supports Okta login. The account manager answers:
*"We'll have SSO by 17 January."* That's a promise, and it lives in a call, an email or a CRM note.

The work to deliver it lives in Jira. A week later the engineering lead moves part of it to a sprint that ends on the
25th. It's a good engineering decision, but Jira has no idea that a customer was told the 17th. Nobody tells the
account manager, and **the customer finds out first.**

Jira is excellent at tracking work. What it doesn't know is **what was promised to a customer, by whom, and for when.**
We built the missing link.

### What it does

Promise Keeper is an internal tool for the people who talk to customers: **sales, account managers, customer success
and support.** It never contacts customers itself.

1. **Record the promise:** what, for which customer, by when, and who owns it. Type it into a short form, or paste
   meeting notes into the **Rovo agent** and it pulls the promises out for you. It turns "end of February" into a
   date and links the Jira keys, and logs them only after you confirm.
2. **Link it to the Jira issues** that deliver it. One promise can depend on several issues.
3. **Watch that work every hour:** issue status, **sprint end dates**, **release dates** and **blockers found through
   Teamwork Graph**.
4. **Warn the owner early:** the promise turns *At risk* or *Broken* with a plain-English reason. For example:
   *"SHOP-4 is planned for SHOP Sprint 3, which ends 25 Jan 2027, after the promised 17 Jan 2027."* The **promise
   owner is @mentioned on the Jira issue that caused it.**
5. **Engineers see the impact before they move work:** an issue panel on every Jira issue says *"1 customer promise
   depends on SHOP-4. Moving it can break it."*
6. **Act on it:** ask the Rovo agent *"Draft an update for Acme Corp"*. It writes an honest customer email grounded in
   the live Jira data, for the owner to review and send.

**Where you see it:**

| Where | What you get |
|---|---|
| **Promises dashboard** (Jira → Apps) | All promises by customer: cards with status counts, filters, due-date hints ("2 days overdue"), and a banner listing promises that *slipped since you last looked*. Works in light and dark mode and on narrow screens. |
| **Promise details** | Why it's at risk, the linked issues with live status, sprint and release dates (late ones highlighted), related work from Teamwork Graph, and a history of every status change. |
| **Issue panel** | Customer promises that depend on this issue. |
| **Rovo agent** | Log promises from notes, find promises, risk report, draft a customer update. |
| **MCP server** | The same tools for any MCP client, such as Claude: *"What did we promise Acme Corp?"* |

**Why not just use Jira due dates?**
- A due date covers one issue, and a promise often spans several.
- A due date doesn't notice that the sprint or release moved later.
- A due date alerts the developer, not the person who made the promise.
- There's no "everything we promised Acme" view.

### How we built it

- **Forge, Node.js 24, TypeScript.** One Forge app with:
  - two Custom UI modules: `jira:globalPage` for the dashboard and `jira:issuePanel`;
  - a `scheduledTrigger`, running hourly;
  - a `rovo:agent` with three `action` modules (log, find, risk report);
  - a `rovo:mcp` server that exposes the same three actions as MCP tools.
- **Storage:** Forge's Custom Entity Store, entity `promise`, indexed by customer, status, owner and due date. Only the
  promise itself is stored; Jira data is always read live.
- **Live Jira data:** read **as the signed-in user** (`asUser`), so people only see what they're allowed to see. The
  hourly scan reads **as the app** (`asApp`). Sprint data comes from the Jira Software Agile API, and releases from fix
  versions.
- **Risk engine:** a pure, unit-tested rules function decides each promise's status and writes the reason. It runs
  hourly, on **Scan now**, and whenever a promise is created or edited. A change is saved with a history entry. If the
  promise got worse, the app comments on the issue causing it and @mentions the owner.
- **Teamwork Graph:** for each promise's issues, the curated `jiraWorkItemHierarchy` query (run as the user) finds
  connected work. Jira issue links then name the relation, e.g. "is blocked by SHOP-3".
- **Frontend:** React 18, Vite and Atlaskit components with Atlassian design tokens. The UI talks to the backend only
  through resolvers defined in a written contract, which let frontend and backend be built in parallel.
- **Trust:** the app makes no external calls and stores data only in Forge storage, so it's eligible for **Runs on
  Atlassian**. The Rovo agent always shows Rovo's review card before creating anything, and it drafts emails but
  never sends them.
- **How we worked:** two people, each with an AI coding agent (Claude Code and Gemini CLI). We used GitHub issues and
  pull requests, with rules in `AGENTS.md` and an API contract in `docs/CONTRACT.md`. When one teammate travelled, the
  other side took over both areas without breaking the contract.

### Challenges we ran into

- **Teamwork Graph is in Preview:**
  - The `title` field we expected doesn't exist on Jira work items.
  - Filtering by relation type fails server-side.
  - Our fix was to query without the filter, then name each relation from Jira's own issue links.
- **Link direction:** when you *create* a Jira issue link, the "inward" issue is the one doing the outward verb
  ("blocks"). Our first demo data had every dependency backwards.
- **MCP sign-in:** for three days the OAuth consent page showed no site to pick. The cause was a per-site admin
  setting, **Enable tools**, which is off by default and sits at the bottom of the app's Details page. Once it was on,
  Claude answered *"What did we promise Acme Corp?"* from live data.
- **Runs on Atlassian:** our first demo-data loader was a web trigger, which made the app ineligible. We replaced it
  with a resolver behind an environment variable and a button.
- **Atlaskit inside Forge iframes** needed `unsafe-inline` styles and a few component swaps to render correctly.

### Accomplishments that we're proud of

- **The full loop works in production:**
  - Move an issue to a later sprint.
  - Within the hour, or straight away with **Scan now**, the promise turns *At risk*.
  - The owner is @mentioned with the exact reason.
  - Rovo drafts the customer update.
- **One backend serves four front doors:** the dashboard, the issue panel, the Rovo agent and MCP all use the same
  resolvers and risk rules, so they never disagree.
- **Risk reasons a salesperson can read,** not just a red badge.
- It's honest by design: only a person can mark a promise *Kept*, and the agent never sends anything.

### What we learned

- The best Atlassian apps fill a gap *between* teams. Here the gap is between the people who make promises and the
  people who do the work.
- Preview platform features (Teamwork Graph, `rovo:mcp`) are powerful but need defensive code and a fallback. The
  community forum was as useful as the docs.
- A written UI/backend contract and clear ownership rules let two humans and two AI agents work in parallel without
  stepping on each other.

### What's next for Promise Keeper

- **Capture promises where they're made:** from Confluence meeting notes, Jira Service Management tickets, and CRM
  notes through Teamwork Graph connectors.
- **Customer-level views:** a risk summary per account before every renewal call.
- **Smarter risk:** use sprint velocity, not just dates, to flag promises that will probably slip.
- **Marketplace listing.**

---

## How the project meets the technology requirement

Promise Keeper is a Forge app (manifest, Node.js 24 runtime, Custom UI) that integrates with **Jira**, **Rovo** and
**Teamwork Graph**:

- **Jira:**
  - a global page and an issue panel;
  - live issue, sprint and version data through the Jira REST and Agile APIs;
  - comments with @mentions.
- **Rovo:** a `rovo:agent` with three `action` modules, and a `rovo:mcp` server exposing those actions to external AI
  clients.
- **Teamwork Graph:** consumes the Teamwork Graph API (`jiraWorkItemHierarchy`) to find work connected to a promise.
- **Forge platform:**
  - Custom Entity Store with indexes;
  - an hourly scheduled trigger;
  - `asUser` / `asApp` permission handling;
  - environment variables.

## Bonus prize write-ups

### Best Agents (Rovo)

The **Promise Keeper** Rovo agent (`rovo:agent`) uses three reusable `action` modules that other agents can call:

| Action | Verb | What it does |
|---|---|---|
| `log-promise` | CREATE | Logs a promise: customer, title, date, Jira keys, owner. Rovo's review card always appears first. |
| `find-promises` | GET | Finds promises by customer, status, issue key or words, with live Jira status. |
| `risk-report` | GET | Every at-risk or broken promise, worst first, with the reason. |

What it's good at:
- **Turning meeting notes into promises.** It extracts each commitment, turns "end of February" into a date, links the
  Jira keys it finds, and shows them for review before logging anything.
- **Risk reports:** *"Which customer promises are at risk?"*
- **Honest customer updates:** *"Draft an update for Acme Corp"* produces an email grounded in the live Jira status.
  The prompt forbids the agent from describing progress beyond what Jira says, and from sending anything.

The prompt and its design choices are in `docs/demo/agent-prompt.md`.

### Best app with Atlassian MCP

`rovo:mcp` exposes the same three tools (`find-promises`, `risk-report`, `log-promise`) through the Atlassian MCP
server at `https://mcp.atlassian.com/forge/92a1f1fb-2441-4146-9c46-698fd29ecdc3`.

- Any MCP client, such as Claude, can ask *"What did we promise Acme Corp?"* or *"Which promises are at risk?"* and get
  live answers.
- Tools run **as the signed-in user**, with the same Jira permissions as the dashboard.
- Tested from Claude Code on 18 Dec 2026. `find-promises` for Acme Corp returned both promises with per-issue sprint
  status. `risk-report` returned the broken and at-risk promises. Both matched the dashboard.
- Set-up for a site is in the testing instructions below. A site admin turns on **Enable tools** once; it's off by
  default.

### Best apps with Teamwork Graph integration

Promise Keeper **consumes** the Teamwork Graph API to answer *"what else could break this promise?"*

- In a promise's detail view, the **Related context** section runs the curated `jiraWorkItemHierarchy` query (as the
  user) for each linked issue.
- It shows connected work with a readable relation. For example, *SSO with Okta* shows **"SHOP-4 · Admin screen to
  configure SSO — is blocked by SHOP-3"**, so the owner sees the blocker as well as the late sprint.
- Teamwork Graph is in Preview. Filtering by relation type fails server-side, so we query without the filter and name
  each relation from Jira's issue links. Each pair is shown only once.

---

## Testing instructions for judges

**You need:** a Jira Cloud site where you're an **org admin**, with **Jira Software (Scrum)** and **Rovo** enabled.

**1. Install (about 2 minutes)**
1. Open the installation link: ‹install link›.
2. Choose your site and approve the permissions. Teamwork Graph's read scopes need an org admin.
3. In Jira, open **Apps → Promises**.

**2. Load the demo data (about 1 minute, optional but recommended)**
1. Create a **Scrum** space named **Shop Web** with the key **SHOP**: Spaces → Create → Scrum → Key: `SHOP`.
2. Open **Apps → Promises** and click **Load demo data** (or **Reset demo data** on the purple Demo mode bar).

   This creates SHOP Sprints 1 to 3, issues SHOP-1 to SHOP-10, and six promises for *Acme Corp*, *Globex* and
   *Initech* in every status. Due dates are relative to today, so one promise is always *At risk* and one *Broken*.
   Clicking it again resets everything.

**3. Try the core loop (about 2 minutes)**
1. **Dashboard:** customer cards, filters and the table. Click **SSO with Okta** to see the reason, the late sprint
   highlighted, the Teamwork Graph blocker and the history.
2. **Make a promise slip:** open **SHOP-1** and move it to **SHOP Sprint 3**. Back on the dashboard, click **Scan now**.
   *CSV export available* (Acme Corp) turns **At risk**, and SHOP-1 gets a comment @mentioning the owner.
3. **Issue panel:** on **SHOP-4**, click the apps icon under the title → **Customer promises**.

**4. Rovo agent**
Open **Ask Rovo**, switch to the **Promise Keeper** agent, then try:
- *"Which customer promises are at risk or broken?"*
- *"Draft an update for Acme Corp."*
- Paste notes, e.g. *"Call with Globex: we promised the bulk order API by end of January, tracked in SHOP-5."* The agent
  shows a review card before logging anything.

**5. MCP (optional)**
1. Turn on the tools for your site: admin.atlassian.com → your site's **Site settings** → **Connected apps** →
   **promise-keeper** → **Details** → bottom of the page, **Tools** → **Enable tools**.
2. In an MCP client (e.g. Claude), add the server `https://mcp.atlassian.com/forge/92a1f1fb-2441-4146-9c46-698fd29ecdc3`,
   sign in and choose your site.
3. Ask *"What did we promise Acme Corp?"*

**Without demo data:** click **Log promise**, enter a customer, a title and a date, and link any of your own issues.
The status and reason appear as soon as you save.

---

## Before you submit (checklist)

- [ ] Video recorded from `docs/demo/script.md`, under 5:00, uploaded to **YouTube** as **Public**; link pasted above.
- [ ] Install link pasted above and tested in a private window.
- [ ] Decide on demo mode. The testing instructions above **use the Load demo data button**, which only shows while
      `SEED_ENABLED` is on in production. Either keep it on (recommended, so judges can load the demo in a minute),
      or turn it off and delete section 2 of the testing instructions.
- [ ] Category: Apps for Business Teams. Bonuses: Agents, MCP, Teamwork Graph.
- [ ] Both team members added to the Devpost submission.
- [ ] Submitted (not just saved as a draft) before **22 Dec 2026, 12:00 PM PT**.
