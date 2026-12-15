import api, { route } from '@forge/api';
import type { RelatedItem } from '../types';
import { log } from './log';

/**
 * "Related context" for a promise from the Teamwork Graph API (Preview, asUser only; see #4).
 * For each linked issue we ask the graph what blocks it, what it's linked to and what it belongs to,
 * then label each result with why it matters for the promise.
 * New apps can't run raw Cypher, so this uses the curated jiraWorkItemHierarchy query.
 */

// Filtering by `kinds` currently fails server-side in the Preview ("In evaluation not implemented yet"),
// so we ask for every connection once and label it generically.
type Kind = 'ALL';

const KINDS: Kind[] = ['ALL'];

const query = (_kind: Kind) => `
query promiseKeeper_related($workItemAri: ID!) {
  jiraWorkItemHierarchy(id: $workItemAri, first: 10) {
    edges {
      node {
        ... on JiraWorkItem {
          id
        }
      }
    }
  }
}`;

interface GraphResult {
  data?: { jiraWorkItemHierarchy?: { edges: { node?: { id?: string } }[] } };
  errors?: { message: string }[];
}

const MAX_ISSUES = 5;

interface IssueLink {
  type: { inward: string; outward: string };
  inwardIssue?: { key: string };
  outwardIssue?: { key: string };
}

async function issueIdAndBase(key: string): Promise<{ id: string; base: string; links: IssueLink[] } | undefined> {
  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${key}?fields=issuelinks`);
  if (!res.ok) return undefined;
  const body = (await res.json()) as { id: string; self: string; fields: { issuelinks?: IssueLink[] } };
  return { id: body.id, base: new URL(body.self).origin, links: body.fields.issuelinks ?? [] };
}

/** The graph says two issues are connected but not how; Jira's link names that ("blocks", "is blocked by"). */
function describe(relatedKey: string, sourceKey: string, links: IssueLink[]): string {
  const link = links.find((l) => l.inwardIssue?.key === relatedKey || l.outwardIssue?.key === relatedKey);
  if (!link) return `Connected to ${sourceKey}`;
  // inwardIssue = related means "related <outward verb> source", e.g. SHOP-3 blocks SHOP-4.
  const verb = link.inwardIssue?.key === relatedKey ? link.type.outward : link.type.inward;
  return `${verb.charAt(0).toUpperCase()}${verb.slice(1)} ${sourceKey}`;
}

/** The graph returns issue ARIs only (JiraWorkItem has no title field), so read key + summary from Jira. */
async function issueById(issueId: string): Promise<{ key: string; summary: string } | undefined> {
  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueId}?fields=summary`);
  if (!res.ok) return undefined;
  const body = (await res.json()) as { key: string; fields: { summary: string } };
  return { key: body.key, summary: body.fields.summary };
}

export async function getRelatedContext(
  issueKeys: string[],
  cloudId: string | undefined,
): Promise<{ items: RelatedItem[]; available: boolean }> {
  if (!cloudId || !issueKeys.length) return { items: [], available: Boolean(cloudId) };

  const items: RelatedItem[] = [];
  const seen = new Set<string>(); // de-duplicates; linked issues stay in (e.g. "SHOP-3 blocks SHOP-4")
  let anySucceeded = false;

  for (const key of issueKeys.slice(0, MAX_ISSUES)) {
    const issue = await issueIdAndBase(key);
    if (!issue) continue;
    const ari = `ari:cloud:jira:${cloudId}:issue/${issue.id}`;

    for (const kind of KINDS) {
      try {
        const res = await api.asUser().requestTeamworkGraph(query(kind), { workItemAri: ari });
        const body = (await res.json()) as GraphResult;
        if (!res.ok || body.errors?.length) {
          log('twg.query.failed', { kind, status: res.status, errors: body.errors?.map((e) => e.message).slice(0, 2) });
          continue;
        }
        anySucceeded = true;
        for (const edge of body.data?.jiraWorkItemHierarchy?.edges ?? []) {
          const nodeId = edge.node?.id?.match(/issue\/(\d+)$/)?.[1];
          if (!nodeId) continue;
          const related = await issueById(nodeId);
          if (!related) continue;
          const pair = [related.key, key].sort().join('|'); // show each connection once, not from both ends
          if (seen.has(pair)) continue;
          seen.add(pair);
          items.push({
            type: 'jira-issue',
            title: `${related.key} · ${related.summary}`,
            url: `${issue.base}/browse/${related.key}`,
            why: describe(related.key, key, issue.links),
          });
        }
      } catch (err) {
        log('twg.query.error', { kind, message: String(err) });
      }
    }
  }
  return { items, available: anySucceeded };
}
