/**
 * The one sanctioned logger for backend code (see AGENTS.md: no stray console.log).
 * Output appears in `forge logs` and in `forge tunnel`.
 */
export function log(event: string, details: Record<string, unknown> = {}): void {
  console.log(JSON.stringify({ event, ...details }));
}
