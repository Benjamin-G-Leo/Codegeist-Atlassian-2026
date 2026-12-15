import kvs from '@forge/kvs';
import type { CustomerPromise, PromiseStatus } from '../types';

/**
 * Promises live in the Custom Entity Store as entity `promise` (schema in manifest.yml).
 * `kind` is a constant so the `by-kind` index can list every promise ordered by due date.
 * Arrays (issueKeys, history) can't be indexed, so lookups by issue key filter in memory;
 * fine at our scale (hundreds of promises).
 */
const ENTITY = 'promise';
const KIND = 'promise';
const PAGE = 100;

type StoredPromise = CustomerPromise & { kind: typeof KIND };

function store() {
  return kvs.entity<StoredPromise>(ENTITY);
}

function strip({ kind: _kind, ...rest }: StoredPromise): CustomerPromise {
  return rest;
}

export async function getPromiseById(id: string): Promise<CustomerPromise | undefined> {
  const found = await store().get(id);
  return found ? strip(found) : undefined;
}

export async function savePromise(promise: CustomerPromise): Promise<void> {
  await store().set(promise.id, { ...promise, kind: KIND });
}

export async function removePromise(id: string): Promise<void> {
  await store().delete(id);
}

type IndexName = 'by-kind' | 'by-customer' | 'by-status' | 'by-owner';

async function queryAll(index: IndexName, partition: string): Promise<CustomerPromise[]> {
  const out: CustomerPromise[] = [];
  let cursor: string | undefined;
  do {
    let q = store().query().index(index, { partition: [partition] }).limit(PAGE);
    if (cursor) q = q.cursor(cursor);
    const page = await q.getMany();
    out.push(...page.results.map((r) => strip(r.value)));
    cursor = page.nextCursor;
  } while (cursor);
  return out; // ordered by dueDate ascending (index range)
}

export interface PromiseFilter {
  customer?: string;
  status?: PromiseStatus;
  ownerAccountId?: string;
  issueKey?: string;
}

/** Uses the most selective index available, then applies the remaining filters in memory. */
export async function findPromises(filter: PromiseFilter = {}): Promise<CustomerPromise[]> {
  let rows: CustomerPromise[];
  if (filter.customer) rows = await queryAll('by-customer', filter.customer);
  else if (filter.ownerAccountId) rows = await queryAll('by-owner', filter.ownerAccountId);
  else if (filter.status) rows = await queryAll('by-status', filter.status);
  else rows = await queryAll('by-kind', KIND);

  return rows.filter(
    (p) =>
      (!filter.customer || p.customer === filter.customer) &&
      (!filter.status || p.status === filter.status) &&
      (!filter.ownerAccountId || p.ownerAccountId === filter.ownerAccountId) &&
      (!filter.issueKey || p.issueKeys.includes(filter.issueKey)),
  );
}
