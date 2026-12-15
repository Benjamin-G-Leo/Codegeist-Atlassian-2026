import api, { route } from '@forge/api';
import type { LinkedIssue } from '../types';
import { log } from './log';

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

/** Live Jira data for linked issues. Filled in by issue #8; until then the drawer shows keys only. */
export async function getLinkedIssues(_issueKeys: string[]): Promise<LinkedIssue[]> {
  return [];
}
