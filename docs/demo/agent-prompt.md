# Promise Keeper: Rovo agent

The agent lives in `manifest.yml` (`rovo:agent` → `promise-keeper-agent`). This page explains what it does, why the
prompt says what it says, and gives tested inputs for the demo. If you change the prompt, change it in the manifest
and update this page in the same PR.

## What it does

| You say | The agent | Action(s) called |
|---|---|---|
| Paste meeting notes, an email or a call summary | Finds every commitment to a customer, turns relative dates into real ones, lists them and asks you to confirm, then logs them | `log-promise` (once per promise) |
| "What did we promise Acme Corp?" | Lists that customer's promises with live Jira status and sprint | `find-promises` |
| "Which customer promises are at risk?" | Lists at-risk and broken promises, worst first, quoting the reason | `risk-report` |
| "Draft an update for Initech" | Reads the facts, then writes an honest email for the owner to review | `find-promises` |

The same three actions are also exposed as **MCP tools** (`rovo:mcp` → `promise-keeper-mcp`), so Claude, Cursor or any MCP
client can ask the same questions from outside Atlassian.

Logging is a **CREATE** action, so Rovo always shows its own **Please review** card before anything is saved. The
agent never sends email; it only drafts.

## Why the prompt is written this way

- **Confirm before logging.** Notes are messy; a wrong date on a customer promise is worse than one extra click.
- **Never invent a date.** If the notes don't say when, the agent asks. A promise without a date can't be watched.
- **Relative dates → concrete dates.** "End of February" → `2027-02-28`; "Q1" → `31 March`. The risk engine needs a date.
- **Honest updates.** Say clearly when something slipped, offer a new date only if the Jira data supports one (for
  example the end of the sprint the work moved into), otherwise offer a call. No Jira keys or sprint names in customer
  emails.
- **Describe progress only as Jira says.** Added after testing: the first draft called a *To Do* issue "in progress".

## Conversation starters

- Log the promises from these meeting notes
- Which customer promises are at risk?
- What did we promise Acme Corp?
- Draft an update for Initech

## Tested inputs (use these in the demo)

**Meeting notes to paste** (logs two new promises: Globex on SHOP-10, Umbrella Inc on SHOP-5):

> Log the promises from these notes. Globex QBR, 15 Dec: we told their CTO the order-shipped webhook retries will be
> fixed by 29 January 2027 (that's SHOP-10). Also told Umbrella Inc that the bulk order API will be live by end of
> February, same work as SHOP-5.

Expected: two numbered promises (2027-01-29 / SHOP-10, 2027-02-28 / SHOP-5) → "Shall I log these?" → reply
"Yes, log both." → **Please review** card → **Confirm selected** → both logged as *On track*.

**Risk report:** "Which customer promises are at risk?" → Initech *Branded invoice PDFs* (broken) and Acme *SSO with
Okta* (at risk), each with its reason. After the slip scene, Acme *CSV export available* appears too.

**Draft:** "Draft an update for Acme Corp" (after the slip scene) → an email that says CSV export moved and gives the
end of SHOP Sprint 3 as the realistic new date, says SSO is also at risk, and ends with a reminder to review before
sending.

## Results from testing (15 Dec, development)

- Extraction from the notes above: correct titles, customers, dates and keys on the first try.
- Rovo's review card appeared for `log-promise`; both promises saved, owner = the person chatting.
- Initech draft: honest about the missed date, proposed the sprint end (28 Dec), reassured on the on-track promise.
  One wording issue ("in progress" for a To Do issue) fixed with the last prompt rule above.
