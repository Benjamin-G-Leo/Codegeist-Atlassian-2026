import type {
  CustomerPromise,
  LinkedIssue,
  PromiseStatus,
  RelatedItem,
} from './types';

export const MOCK_ISSUES: Record<string, LinkedIssue> = {
  'SHOP-42': {
    key: 'SHOP-42',
    summary: 'Implement streaming CSV export for order reports',
    statusName: 'In Progress',
    statusCategory: 'indeterminate',
    assigneeAccountId: 'acc-eng-1',
    assigneeName: 'Maya Lin',
    sprintName: 'Sprint 15',
    sprintEndDate: '2026-12-28',
    fixVersion: 'v2.4.0',
    fixVersionReleaseDate: '2027-01-10',
    url: 'https://example.atlassian.net/browse/SHOP-42',
  },
  'SHOP-58': {
    key: 'SHOP-58',
    summary: 'Add SAML 2.0 SSO configuration UI',
    statusName: 'In Progress',
    statusCategory: 'indeterminate',
    assigneeAccountId: 'acc-eng-2',
    assigneeName: 'Devon Patel',
    sprintName: 'Sprint 14',
    sprintEndDate: '2026-12-18',
    fixVersion: 'v2.3.0',
    fixVersionReleaseDate: '2026-12-22',
    url: 'https://example.atlassian.net/browse/SHOP-58',
  },
  'SHOP-61': {
    key: 'SHOP-61',
    summary: 'Increase webhook retry backoff limit',
    statusName: 'To Do',
    statusCategory: 'new',
    assigneeAccountId: 'acc-eng-1',
    assigneeName: 'Maya Lin',
    sprintName: 'Sprint 16',
    sprintEndDate: '2027-01-12',
    url: 'https://example.atlassian.net/browse/SHOP-61',
  },
  'SHOP-33': {
    key: 'SHOP-33',
    summary: 'Audit log retention policy settings',
    statusName: 'Done',
    statusCategory: 'done',
    assigneeAccountId: 'acc-eng-3',
    assigneeName: 'Samira Chen',
    sprintName: 'Sprint 13',
    sprintEndDate: '2026-12-04',
    fixVersion: 'v2.2.0',
    fixVersionReleaseDate: '2026-12-05',
    url: 'https://example.atlassian.net/browse/SHOP-33',
  },
};

export const MOCK_PROMISES: CustomerPromise[] = [
  {
    id: 'prom-1',
    title: 'CSV export',
    description: 'Bulk order history CSV export available in the admin portal.',
    customer: 'Acme Corp',
    ownerAccountId: 'acc-cs-1',
    ownerName: 'Alex Rivera',
    dueDate: '2026-12-20',
    issueKeys: ['SHOP-42'],
    source: { type: 'agent' },
    status: 'AT_RISK',
    riskReason: 'SHOP-42 moved to Sprint 15 ending 2026-12-28 (after due date 2026-12-20).',
    history: [
      {
        at: '2026-12-01T10:00:00Z',
        to: 'ON_TRACK',
        reason: 'Promise logged from Q4 check-in notes',
        by: 'agent',
      },
      {
        at: '2026-12-14T09:00:00Z',
        from: 'ON_TRACK',
        to: 'AT_RISK',
        reason: 'SHOP-42 sprint end date (2026-12-28) exceeds due date (2026-12-20)',
        by: 'scan',
      },
    ],
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-14T09:00:00Z',
  },
  {
    id: 'prom-2',
    title: 'SAML SSO support',
    description: 'Enable Okta SAML 2.0 single sign-on for Acme workspaces.',
    customer: 'Acme Corp',
    ownerAccountId: 'acc-cs-1',
    ownerName: 'Alex Rivera',
    dueDate: '2026-12-24',
    issueKeys: ['SHOP-58'],
    source: { type: 'confluence', url: 'https://example.atlassian.net/wiki/spaces/CS/pages/101' },
    status: 'ON_TRACK',
    history: [
      {
        at: '2026-12-03T14:30:00Z',
        to: 'ON_TRACK',
        reason: 'Created from Confluence customer brief',
        by: 'user',
      },
    ],
    createdAt: '2026-12-03T14:30:00Z',
    updatedAt: '2026-12-03T14:30:00Z',
  },
  {
    id: 'prom-3',
    title: 'Webhook retry improvements',
    description: 'Exponential backoff up to 24h for failed order webhooks.',
    customer: 'Globex',
    ownerAccountId: 'acc-cs-2',
    ownerName: 'Jordan Lee',
    dueDate: '2026-12-10',
    issueKeys: ['SHOP-61'],
    source: { type: 'manual' },
    status: 'BROKEN',
    riskReason: 'Due date 2026-12-10 passed and SHOP-61 is still To Do.',
    history: [
      {
        at: '2026-11-25T11:00:00Z',
        to: 'ON_TRACK',
        reason: 'Logged manually after Globex QBR',
        by: 'user',
      },
      {
        at: '2026-12-11T08:00:00Z',
        from: 'ON_TRACK',
        to: 'BROKEN',
        reason: 'Due date 2026-12-10 passed with linked issue SHOP-61 incomplete',
        by: 'scan',
      },
    ],
    createdAt: '2026-11-25T11:00:00Z',
    updatedAt: '2026-12-11T08:00:00Z',
  },
  {
    id: 'prom-4',
    title: 'Audit log retention controls',
    description: 'Configurable 90/180/365-day audit log retention for compliance.',
    customer: 'Initech',
    ownerAccountId: 'acc-cs-2',
    ownerName: 'Jordan Lee',
    dueDate: '2026-12-06',
    issueKeys: ['SHOP-33'],
    source: { type: 'crm' },
    status: 'KEPT',
    history: [
      {
        at: '2026-11-18T09:15:00Z',
        to: 'ON_TRACK',
        reason: 'Imported from CRM renewal notes',
        by: 'agent',
      },
      {
        at: '2026-12-05T16:00:00Z',
        from: 'ON_TRACK',
        to: 'KEPT',
        reason: 'SHOP-33 completed and released in v2.2.0',
        by: 'user',
      },
    ],
    createdAt: '2026-11-18T09:15:00Z',
    updatedAt: '2026-12-05T16:00:00Z',
  },
];

export const MOCK_RELATED_ITEMS: Record<string, RelatedItem[]> = {
  'prom-1': [
    {
      type: 'confluence-page',
      title: 'Acme Corp Q4 Renewal & Feature Commitments',
      url: 'https://example.atlassian.net/wiki/spaces/CS/pages/101',
      why: 'Mentions Acme Corp and CSV export timeline',
    },
    {
      type: 'person',
      title: 'Maya Lin',
      url: 'https://example.atlassian.net/jira/people/acc-eng-1',
      why: 'Assignee on linked issue SHOP-42',
    },
  ],
};

export function computeCustomerCounts(
  promises: CustomerPromise[],
): { name: string; counts: Record<PromiseStatus, number> }[] {
  const map = new Map<string, Record<PromiseStatus, number>>();
  for (const p of promises) {
    let counts = map.get(p.customer);
    if (!counts) {
      counts = { ON_TRACK: 0, AT_RISK: 0, BROKEN: 0, KEPT: 0 };
      map.set(p.customer, counts);
    }
    counts[p.status] += 1;
  }
  return Array.from(map.entries()).map(([name, counts]) => ({ name, counts }));
}
