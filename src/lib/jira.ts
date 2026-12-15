import api, { route } from '@forge/api';
import type { LinkedIssue } from '../types';
import { log } from './log';

/**
 * Jira access. `as: 'user'` (resolvers) respects the viewer's permissions;
 * `as: 'app'` is for scheduled jobs, where there is no user.
 */
export type Actor = 'user' | 'app';

function jira(as: Actor) {
  return as === 'user' ? api.asUser() : api.asApp();
}

/** Display name for an Atlassian account; falls back to the id if Jira can't tell us. */
export async function getUserName(accountId: string): Promise<string> {
  try {
    const res = await api.asApp().requestJira(route`/rest/api/3/user?accountId=${accountId}`);
    if (!res.ok) {
      log('jira.user.failed', { status: res.status });
      return accountId;
    }
    const user = (await res.json()) as { displayName?: string };
    return user.displayName ?? accountId;
  } catch (err) {
    log('jira.user.error', { message: String(err) });
    return accountId;
  }
}

// ---- cached site facts (live for the life of the function instance) ----

let baseUrl: Promise<string> | undefined;
function getBaseUrl(): Promise<string> {
  baseUrl ??= api
    .asApp()
    .requestJira(route`/rest/api/3/serverInfo`)
    .then((r) => r.json() as Promise<{ baseUrl: string }>)
    .then((info) => info.baseUrl.replace(/\/$/, ''))
    .catch((err) => {
      baseUrl = undefined;
      throw err;
    });
  return baseUrl;
}

let sprintField: Promise<string | undefined> | undefined;
/** The Sprint field is a custom field whose id differs per site, so look it up once. */
function getSprintFieldId(): Promise<string | undefined> {
  sprintField ??= api
    .asApp()
    .requestJira(route`/rest/api/3/field`)
    .then((r) => r.json() as Promise<{ id: string; schema?: { custom?: string } }[]>)
    .then((fields) => fields.find((f) => f.schema?.custom === 'com.pyxis.greenhopper.jira:gh-sprint')?.id)
    .catch((err) => {
      sprintField = undefined;
      throw err;
    });
  return sprintField;
}

// ---- issues ----

interface RawSprint {
  name: string;
  state: 'active' | 'future' | 'closed';
  endDate?: string;
}
interface RawIssue {
  key: string;
  fields: {
    summary: string;
    status: { name: string; statusCategory: { key: string } };
    assignee?: { accountId: string; displayName: string } | null;
    fixVersions?: { name: string; releaseDate?: string }[];
    [custom: string]: unknown;
  };
}

/** The sprint that decides when work lands: the active one, else the next future one, else the last closed one. */
function pickSprint(sprints: RawSprint[] | undefined): RawSprint | undefined {
  if (!sprints?.length) return undefined;
  return (
    sprints.find((s) => s.state === 'active') ??
    sprints.find((s) => s.state === 'future') ??
    sprints[sprints.length - 1]
  );
}

function toLinkedIssue(raw: RawIssue, base: string, sprintFieldId?: string): LinkedIssue {
  const f = raw.fields;
  const category = f.status.statusCategory.key;
  const sprint = pickSprint(sprintFieldId ? (f[sprintFieldId] as RawSprint[] | undefined) : undefined);
  const version = [...(f.fixVersions ?? [])].sort((a, b) =>
    (a.releaseDate ?? '9999').localeCompare(b.releaseDate ?? '9999'),
  )[0];
  return {
    key: raw.key,
    summary: f.summary,
    statusName: f.status.name,
    statusCategory: category === 'done' ? 'done' : category === 'new' ? 'new' : 'indeterminate',
    assigneeAccountId: f.assignee?.accountId,
    assigneeName: f.assignee?.displayName,
    sprintName: sprint?.name,
    sprintEndDate: sprint?.endDate?.slice(0, 10),
    fixVersion: version?.name,
    fixVersionReleaseDate: version?.releaseDate,
    url: `${base}/browse/${raw.key}`,
  };
}

async function fetchIssue(key: string, as: Actor, sprintFieldId?: string): Promise<RawIssue | undefined> {
  const fields = ['summary', 'status', 'assignee', 'fixVersions', ...(sprintFieldId ? [sprintFieldId] : [])].join(',');
  const res = await jira(as).requestJira(route`/rest/api/3/issue/${key}?fields=${fields}`);
  if (res.status === 404 || res.status === 403) return undefined; // deleted, or not visible to this user
  if (!res.ok) throw new Error(`Jira returned ${res.status} for ${key}.`);
  return (await res.json()) as RawIssue;
}

/**
 * Live Jira data for linked issues, in the same order as `issueKeys`.
 * Issues that no longer exist (or the user can't see) are left out.
 */
export async function getLinkedIssues(issueKeys: string[], as: Actor = 'user'): Promise<LinkedIssue[]> {
  if (!issueKeys.length) return [];
  const [base, sprintFieldId] = await Promise.all([getBaseUrl(), getSprintFieldId()]);
  const raws = await Promise.all(issueKeys.map((k) => fetchIssue(k, as, sprintFieldId)));
  return raws.filter((r): r is RawIssue => Boolean(r)).map((r) => toLinkedIssue(r, base, sprintFieldId));
}

/** Keys from the list that don't exist or that the user can't see. */
export async function findMissingIssues(issueKeys: string[], as: Actor = 'user'): Promise<string[]> {
  const found = await Promise.all(
    issueKeys.map(async (k) => {
      const res = await jira(as).requestJira(route`/rest/api/3/issue/${k}?fields=summary`);
      return res.ok;
    }),
  );
  return issueKeys.filter((_, i) => !found[i]);
}

const KEY_LIKE = /^[A-Za-z][A-Za-z0-9_]+-\d+$/;

/** Issue picker search: exact key match first, then text matches. Empty query = recently updated. */
export async function searchIssues(
  query: string,
  as: Actor = 'user',
): Promise<Pick<LinkedIssue, 'key' | 'summary' | 'statusName'>[]> {
  const q = query.trim();
  const results: Pick<LinkedIssue, 'key' | 'summary' | 'statusName'>[] = [];

  if (KEY_LIKE.test(q)) {
    const exact = await fetchIssue(q.toUpperCase(), as);
    if (exact) results.push({ key: exact.key, summary: exact.fields.summary, statusName: exact.fields.status.name });
  }

  const escaped = q.replace(/[\\"]/g, (c) => `\\${c}`);
  const jql = q
    ? `text ~ "${escaped}*" OR summary ~ "${escaped}" ORDER BY updated DESC`
    : 'ORDER BY updated DESC';
  const res = await jira(as).requestJira(route`/rest/api/3/search/jql`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ jql, maxResults: 10, fields: ['summary', 'status'] }),
  });
  if (res.ok) {
    const body = (await res.json()) as { issues: RawIssue[] };
    for (const i of body.issues) {
      if (!results.some((r) => r.key === i.key)) {
        results.push({ key: i.key, summary: i.fields.summary, statusName: i.fields.status.name });
      }
    }
  } else if (!results.length) {
    // A text search can fail on odd characters; treat it as "no results" rather than an error.
    log('jira.search.failed', { status: res.status });
  }
  return results.slice(0, 10);
}
