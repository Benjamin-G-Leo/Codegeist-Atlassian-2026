import { invoke } from '@forge/bridge';
import {
  computeCustomerCounts,
  MOCK_ISSUES,
  MOCK_PROMISES,
  MOCK_RELATED_ITEMS,
} from './mocks';
import type {
  CustomerPromise,
  LinkedIssue,
  PromiseSource,
  PromiseStatus,
  PromiseWithIssues,
  RelatedItem,
} from './types';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';
const MOCK_DELAY_MS = 300;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), MOCK_DELAY_MS);
  });
}

let mockStore: CustomerPromise[] = [...MOCK_PROMISES];

export async function listPromises(
  payload: { customer?: string; status?: PromiseStatus; ownerAccountId?: string } = {},
): Promise<{ promises: CustomerPromise[] }> {
  if (!USE_MOCKS) {
    return invoke<{ promises: CustomerPromise[] }>('listPromises', payload);
  }
  const filtered = mockStore.filter((p) => {
    if (payload.customer && p.customer !== payload.customer) return false;
    if (payload.status && p.status !== payload.status) return false;
    if (payload.ownerAccountId && p.ownerAccountId !== payload.ownerAccountId) return false;
    return true;
  });
  return delay({ promises: filtered });
}

export async function listCustomers(): Promise<{
  customers: { name: string; counts: Record<PromiseStatus, number> }[];
}> {
  if (!USE_MOCKS) {
    return invoke<{
      customers: { name: string; counts: Record<PromiseStatus, number> }[];
    }>('listCustomers', {});
  }
  return delay({ customers: computeCustomerCounts(mockStore) });
}

export async function getPromise(payload: {
  id: string;
}): Promise<{ promise: PromiseWithIssues }> {
  if (!USE_MOCKS) {
    return invoke<{ promise: PromiseWithIssues }>('getPromise', payload);
  }
  const found = mockStore.find((p) => p.id === payload.id);
  if (!found) {
    throw new Error(`Promise ${payload.id} not found`);
  }
  const issues = found.issueKeys
    .map((key) => MOCK_ISSUES[key])
    .filter((issue): issue is LinkedIssue => Boolean(issue));
  return delay({ promise: { ...found, issues } });
}

export async function createPromise(payload: {
  title: string;
  customer: string;
  dueDate: string;
  issueKeys: string[];
  description?: string;
  ownerAccountId?: string;
  source?: { type: PromiseSource; url?: string };
}): Promise<{ promise: CustomerPromise }> {
  if (!USE_MOCKS) {
    return invoke<{ promise: CustomerPromise }>('createPromise', payload);
  }
  const now = new Date().toISOString();
  const created: CustomerPromise = {
    id: `prom-${mockStore.length + 1}`,
    title: payload.title,
    description: payload.description,
    customer: payload.customer,
    ownerAccountId: payload.ownerAccountId ?? 'acc-cs-1',
    ownerName: 'Alex Rivera',
    dueDate: payload.dueDate,
    issueKeys: payload.issueKeys,
    source: payload.source ?? { type: 'manual' },
    status: 'ON_TRACK',
    history: [
      {
        at: now,
        to: 'ON_TRACK',
        reason: 'Promise created',
        by: 'user',
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
  mockStore = [created, ...mockStore];
  return delay({ promise: created });
}

export async function updatePromise(payload: {
  id: string;
  patch: Partial<
    Pick<
      CustomerPromise,
      'title' | 'description' | 'customer' | 'dueDate' | 'issueKeys' | 'ownerAccountId'
    >
  > & { status?: 'KEPT' };
}): Promise<{ promise: CustomerPromise }> {
  if (!USE_MOCKS) {
    return invoke<{ promise: CustomerPromise }>('updatePromise', payload);
  }
  const idx = mockStore.findIndex((p) => p.id === payload.id);
  if (idx === -1) {
    throw new Error(`Promise ${payload.id} not found`);
  }
  const existing = mockStore[idx];
  const now = new Date().toISOString();
  const updated: CustomerPromise = {
    ...existing,
    ...payload.patch,
    updatedAt: now,
  };
  mockStore = [...mockStore.slice(0, idx), updated, ...mockStore.slice(idx + 1)];
  return delay({ promise: updated });
}

export async function deletePromise(payload: { id: string }): Promise<{ ok: true }> {
  if (!USE_MOCKS) {
    return invoke<{ ok: true }>('deletePromise', payload);
  }
  mockStore = mockStore.filter((p) => p.id !== payload.id);
  return delay({ ok: true });
}

export async function getPromisesForIssue(payload: {
  issueKey: string;
}): Promise<{ promises: CustomerPromise[] }> {
  if (!USE_MOCKS) {
    return invoke<{ promises: CustomerPromise[] }>('getPromisesForIssue', payload);
  }
  const matches = mockStore.filter((p) => p.issueKeys.includes(payload.issueKey));
  return delay({ promises: matches });
}

export async function scanNow(): Promise<{
  scanned: number;
  changed: { id: string; from: PromiseStatus; to: PromiseStatus; reason: string }[];
}> {
  if (!USE_MOCKS) {
    return invoke<{
      scanned: number;
      changed: { id: string; from: PromiseStatus; to: PromiseStatus; reason: string }[];
    }>('scanNow', {});
  }
  return delay({ scanned: mockStore.length, changed: [] });
}

export async function getRelatedContext(payload: {
  id: string;
}): Promise<{ items: RelatedItem[]; available: boolean }> {
  if (!USE_MOCKS) {
    return invoke<{ items: RelatedItem[]; available: boolean }>(
      'getRelatedContext',
      payload,
    );
  }
  return delay({
    items: MOCK_RELATED_ITEMS[payload.id] ?? [],
    available: true,
  });
}

export async function searchIssues(payload: {
  query: string;
}): Promise<{ issues: Pick<LinkedIssue, 'key' | 'summary' | 'statusName'>[] }> {
  if (!USE_MOCKS) {
    return invoke<{ issues: Pick<LinkedIssue, 'key' | 'summary' | 'statusName'>[] }>(
      'searchIssues',
      payload,
    );
  }
  const q = payload.query.trim().toLowerCase();
  const issues = Object.values(MOCK_ISSUES)
    .filter(
      (issue) =>
        !q ||
        issue.key.toLowerCase().includes(q) ||
        issue.summary.toLowerCase().includes(q),
    )
    .map(({ key, summary, statusName }) => ({ key, summary, statusName }));
  return delay({ issues });
}

export async function getAppInfo(): Promise<{ seedEnabled: boolean }> {
  if (!USE_MOCKS) {
    return invoke<{ seedEnabled: boolean }>('getAppInfo', {});
  }
  return delay({ seedEnabled: true });
}

export async function seedDemo(): Promise<{ ok: true; promises: number }> {
  if (!USE_MOCKS) {
    return invoke<{ ok: true; promises: number }>('seedDemo', {});
  }
  mockStore = [...MOCK_PROMISES];
  return delay({ ok: true as const, promises: mockStore.length });
}
