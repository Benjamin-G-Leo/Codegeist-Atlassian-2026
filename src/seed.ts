import api, { route } from '@forge/api';
import type { CustomerPromise, PromiseStatus } from './types';
import { findPromises, removePromise, savePromise } from './storage/promises';
import { getUserName } from './lib/jira';

/**
 * Demo data for the SHOP project (issue #10). Run from the dashboard's "Load demo data" button, which only
 * appears where the SEED_ENABLED variable is "true" (see docs/RELEASE.md). No web trigger, so nothing can call
 * it from outside Atlassian and the app stays eligible for Runs on Atlassian.
 * Safe to re-run: reuses sprints and issues by name, and replaces only the demo promises. They have fixed IDs
 * (`demo-…`), so promises people logged themselves are never touched.
 */

const PROJECT = 'SHOP';
const LABEL = 'promise-keeper-demo';
const DAY = 86_400_000;

interface SeedIssue {
  ref: string;
  summary: string;
  sprint?: 1 | 2 | 3; // 1 = active, 2/3 = future, none = backlog
  done?: boolean;
}

const ISSUES: SeedIssue[] = [
  { ref: 'csv', summary: 'CSV export for the orders report', sprint: 1 },
  { ref: 'csv-ui', summary: 'Export button on the orders page', sprint: 1, done: true },
  { ref: 'sso', summary: 'SSO login with Okta (SAML)', sprint: 2 },
  { ref: 'sso-admin', summary: 'Admin screen to configure SSO', sprint: 3 },
  { ref: 'bulk-api', summary: 'Bulk order creation API endpoint', sprint: 2 },
  { ref: 'dark', summary: 'Dark mode for the storefront admin', sprint: 1, done: true },
  { ref: 'pdf', summary: 'Custom branding on invoice PDFs', sprint: 1 },
  { ref: 'search', summary: 'Search results under 300 ms', sprint: 2 },
  { ref: 'search-index', summary: 'Move product search to a new index', sprint: 3 },
  { ref: 'webhook', summary: 'Order-shipped webhook retries' },
];

interface SeedPromise {
  id: string; // fixed, so a reset overwrites this record and nothing else
  title: string;
  customer: string;
  dueInDays: number;
  issues: string[];
  status: PromiseStatus;
  riskReason?: string;
  source: CustomerPromise['source']['type'];
  description?: string;
}

const PROMISES: SeedPromise[] = [
  {
    id: 'demo-csv-export',
    title: 'CSV export available',
    customer: 'Acme Corp',
    dueInDays: 21,
    issues: ['csv', 'csv-ui'],
    status: 'ON_TRACK',
    source: 'manual',
    description: 'Promised on the Q4 renewal call; Acme finance exports orders every month.',
  },
  {
    id: 'demo-sso',
    title: 'SSO with Okta',
    customer: 'Acme Corp',
    dueInDays: 33,
    issues: ['sso', 'sso-admin'],
    status: 'AT_RISK',
    riskReason: '{sso-admin} is planned for SHOP Sprint 3, which ends after the due date.',
    source: 'confluence',
  },
  {
    id: 'demo-bulk-api',
    title: 'Bulk order API',
    customer: 'Globex',
    dueInDays: 30,
    issues: ['bulk-api'],
    status: 'ON_TRACK',
    source: 'agent',
  },
  {
    id: 'demo-dark-mode',
    title: 'Dark mode for the admin',
    customer: 'Globex',
    dueInDays: -5,
    issues: ['dark'],
    status: 'KEPT',
    source: 'manual',
  },
  {
    id: 'demo-invoice-pdfs',
    title: 'Branded invoice PDFs',
    customer: 'Initech',
    dueInDays: -2,
    issues: ['pdf'],
    status: 'BROKEN',
    riskReason: 'Due 2 days ago and {pdf} is still not done.',
    source: 'jsm',
  },
  {
    id: 'demo-search',
    title: 'Faster product search',
    customer: 'Initech',
    dueInDays: 45,
    issues: ['search', 'search-index'],
    status: 'ON_TRACK',
    source: 'crm',
  },
];

// ---------- Jira helpers (asApp: a web trigger has no user) ----------

async function call<T>(path: ReturnType<typeof route>, init?: { method: string; body?: unknown }): Promise<T> {
  const res = await api.asApp().requestJira(path, {
    method: init?.method ?? 'GET',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
  });
  if (!res.ok) throw new Error(`${init?.method ?? 'GET'} ${path.value} → ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const raw = await res.text(); // some endpoints (e.g. issueLink) answer 201 with an empty body
  return (raw ? JSON.parse(raw) : undefined) as T;
}

interface Sprint {
  id: number;
  name: string;
  state: 'active' | 'future' | 'closed';
}

async function ensureSprints(boardId: number): Promise<Sprint[]> {
  const existing = await call<{ values: Sprint[] }>(
    route`/rest/agile/1.0/board/${boardId}/sprint?state=active,future&maxResults=50`,
  );
  const now = Date.now();
  const sprints: Sprint[] = [];
  for (const n of [1, 2, 3]) {
    const name = `${PROJECT} Sprint ${n}`;
    const startDate = new Date(now + (n - 1) * 14 * DAY - DAY).toISOString();
    const endDate = new Date(now + n * 14 * DAY - DAY).toISOString();
    let sprint = existing.values.find((s) => s.name === name);
    if (!sprint) {
      sprint = await call<Sprint>(route`/rest/agile/1.0/sprint`, {
        method: 'POST',
        body: { name, originBoardId: boardId, startDate, endDate },
      });
    } else {
      await call(route`/rest/agile/1.0/sprint/${sprint.id}`, { method: 'POST', body: { startDate, endDate } });
    }
    if (n === 1 && sprint.state !== 'active') {
      sprint = await call<Sprint>(route`/rest/agile/1.0/sprint/${sprint.id}`, {
        method: 'POST',
        body: { state: 'active', startDate, endDate },
      });
    }
    sprints.push(sprint);
  }
  return sprints;
}

async function ensureIssues(issueTypeId: string): Promise<Map<string, string>> {
  const found = await call<{ issues: { key: string; fields: { summary: string } }[] }>(route`/rest/api/3/search/jql`, {
    method: 'POST',
    body: { jql: `project = ${PROJECT} AND labels = "${LABEL}"`, maxResults: 100, fields: ['summary'] },
  });
  const keys = new Map<string, string>();
  for (const issue of ISSUES) {
    let key = found.issues.find((i) => i.fields.summary === issue.summary)?.key;
    if (!key) {
      const created = await call<{ key: string }>(route`/rest/api/3/issue`, {
        method: 'POST',
        body: {
          fields: {
            project: { key: PROJECT },
            issuetype: { id: issueTypeId },
            summary: issue.summary,
            labels: [LABEL],
          },
        },
      });
      key = created.key;
    }
    keys.set(issue.ref, key);
  }
  return keys;
}

async function setStatusCategory(key: string, target: 'done' | 'new'): Promise<void> {
  const { transitions } = await call<{ transitions: { id: string; to: { statusCategory: { key: string } } }[] }>(
    route`/rest/api/3/issue/${key}/transitions`,
  );
  const t = transitions.find((tr) => tr.to.statusCategory.key === target);
  if (t) await call(route`/rest/api/3/issue/${key}/transitions`, { method: 'POST', body: { transition: { id: t.id } } });
}

/**
 * "blocker blocks blocked": gives the Teamwork Graph related-context section something real to show.
 * Jira gotcha: when *creating* a link, the inwardIssue is the one that does the outward verb ("blocks");
 * when *reading* links on an issue, inwardIssue means "this issue is blocked by it".
 */
async function ensureBlocks(blocker: string, blocked: string): Promise<void> {
  const issue = await call<{
    fields: { issuelinks: { id: string; type: { name: string }; inwardIssue?: { key: string }; outwardIssue?: { key: string } }[] };
  }>(route`/rest/api/3/issue/${blocked}?fields=issuelinks`);
  const between = issue.fields.issuelinks.filter(
    (l) => l.type.name === 'Blocks' && (l.inwardIssue?.key === blocker || l.outwardIssue?.key === blocker),
  );
  if (between.some((l) => l.inwardIssue?.key === blocker)) return; // already "blocked is blocked by blocker"
  for (const wrong of between) await call(route`/rest/api/3/issueLink/${wrong.id}`, { method: 'DELETE' });
  await call(route`/rest/api/3/issueLink`, {
    method: 'POST',
    body: { type: { name: 'Blocks' }, inwardIssue: { key: blocker }, outwardIssue: { key: blocked } },
  });
}

/**
 * Demo promises saved before they had fixed IDs. The old seed dated them 20 days back, so they claim to be older
 * than the app itself (first released 15 Dec 2026); no promise a person logged can match that.
 */
function isLegacyDemo(p: CustomerPromise): boolean {
  return (
    !p.id.startsWith('demo-') &&
    p.createdAt < '2026-12-15' &&
    PROMISES.some((s) => s.title === p.title && s.customer === p.customer)
  );
}

const NEEDS_SHOP = 'Create a Scrum space with the key SHOP first, then try again.';

// ---------- the seed ----------

export async function runSeed(): Promise<Record<string, unknown>> {
  const probe = await api.asApp().requestJira(route`/rest/api/3/project/${PROJECT}`);
  if (probe.status === 404) throw new Error(NEEDS_SHOP);
  const project = await call<{ id: string; lead: { accountId: string }; issueTypes: { id: string; name: string; subtask: boolean }[] }>(
    route`/rest/api/3/project/${PROJECT}`,
  );
  const issueType = project.issueTypes.find((t) => t.name === 'Task') ?? project.issueTypes.find((t) => !t.subtask);
  if (!issueType) throw new Error('SHOP has no usable issue type.');

  const boards = await call<{ values: { id: number }[] }>(route`/rest/agile/1.0/board?projectKeyOrId=${PROJECT}`);
  const boardId = boards.values[0]?.id;
  if (!boardId) throw new Error(`The SHOP space has no board. ${NEEDS_SHOP}`);

  const sprints = await ensureSprints(boardId);
  const keys = await ensureIssues(issueType.id);

  for (const n of [1, 2, 3] as const) {
    const inSprint = ISSUES.filter((i) => i.sprint === n).map((i) => keys.get(i.ref)!);
    if (inSprint.length) {
      await call(route`/rest/agile/1.0/sprint/${sprints[n - 1].id}/issue`, { method: 'POST', body: { issues: inSprint } });
    }
  }

  await ensureBlocks(keys.get('sso')!, keys.get('sso-admin')!);
  await Promise.all(ISSUES.map((i) => setStatusCategory(keys.get(i.ref)!, i.done ? "done" : "new")));

  // Saving under a fixed ID replaces that demo promise; everything else on the site is left alone.
  for (const p of await findPromises()) if (isLegacyDemo(p)) await removePromise(p.id);
  const ownerAccountId = project.lead.accountId;
  const ownerName = await getUserName(ownerAccountId);
  const now = Date.now();
  const fill = (text?: string) => text?.replace(/\{([a-z-]+)\}/g, (_, ref: string) => keys.get(ref) ?? ref);
  for (const s of PROMISES) {
    const riskReason = fill(s.riskReason);
    const created = new Date(now - 20 * DAY).toISOString();
    const history: CustomerPromise['history'] = [
      { at: created, to: 'ON_TRACK', reason: 'Promise created', by: s.source === 'agent' ? 'agent' : 'user' },
    ];
    if (s.status !== 'ON_TRACK') {
      history.push({
        at: new Date(now - DAY).toISOString(),
        from: 'ON_TRACK',
        to: s.status,
        reason: riskReason ?? 'Marked as kept',
        by: s.status === 'KEPT' ? 'user' : 'scan',
      });
    }
    await savePromise({
      id: s.id,
      title: s.title,
      description: s.description,
      customer: s.customer,
      ownerAccountId,
      ownerName,
      dueDate: new Date(now + s.dueInDays * DAY).toISOString().slice(0, 10),
      issueKeys: s.issues.map((ref) => keys.get(ref)!),
      source: { type: s.source },
      status: s.status,
      riskReason,
      history,
      createdAt: created,
      updatedAt: history[history.length - 1].at,
    });
  }

  return {
    boardId,
    sprints: sprints.map((s) => s.name),
    issues: Object.fromEntries(keys),
    promises: PROMISES.length,
  };
}
