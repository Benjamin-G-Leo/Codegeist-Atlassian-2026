import type { CustomerPromise, LinkedIssue, PromiseStatus } from '../types';

/**
 * The risk rules, as one pure function so the hourly scan, "Scan now" and saving a promise all agree.
 * Order of precedence: Broken (date passed, work not done) > At risk (work lands too late / isn't planned) > On track.
 * KEPT is only ever set by a person, so it is never changed here.
 */

export const UNPLANNED_WARNING_DAYS = 14;

export interface Verdict {
  status: PromiseStatus;
  riskReason?: string;
  /** The issue to comment on when the status changes (the one causing the risk). */
  culpritKey?: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function prettyDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) / 86_400_000);
}

function andMore(reasons: string[]): string {
  return reasons.length > 1 ? `${reasons[0]} (+${reasons.length - 1} more)` : reasons[0];
}

export function evaluate(promise: CustomerPromise, issues: LinkedIssue[], today: string): Verdict {
  if (promise.status === 'KEPT') return { status: 'KEPT' };

  const due = promise.dueDate;
  const byKey = new Map(issues.map((i) => [i.key, i]));
  const missing = promise.issueKeys.filter((k) => !byKey.has(k));
  const open = promise.issueKeys.map((k) => byKey.get(k)).filter((i): i is LinkedIssue => !!i && i.statusCategory !== 'done');

  // Broken: the date has passed and the work isn't finished.
  if (today > due) {
    if (!promise.issueKeys.length) {
      return { status: 'BROKEN', riskReason: `Was due ${prettyDate(due)} and no Jira work is linked.` };
    }
    if (open.length) {
      const keys = open.map((i) => i.key).join(', ');
      return {
        status: 'BROKEN',
        riskReason: `Was due ${prettyDate(due)} and ${keys} ${open.length === 1 ? 'is' : 'are'} still not done.`,
        culpritKey: open[0].key,
      };
    }
  }

  // At risk: some linked work will land after the promised date, isn't planned, or has gone missing.
  const reasons: { text: string; key?: string }[] = [];
  for (const k of missing) reasons.push({ text: `${k} no longer exists or can't be read.` });
  for (const i of open) {
    if (i.sprintEndDate && i.sprintEndDate > due) {
      reasons.push({
        text: `${i.key} is planned for ${i.sprintName ?? 'a sprint'}, which ends ${prettyDate(i.sprintEndDate)}, after the promised ${prettyDate(due)}.`,
        key: i.key,
      });
    } else if (i.fixVersionReleaseDate && i.fixVersionReleaseDate > due) {
      reasons.push({
        text: `${i.key} ships in ${i.fixVersion ?? 'a release'} on ${prettyDate(i.fixVersionReleaseDate)}, after the promised ${prettyDate(due)}.`,
        key: i.key,
      });
    } else if (!i.sprintName && !i.fixVersionReleaseDate) {
      const left = daysBetween(today, due);
      if (left <= UNPLANNED_WARNING_DAYS) {
        reasons.push({
          text: `${i.key} isn't planned in any sprint and the promise is due in ${left} day${left === 1 ? '' : 's'}.`,
          key: i.key,
        });
      }
    }
  }
  if (!promise.issueKeys.length && daysBetween(today, due) <= UNPLANNED_WARNING_DAYS) {
    reasons.push({ text: `Due ${prettyDate(due)} and no Jira work is linked yet.` });
  }

  if (reasons.length) {
    return {
      status: 'AT_RISK',
      riskReason: andMore(reasons.map((r) => r.text)),
      culpritKey: reasons.find((r) => r.key)?.key,
    };
  }
  return { status: 'ON_TRACK' };
}
