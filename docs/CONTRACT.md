# Contract — UI ⇄ backend (v0.1)

The only interface between `static/**` (frontend) and `src/**` (backend).
Change it only through a PR that touches this file alone and is approved by both humans (see `AGENTS.md`).

Frontend calls: `invoke<Response>('<resolverName>', payload)` from `@forge/bridge`.
Every resolver returns either the response shown, or throws; the frontend shows `error.message` to the user.

## Types

```ts
export type PromiseStatus = 'ON_TRACK' | 'AT_RISK' | 'BROKEN' | 'KEPT';

export type PromiseSource = 'manual' | 'agent' | 'confluence' | 'jsm' | 'crm';

export interface LinkedIssue {
  key: string;              // "SHOP-42"
  summary: string;
  statusName: string;       // Jira status, e.g. "In Progress"
  statusCategory: 'new' | 'indeterminate' | 'done';
  assigneeAccountId?: string;
  assigneeName?: string;
  sprintName?: string;
  sprintEndDate?: string;   // ISO date
  fixVersion?: string;
  fixVersionReleaseDate?: string;
  url: string;
}

export interface HistoryEntry {
  at: string;               // ISO datetime
  from?: PromiseStatus;
  to: PromiseStatus;
  reason: string;
  by: 'scan' | 'user' | 'agent';
}

export interface CustomerPromise {
  id: string;
  title: string;            // "CSV export available"
  description?: string;
  customer: string;         // "Acme Corp"
  ownerAccountId: string;   // who made the promise
  ownerName: string;
  dueDate: string;          // ISO date "2027-01-15"
  issueKeys: string[];
  source: { type: PromiseSource; url?: string };
  status: PromiseStatus;
  riskReason?: string;      // human-readable, set when AT_RISK or BROKEN
  history: HistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface PromiseWithIssues extends CustomerPromise {
  issues: LinkedIssue[];    // live Jira data for issueKeys
}

export interface RelatedItem {
  type: 'jira-issue' | 'confluence-page' | 'person' | 'other';
  title: string;
  url: string;
  why: string;              // "Mentions Acme Corp"
}
```

## Resolvers

| Name | Payload | Returns |
|---|---|---|
| `listPromises` | `{ customer?: string; status?: PromiseStatus; ownerAccountId?: string }` | `{ promises: CustomerPromise[] }` |
| `listCustomers` | `{}` | `{ customers: { name: string; counts: Record<PromiseStatus, number> }[] }` |
| `getPromise` | `{ id: string }` | `{ promise: PromiseWithIssues }` |
| `createPromise` | `{ title; customer; dueDate; issueKeys; description?; ownerAccountId?; source? }` (owner defaults to current user) | `{ promise: CustomerPromise }` |
| `updatePromise` | `{ id: string; patch: Partial<Pick<CustomerPromise, 'title' \| 'description' \| 'customer' \| 'dueDate' \| 'issueKeys' \| 'ownerAccountId'>> & { status?: 'KEPT' } }` | `{ promise: CustomerPromise }` |
| `deletePromise` | `{ id: string }` | `{ ok: true }` |
| `getPromisesForIssue` | `{ issueKey: string }` | `{ promises: CustomerPromise[] }` |
| `scanNow` | `{}` | `{ scanned: number; changed: { id: string; from: PromiseStatus; to: PromiseStatus; reason: string }[] }` |
| `getRelatedContext` | `{ id: string }` | `{ items: RelatedItem[]; available: boolean }` (`available: false` if Teamwork Graph isn't usable) |
| `searchIssues` | `{ query: string }` | `{ issues: Pick<LinkedIssue, 'key' \| 'summary' \| 'statusName'>[] }` (for the issue picker) |
| `getAppInfo` | `{}` | `{ seedEnabled: boolean }` (true only where the `SEED_ENABLED` variable is set: demo sites) |
| `seedDemo` | `{}` | `{ ok: true; promises: number }`; resets the six demo promises (IDs start with `demo-`) and the SHOP sample issues, never other promises; throws when seeding is off or there is no SHOP Scrum space |

In the issue panel, the frontend gets the current issue key from `view.getContext()` (`extension.issue.key`).

## Mock data
Frontend mocks live in `static/<app>/src/mocks.ts` and must type-check against the types above.
Use these customers so demo data matches the seed script: **Acme Corp**, **Globex**, **Initech**.
