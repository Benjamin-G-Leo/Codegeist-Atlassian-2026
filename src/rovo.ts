import api, { route } from '@forge/api';
import type { CustomerPromise, LinkedIssue, PromiseStatus } from './types';
import { findPromises } from './storage/promises';
import { getLinkedIssues } from './lib/jira';
import { log } from './lib/log';
import { createPromise } from './resolvers/promises';
import { prettyDate } from './risk/rules';

/**
 * Rovo actions for the Promise Keeper agent (issue #24).
 * Rovo passes the inputs from manifest.yml as top-level fields of the payload. Actions return plain text
 * that the agent reads; keep it short, factual and easy for a model to quote.
 */

type Payload = Record<string, unknown> & { context?: Record<string, unknown> };

const LABEL: Record<PromiseStatus, string> = { ON_TRACK: 'On track', AT_RISK: 'At risk', BROKEN: 'Broken', KEPT: 'Kept' };
const STATUS_BY_WORD: Record<string, PromiseStatus> = {
  on_track: 'ON_TRACK',
  'on track': 'ON_TRACK',
  at_risk: 'AT_RISK',
  'at risk': 'AT_RISK',
  risk: 'AT_RISK',
  broken: 'BROKEN',
  kept: 'KEPT',
};

function text(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

/** Who is talking to the agent. Rovo actions run with the user's identity, so /myself answers that. */
async function currentAccountId(payload: Payload): Promise<string | undefined> {
  const fromContext = payload.context?.accountId;
  if (typeof fromContext === 'string') return fromContext;
  try {
    const res = await api.asUser().requestJira(route`/rest/api/3/myself`);
    if (res.ok) return ((await res.json()) as { accountId: string }).accountId;
  } catch (err) {
    log('rovo.myself.failed', { message: String(err) });
  }
  return undefined;
}

function describe(p: CustomerPromise, issues?: LinkedIssue[]): string {
  const lines = [
    `• "${p.title}" for ${p.customer}: ${LABEL[p.status]}, promised by ${prettyDate(p.dueDate)}, owner ${p.ownerName}.`,
  ];
  if (p.riskReason && p.status !== 'KEPT') lines.push(`  Why: ${p.riskReason}`);
  if (p.description) lines.push(`  Notes: ${p.description}`);
  if (issues) {
    for (const k of p.issueKeys) {
      const i = issues.find((x) => x.key === k);
      lines.push(
        i
          ? `  ${i.key} "${i.summary}": ${i.statusName}${i.sprintName ? `, ${i.sprintName}${i.sprintEndDate ? ` ends ${prettyDate(i.sprintEndDate)}` : ''}` : ', not in a sprint'}${i.assigneeName ? `, assignee ${i.assigneeName}` : ''}`
          : `  ${k}: can't be read`,
      );
    }
  } else if (p.issueKeys.length) {
    lines.push(`  Linked: ${p.issueKeys.join(', ')}`);
  }
  return lines.join('\n');
}

/** CREATE: log one promise. The agent calls this once per promise it extracted from notes. */
export async function logPromise(payload: Payload): Promise<string> {
  try {
    const accountId = await currentAccountId(payload);
    const issueKeys = (text(payload.issueKeys) ?? '')
      .split(/[\s,;]+/)
      .map((k) => k.trim())
      .filter(Boolean);
    const { promise } = await createPromise({
      payload: {
        title: payload.title,
        customer: payload.customer,
        dueDate: payload.dueDate,
        issueKeys,
        description: text(payload.notes),
        source: { type: 'agent' },
      },
      context: { accountId },
    });
    log('rovo.logged', { id: promise.id });
    return `Logged:\n${describe(promise)}`;
  } catch (err) {
    return `Could not log the promise: ${err instanceof Error ? err.message : String(err)}`;
  }
}

/** GET: find promises by customer, status, issue key or words in the title, with live Jira details. */
export async function findPromisesAction(payload: Payload): Promise<string> {
  const customer = text(payload.customer);
  const statusWord = text(payload.status)?.toLowerCase();
  const status = statusWord ? STATUS_BY_WORD[statusWord] : undefined;
  const issueKey = text(payload.issueKey)?.toUpperCase();
  const query = text(payload.query)?.toLowerCase();

  let rows = await findPromises({ status, issueKey });
  if (customer) {
    const c = customer.toLowerCase();
    rows = rows.filter((p) => p.customer.toLowerCase().includes(c));
  }
  if (query) {
    rows = rows.filter((p) => `${p.title} ${p.description ?? ''}`.toLowerCase().includes(query));
  }
  if (!rows.length) return 'No promises match. (Customers with promises: ' + [...new Set((await findPromises()).map((p) => p.customer))].join(', ') + ')';

  const shown = rows.slice(0, 10);
  const issues = await getLinkedIssues([...new Set(shown.flatMap((p) => p.issueKeys))], 'user');
  const more = rows.length > shown.length ? `\n(${rows.length - shown.length} more not shown; narrow the search.)` : '';
  return `${rows.length} promise${rows.length === 1 ? '' : 's'} found:\n${shown.map((p) => describe(p, issues)).join('\n')}${more}`;
}

/** GET: everything at risk or broken, worst first, with reasons. */
export async function riskReport(payload: Payload): Promise<string> {
  const customer = text(payload.customer)?.toLowerCase();
  const rows = (await findPromises())
    .filter((p) => p.status === 'AT_RISK' || p.status === 'BROKEN')
    .filter((p) => !customer || p.customer.toLowerCase().includes(customer))
    .sort((a, b) => (a.status === b.status ? a.dueDate.localeCompare(b.dueDate) : a.status === 'BROKEN' ? -1 : 1));
  if (!rows.length) return customer ? `No promises to ${payload.customer} are at risk or broken.` : 'No promises are at risk or broken right now.';
  return `${rows.length} promise${rows.length === 1 ? ' needs' : 's need'} attention:\n${rows.map((p) => describe(p)).join('\n')}`;
}
