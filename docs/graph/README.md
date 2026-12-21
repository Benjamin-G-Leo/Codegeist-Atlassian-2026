# Knowledge graph

A map of the whole project: every function, data type, screen, document and idea, and how they connect. It's the
quickest way to see how PromiseLine fits together without reading every file.

[![Map of PromiseLine: eight coloured groups of connected nodes](preview.jpg)](https://htmlpreview.github.io/?https://github.com/Benjamin-G-Leo/Codegeist-Atlassian-2026/blob/main/docs/graph/graph.html)

**[Open the interactive map](https://htmlpreview.github.io/?https://github.com/Benjamin-G-Leo/Codegeist-Atlassian-2026/blob/main/docs/graph/graph.html)**
(or download [`graph.html`](graph.html) and open it in a browser). Search for a name, click a dot to see its connections,
or untick groups to focus on one part.

## The eight groups

| Group | What it does | Start here |
|---|---|---|
| **Risk engine and Rovo actions** | Decides whether a promise is on track, at risk or broken, and powers the agent | [`src/risk/rules.ts`](../../src/risk/rules.ts), [`src/rovo.ts`](../../src/rovo.ts) |
| **Backend API and live Jira data** | Serves the screens, and reads issues, sprints and releases | [`src/resolvers/promises.ts`](../../src/resolvers/promises.ts), [`src/lib/jira.ts`](../../src/lib/jira.ts) |
| **Teamwork Graph** | Finds related work that could hold a promise up | [`src/lib/teamworkGraph.ts`](../../src/lib/teamworkGraph.ts) |
| **Sample data and storage** | Saves promises, and loads the demo | [`src/storage/promises.ts`](../../src/storage/promises.ts), [`src/seed.ts`](../../src/seed.ts) |
| **Promises dashboard** | The main screen in Jira | [`static/dashboard/src/App.tsx`](../../static/dashboard/src/App.tsx) |
| **Issue panel** | Customer promises on a Jira issue | [`static/issue-panel/src/App.tsx`](../../static/issue-panel/src/App.tsx) |
| **Product and documentation** | What the product is, plus the release, privacy and agent docs | [`README.md`](../../README.md) |
| **Team workflow and API contract** | How two people and two AI agents worked in one repo | [`docs/CONTRACT.md`](../CONTRACT.md), [`AGENTS.md`](../../AGENTS.md) |

## What the map shows

- **The risk engine is at the heart of the backend.** The strongest link between any two groups is between the risk
  engine and the backend API.
- **The two screens are independent.** The dashboard and issue panel share no code, and connect to the rest through the
  written [API contract](../CONTRACT.md).
- **One path from slip to warning.** The hourly check reads live Jira data, applies the rules, saves the result and
  comments on the issue:

```mermaid
flowchart LR
  A["Hourly trigger<br/>scheduled.ts"] --> B["Scan every open promise<br/>risk/scan.ts"]
  B --> C["Read issues, sprints, releases<br/>lib/jira.ts"]
  C --> D["Apply the rules<br/>risk/rules.ts"]
  D --> E["Save status and history<br/>storage/promises.ts"]
  E --> F["@mention the owner<br/>on the Jira issue"]
```

## About this graph

Built with [graphify](https://github.com/safishamsi/graphify) on 22 December 2026: 318 nodes, 822 connections, 8 groups.
Connections found directly in the code or text make up 96%; the other 4% are inferred. Configuration files, images and
third-party libraries are left out so the map stays about PromiseLine.

[`GRAPH_REPORT.md`](GRAPH_REPORT.md) has the full generated report.
