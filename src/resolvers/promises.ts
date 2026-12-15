import { randomUUID } from 'node:crypto';
import type Resolver from '@forge/resolver';
import type { CustomerPromise, PromiseStatus, PromiseWithIssues } from '../types';
import { findPromises, getPromiseById, removePromise, savePromise } from '../storage/promises';
import { findMissingIssues, getLinkedIssues, getUserName, searchIssues as searchJira } from '../lib/jira';
import { log } from '../lib/log';
import { getRelatedContext as relatedFromGraph } from '../lib/teamworkGraph';
import { applyVerdict, scanAll } from '../risk/scan';
import {
  fail,
  optionalText,
  requireDate,
  requireId,
  requireIssueKeys,
  requireSource,
  requireText,
} from '../lib/validate';

const STATUSES: PromiseStatus[] = ['ON_TRACK', 'AT_RISK', 'BROKEN', 'KEPT'];

type Payload = Record<string, unknown>;
interface Req {
  payload: Payload;
  context: { accountId?: string; cloudId?: string };
}

function currentUser(req: Req): string {
  return req.context.accountId ?? fail('You must be logged in to Jira to do this.');
}

/** Rejects keys that don't exist (or the user can't see), so promises never point at nothing. */
async function requireExistingIssues(keys: string[]): Promise<void> {
  const missing = await findMissingIssues(keys);
  if (missing.length) fail(`${missing.join(', ')} ${missing.length === 1 ? "doesn't" : "don't"} exist or you can't see ${missing.length === 1 ? 'it' : 'them'}.`);
}

/** Applies the risk rules straight away so a new or edited promise shows the right status. No Jira comment. */
async function recheck(promise: CustomerPromise): Promise<CustomerPromise> {
  if (promise.status === 'KEPT') return promise;
  try {
    const issues = await getLinkedIssues(promise.issueKeys, 'app');
    return (await applyVerdict(promise, issues, { comment: false })).promise;
  } catch (err) {
    log('recheck.failed', { id: promise.id, message: String(err) });
    return promise; // the hourly scan will catch up
  }
}

async function loadOrFail(id: string): Promise<CustomerPromise> {
  return (await getPromiseById(id)) ?? fail(`Promise ${id} was not found. It may have been deleted.`);
}

export async function listPromises({ payload }: Req) {
  const status = payload.status as PromiseStatus | undefined;
  if (status !== undefined && !STATUSES.includes(status)) fail(`Unknown status ${String(status)}.`);
  const promises = await findPromises({
    customer: optionalText(payload.customer, 'Customer'),
    status,
    ownerAccountId: optionalText(payload.ownerAccountId, 'Owner'),
  });
  return { promises };
}

export async function listCustomers() {
  const byName = new Map<string, Record<PromiseStatus, number>>();
  for (const p of await findPromises()) {
    const counts = byName.get(p.customer) ?? { ON_TRACK: 0, AT_RISK: 0, BROKEN: 0, KEPT: 0 };
    counts[p.status] += 1;
    byName.set(p.customer, counts);
  }
  const customers = [...byName.entries()]
    .map(([name, counts]) => ({ name, counts }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { customers };
}

export async function getPromise({ payload }: Req): Promise<{ promise: PromiseWithIssues }> {
  const promise = await loadOrFail(requireId(payload.id));
  const issues = await getLinkedIssues(promise.issueKeys);
  return { promise: { ...promise, issues } };
}

export async function createPromise(req: Req) {
  const { payload } = req;
  const title = requireText(payload.title, 'Title');
  const customer = requireText(payload.customer, 'Customer', 100);
  const dueDate = requireDate(payload.dueDate);
  const issueKeys = requireIssueKeys(payload.issueKeys);
  await requireExistingIssues(issueKeys);
  const description = optionalText(payload.description, 'Description');
  const source = requireSource(payload.source);
  const ownerAccountId = optionalText(payload.ownerAccountId, 'Owner', 128) ?? currentUser(req);

  const now = new Date().toISOString();
  const promise: CustomerPromise = {
    id: randomUUID(),
    title,
    description,
    customer,
    ownerAccountId,
    ownerName: await getUserName(ownerAccountId),
    dueDate,
    issueKeys,
    source,
    status: 'ON_TRACK',
    history: [{ at: now, to: 'ON_TRACK', reason: 'Promise created', by: source.type === 'agent' ? 'agent' : 'user' }],
    createdAt: now,
    updatedAt: now,
  };
  await savePromise(promise);
  log('promise.created', { id: promise.id, customer, issues: issueKeys.length });
  return { promise: await recheck(promise) };
}

export async function updatePromise({ payload }: Req) {
  const existing = await loadOrFail(requireId(payload.id));
  const patch = (payload.patch ?? {}) as Payload;
  const next: CustomerPromise = { ...existing };

  if ('title' in patch) next.title = requireText(patch.title, 'Title');
  if ('description' in patch) next.description = optionalText(patch.description, 'Description');
  if ('customer' in patch) next.customer = requireText(patch.customer, 'Customer', 100);
  if ('dueDate' in patch) next.dueDate = requireDate(patch.dueDate);
  if ('issueKeys' in patch) {
    next.issueKeys = requireIssueKeys(patch.issueKeys);
    await requireExistingIssues(next.issueKeys.filter((k) => !existing.issueKeys.includes(k)));
  }
  if ('ownerAccountId' in patch && patch.ownerAccountId !== existing.ownerAccountId) {
    next.ownerAccountId = requireText(patch.ownerAccountId, 'Owner', 128);
    next.ownerName = await getUserName(next.ownerAccountId);
  }

  const now = new Date().toISOString();
  if ('status' in patch) {
    if (patch.status !== 'KEPT') fail('Only "KEPT" can be set by hand; other statuses come from the risk scan.');
    if (existing.status !== 'KEPT') {
      next.status = 'KEPT';
      next.riskReason = undefined;
      next.history = [...existing.history, { at: now, from: existing.status, to: 'KEPT', reason: 'Marked as kept', by: 'user' }];
    }
  }

  next.updatedAt = now;
  await savePromise(next);
  log('promise.updated', { id: next.id, fields: Object.keys(patch) });
  const affectsRisk = 'dueDate' in patch || 'issueKeys' in patch;
  return { promise: affectsRisk ? await recheck(next) : next };
}

export async function deletePromise({ payload }: Req) {
  const id = requireId(payload.id);
  await loadOrFail(id);
  await removePromise(id);
  log('promise.deleted', { id });
  return { ok: true as const };
}

export async function getPromisesForIssue({ payload }: Req) {
  const [issueKey] = requireIssueKeys([payload.issueKey]);
  return { promises: await findPromises({ issueKey }) };
}

export async function getRelatedContext({ payload, context }: Req) {
  const promise = await loadOrFail(requireId(payload.id));
  try {
    return await relatedFromGraph(promise.issueKeys, context.cloudId);
  } catch (err) {
    log('related.failed', { message: String(err) });
    return { items: [], available: false };
  }
}

export async function scanNow() {
  return scanAll();
}

export async function searchIssues({ payload }: Req) {
  const query = typeof payload.query === 'string' ? payload.query.slice(0, 100) : '';
  return { issues: await searchJira(query) };
}

export function registerPromiseResolvers(resolver: Resolver): void {
  const defs: Record<string, (req: Req) => unknown> = {
    listPromises,
    listCustomers,
    getPromise,
    createPromise,
    updatePromise,
    deletePromise,
    getPromisesForIssue,
    searchIssues,
    scanNow,
    getRelatedContext,
  };
  for (const [name, fn] of Object.entries(defs)) {
    resolver.define(name, async (req) => {
      try {
        const r = req as unknown as Req;
        return await fn({ ...r, payload: r.payload ?? {} });
      } catch (err) {
        log('resolver.error', { name, message: err instanceof Error ? err.message : String(err) });
        throw err;
      }
    });
  }
}
