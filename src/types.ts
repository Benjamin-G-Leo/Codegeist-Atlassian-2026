// Copied from docs/CONTRACT.md v0.1. Keep in sync with static/*/src/types.ts.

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
