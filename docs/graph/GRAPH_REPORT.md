# Graph Report - Codegeist-Atlassian-2026  (2026-12-15)

## Corpus Check
- Corpus is ~26,638 words - fits in a single context window. You may not need a graph.

## Summary
- 526 nodes · 1020 edges · 23 communities (19 shown, 4 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.87)
- Token cost: 259,813 input · 0 output

## Community Hubs (Navigation)
- Forge Backend Core
- Frontend Library Imports
- Dashboard Dependencies
- Issue Panel Dependencies
- Issue Panel API Client
- Backend Package Setup
- Dashboard UI Mockup
- UI Package Manifest
- Release, Legal and Demo Script
- Dashboard TS Config
- Issue Panel TS Config
- Two-Agent Workflow Rules
- UI-Backend Contract Types
- Rovo Agent and Manifest
- Team Plan and Risks
- Backend TS Config
- Jira UI Modules
- Demo Data Seeding
- App Icon Design
- Delete Promise Resolver

## God Nodes (most connected - your core abstractions)
1. `log()` - 25 edges
2. `Promise Keeper README` - 19 edges
3. `compilerOptions` - 16 edges
4. `compilerOptions` - 16 edges
5. `AGENTS.md (rules for AI agents)` - 16 edges
6. `createPromise()` - 15 edges
7. `updatePromise()` - 14 edges
8. `App()` - 14 edges
9. `registerPromiseResolvers()` - 13 edges
10. `findPromises()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `find-promises action` --semantically_similar_to--> `listPromises resolver`  [INFERRED] [semantically similar]
  manifest.yml → docs/CONTRACT.md
- `log-promise action` --semantically_similar_to--> `createPromise resolver`  [INFERRED] [semantically similar]
  manifest.yml → docs/CONTRACT.md
- `Risk engine` --conceptually_related_to--> `scanNow resolver`  [INFERRED]
  README.md → docs/CONTRACT.md
- `Scene 4: the slip (money shot)` --semantically_similar_to--> `60-second demo story (SHOP-1 slip)`  [INFERRED] [semantically similar]
  docs/demo/script.md → README.md
- `MCP client check` --references--> `promise-keeper-mcp (rovo:mcp)`  [INFERRED]
  docs/RELEASE.md → manifest.yml

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Three actions shared by Rovo agent and MCP server** — manifest_promise_keeper_agent, manifest_promise_keeper_mcp, manifest_log_promise, manifest_find_promises, manifest_risk_report [EXTRACTED 1.00]
- **Risk scan flow: trigger, rules, @owner comment** — manifest_hourly_risk_scan, manifest_scan_function, readme_risk_engine, readme_risk_rules, readme_owner_mention_comment, docs_contract_scannow [INFERRED 0.85]
- **Two-agent coordination via GitHub** — agents, docs_contract, agents_github_as_channel, agents_folder_ownership, _github_pull_request_template, _github_issue_template_task, agents_claude_code, agents_gemini_cli [INFERRED 0.85]
- **CSV export at-risk demo story across dashboard, drawer and issue panel** — docs_demo_mockups_1_dashboard_csv_export_promise, docs_demo_mockups_2_promise_drawer, docs_demo_mockups_3_issue_panel_promise_row, docs_demo_mockups_2_promise_drawer_risk_scan [INFERRED 0.85]
- **Atlassian-styled Promise Keeper UI mockups** — docs_demo_mockups_1_dashboard, docs_demo_mockups_2_promise_drawer, docs_demo_mockups_3_issue_panel, docs_demo_mockups_1_dashboard_atlassian_design_tokens [INFERRED 0.85]

## Communities (23 total, 4 thin omitted)

### Community 0 - "Forge Backend Core"
Cohesion: 0.06
Nodes (94): @forge/resolver, handler, resolver, Actor, fetchIssue(), findMissingIssues(), getBaseUrl(), getLinkedIssues() (+86 more)

### Community 1 - "Frontend Library Imports"
Cohesion: 0.07
Nodes (54): @atlaskit/checkbox, @atlaskit/select, delay(), deletePromise(), getAppInfo(), getPromise(), getPromisesForIssue(), getRelatedContext() (+46 more)

### Community 2 - "Dashboard Dependencies"
Cohesion: 0.05
Nodes (47): @atlaskit/form, @atlaskit/heading, @atlaskit/modal-dialog, @atlaskit/section-message, @atlaskit/textarea, @atlaskit/textfield, devDependencies, @types/react (+39 more)

### Community 3 - "Issue Panel Dependencies"
Cohesion: 0.05
Nodes (41): dependencies, @atlaskit/button, @atlaskit/css-reset, @atlaskit/dynamic-table, @atlaskit/empty-state, @atlaskit/lozenge, @atlaskit/spinner, @atlaskit/tokens (+33 more)

### Community 4 - "Issue Panel API Client"
Cohesion: 0.11
Nodes (31): createPromise(), delay(), deletePromise(), getPromise(), getPromisesForIssue(), getRelatedContext(), listCustomers(), listPromises() (+23 more)

### Community 5 - "Backend Package Setup"
Cohesion: 0.08
Nodes (27): dependencies, @forge/api, @forge/kvs, @forge/resolver, description, devDependencies, @types/node, typescript (+19 more)

### Community 6 - "Dashboard UI Mockup"
Cohesion: 0.12
Nodes (23): Dashboard Mockup (1-dashboard.html), Demo promise: CSV export (Acme Corp, SHOP-42, AT_RISK), Customer Summary Cards (per-customer status counts), Dashboard Filters Bar (customer, status, only mine), Promise Status Enum (ON_TRACK, AT_RISK, BROKEN, KEPT), PROMISES mock data array, Promises Table (DynamicTable look), render() filter and table render (+15 more)

### Community 7 - "UI Package Manifest"
Cohesion: 0.11
Nodes (19): dependencies, @atlaskit/button, @atlaskit/checkbox, @atlaskit/css-reset, @atlaskit/dynamic-table, @atlaskit/empty-state, @atlaskit/form, @atlaskit/heading (+11 more)

### Community 8 - "Release, Legal and Demo Script"
Cohesion: 0.18
Nodes (16): Tested demo inputs, Demo video script, Scene 4: the slip (money shot), Privacy policy, Retention and deletion, Terms of use, As-is, no-warranty terms, Production release runbook (+8 more)

### Community 9 - "Dashboard TS Config"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+9 more)

### Community 10 - "Issue Panel TS Config"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+9 more)

### Community 11 - "Two-Agent Workflow Rules"
Cohesion: 0.15
Nodes (10): Task issue template, Pull request template, AGENTS.md (rules for AI agents), feature/<issue>-<name> branch convention, Claude Code (backend agent), Gemini CLI (frontend agent), log() helper logging convention, VITE_USE_MOCKS mock data mode (+2 more)

### Community 12 - "UI-Backend Contract Types"
Cohesion: 0.14
Nodes (16): createPromise resolver, CustomerPromise, getPromise resolver, getPromisesForIssue resolver, HistoryEntry, LinkedIssue, listCustomers resolver, listPromises resolver (+8 more)

### Community 13 - "Rovo Agent and Manifest"
Cohesion: 0.24
Nodes (13): Rovo agent write-up, Forge manifest, Rovo agent prompt text, find-promises action, hourly-risk-scan scheduledTrigger, log-promise action, promise-keeper-agent (rovo:agent), promise-keeper-mcp (rovo:mcp) (+5 more)

### Community 14 - "Team Plan and Risks"
Cohesion: 0.17
Nodes (9): getRelatedContext resolver, RelatedItem, Promise Keeper Team Plan, Bonus prizes targeted (Rovo, MCP, TWG, Marketplace), Codegeist 2026 deadline 22 Dec 12:00 PT, Phases 0-4 schedule, Permission scopes, Solo mode (Ben + Claude cover both areas) (+1 more)

### Community 15 - "Backend TS Config"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, module, moduleResolution, skipLibCheck, strict, target, types (+1 more)

### Community 16 - "Jira UI Modules"
Cohesion: 0.40
Nodes (5): promise-keeper-dashboard (jira:globalPage), promise-keeper-issue-panel (jira:issuePanel), resolver function (index.handler), Issue panel, Promises dashboard

### Community 17 - "Demo Data Seeding"
Cohesion: 0.50
Nodes (4): Demo customers Acme Corp / Globex / Initech, getAppInfo resolver, seedDemo resolver, SEED_ENABLED variable

### Community 19 - "App Icon Design"
Cohesion: 0.67
Nodes (3): Promise Keeper Dashboard App Icon, Atlassian Blue Brand Palette (#1D7AFC, #8FB8F6), Document-with-Checkmark Motif

## Knowledge Gaps
- **64 isolated node(s):** `@types/node`, `typescript`, `@atlaskit/button`, `@atlaskit/css-reset`, `@atlaskit/dynamic-table` (+59 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 216 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `UI Package Manifest` to `Dashboard Dependencies`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **What connects `@types/node`, `typescript`, `@atlaskit/button` to the rest of the system?**
  _64 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Forge Backend Core` be split into smaller, more focused modules?**
  _Cohesion score 0.05520941502249913 - nodes in this community are weakly interconnected._
- **Why does `@atlaskit/section-message` connect `Dashboard Dependencies` to `Frontend Library Imports`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `Frontend Library Imports` be split into smaller, more focused modules?**
  _Cohesion score 0.07293594964827842 - nodes in this community are weakly interconnected._
- **Why does `@atlaskit/modal-dialog` connect `Dashboard Dependencies` to `Frontend Library Imports`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **Should `Dashboard Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.04931972789115646 - nodes in this community are weakly interconnected._