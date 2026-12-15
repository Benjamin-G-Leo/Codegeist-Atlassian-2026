import type { ThemeAppearance } from '@atlaskit/lozenge';
import type { PromiseStatus } from './types';

export const STATUS_ORDER: PromiseStatus[] = ['BROKEN', 'AT_RISK', 'ON_TRACK', 'KEPT'];

export const STATUS_META: Record<PromiseStatus, { label: string; appearance: ThemeAppearance }> = {
  ON_TRACK: { label: 'On track', appearance: 'inprogress' },
  AT_RISK: { label: 'At risk', appearance: 'moved' },
  BROKEN: { label: 'Broken', appearance: 'removed' },
  KEPT: { label: 'Kept', appearance: 'success' },
};

/** "15 Jan 2027" — readable and unambiguous across locales. */
export function formatDate(iso: string): string {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** Whole days from today (UTC) to the date; negative = overdue. */
export function daysUntil(iso: string): number {
  const today = new Date();
  const start = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return Math.round((Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) - start) / 86_400_000);
}
