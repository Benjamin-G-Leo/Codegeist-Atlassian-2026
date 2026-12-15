import api, { route } from '@forge/api';
import type { CustomerPromise, LinkedIssue, PromiseStatus } from '../types';
import { findPromises, savePromise } from '../storage/promises';
import { getLinkedIssues } from '../lib/jira';
import { log } from '../lib/log';
import { evaluate, prettyDate, type Verdict } from './rules';

export interface StatusChange {
  id: string;
  from: PromiseStatus;
  to: PromiseStatus;
  reason: string;
}

const LABEL: Record<PromiseStatus, string> = {
  ON_TRACK: 'On track',
  AT_RISK: 'At risk',
  BROKEN: 'Broken',
  KEPT: 'Kept',
};

export function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Posts a comment on the issue causing the risk, @-mentioning the promise owner so Jira notifies them. */
async function commentOnIssue(issueKey: string, promise: CustomerPromise, verdict: Verdict): Promise<void> {
  const body = {
    type: 'doc',
    version: 1,
    content: [
      {
        type: 'paragraph',
        content: [
          { type: 'mention', attrs: { id: promise.ownerAccountId } },
          {
            type: 'text',
            text: ` heads-up from Promise Keeper: the promise to ${promise.customer}, "${promise.title}" (due ${prettyDate(promise.dueDate)}), is now `,
          },
          { type: 'text', text: LABEL[verdict.status], marks: [{ type: 'strong' }] },
          { type: 'text', text: '.' },
        ],
      },
      { type: 'paragraph', content: [{ type: 'text', text: verdict.riskReason ?? '' }] },
    ],
  };
  const res = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ body }),
  });
  if (!res.ok) log('scan.comment.failed', { issueKey, status: res.status });
}

/**
 * Re-evaluates one promise against fresh Jira data and saves it if anything changed.
 * Returns the status change, if there was one. Comments only when a promise gets worse.
 */
export async function applyVerdict(
  promise: CustomerPromise,
  issues: LinkedIssue[],
  options: { comment: boolean; today?: string } = { comment: true },
): Promise<{ promise: CustomerPromise; change?: StatusChange }> {
  const verdict = evaluate(promise, issues, options.today ?? todayUtc());
  const statusChanged = verdict.status !== promise.status;
  const reasonChanged = (verdict.riskReason ?? undefined) !== (promise.riskReason ?? undefined);
  if (!statusChanged && !reasonChanged) return { promise };

  const now = new Date().toISOString();
  const reason =
    verdict.riskReason ?? (verdict.status === 'ON_TRACK' ? 'All linked work is planned to land before the promised date.' : '');
  const next: CustomerPromise = {
    ...promise,
    status: verdict.status,
    riskReason: verdict.riskReason,
    updatedAt: now,
    history: statusChanged
      ? [...promise.history, { at: now, from: promise.status, to: verdict.status, reason, by: 'scan' }]
      : promise.history,
  };
  await savePromise(next);

  if (!statusChanged) return { promise: next };
  const change: StatusChange = { id: promise.id, from: promise.status, to: verdict.status, reason };
  log('scan.changed', { ...change });

  const gotWorse = verdict.status === 'AT_RISK' || verdict.status === 'BROKEN';
  const commentOn = verdict.culpritKey ?? promise.issueKeys[0];
  if (options.comment && gotWorse && commentOn) {
    try {
      await commentOnIssue(commentOn, next, verdict);
    } catch (err) {
      log('scan.comment.error', { message: String(err) });
    }
  }
  return { promise: next, change };
}

/** Scans every promise that isn't kept. Runs as the app so results don't depend on who clicked. */
export async function scanAll(): Promise<{ scanned: number; changed: StatusChange[] }> {
  const promises = (await findPromises()).filter((p) => p.status !== 'KEPT');
  const keys = [...new Set(promises.flatMap((p) => p.issueKeys))];
  const issues = await getLinkedIssues(keys, 'app');
  const byKey = new Map(issues.map((i) => [i.key, i]));

  const changed: StatusChange[] = [];
  for (const p of promises) {
    const mine = p.issueKeys.map((k) => byKey.get(k)).filter((i): i is LinkedIssue => Boolean(i));
    const { change } = await applyVerdict(p, mine);
    if (change) changed.push(change);
  }
  log('scan.done', { scanned: promises.length, changed: changed.length });
  return { scanned: promises.length, changed };
}
