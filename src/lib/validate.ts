import type { PromiseSource } from '../types';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISSUE_KEY = /^[A-Z][A-Z0-9_]+-\d+$/;
const SOURCES: PromiseSource[] = ['manual', 'agent', 'confluence', 'jsm', 'crm'];

/** Throws an Error whose message the UI can show as-is. */
export function fail(message: string): never {
  throw new Error(message);
}

export function requireText(value: unknown, field: string, max = 200): string {
  if (typeof value !== 'string' || !value.trim()) fail(`${field} is required.`);
  const trimmed = value.trim();
  if (trimmed.length > max) fail(`${field} must be at most ${max} characters.`);
  return trimmed;
}

export function optionalText(value: unknown, field: string, max = 2000): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  return requireText(value, field, max);
}

export function requireDate(value: unknown, field = 'Due date'): string {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) fail(`${field} must be a date like 2027-01-15.`);
  const d = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) fail(`${field} is not a real date.`);
  return value;
}

export function requireIssueKeys(value: unknown): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) fail('Linked issues must be a list of issue keys.');
  const keys = value.map((v) => (typeof v === 'string' ? v.trim().toUpperCase() : ''));
  const bad = keys.find((k) => !ISSUE_KEY.test(k));
  if (bad !== undefined) fail(`"${bad}" is not a Jira issue key (like SHOP-42).`);
  return [...new Set(keys)];
}

export function requireSource(value: unknown): { type: PromiseSource; url?: string } {
  if (value === undefined) return { type: 'manual' };
  const v = value as { type?: unknown; url?: unknown };
  if (!v || !SOURCES.includes(v.type as PromiseSource)) fail(`Source type must be one of: ${SOURCES.join(', ')}.`);
  return { type: v.type as PromiseSource, url: optionalText(v.url, 'Source URL') };
}

export function requireId(value: unknown): string {
  return requireText(value, 'id', 100);
}
