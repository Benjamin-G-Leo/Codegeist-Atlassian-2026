# Demo video script (target 4:30, hard limit 5:00)

> **The published video is [on YouTube](https://youtu.be/HorZeSEWx70) (3:31).** It follows this outline with a tighter
> script, plus sections on what PromiseLine is, how it works and how it compares.

Every scene below was run on the dev site on 15 Dec. Record each scene as its own clip; stitch them in the editor.
Voiceover (🎙) is written to be read at a calm pace; trim words, not pauses.

## Before you record (10 min)

1. **Reset the data:** Apps → **Promises** → purple **Demo mode** bar → **Reset demo data**. This restores 6 promises,
   puts SHOP-1 back in **SHOP Sprint 1** and links SHOP-3 → blocks → SHOP-4. (The bar only shows where
   `SEED_ENABLED` is on; see [`docs/RELEASE.md`](../RELEASE.md).) Crop the bar out of the recording, or reload after
   resetting and record while it's scrolled away.
2. **Open the dashboard once** (Apps → Promises), then close it. This resets "since you last looked", so the banner
   in scene 4 shows only the new slip.
3. **Delete demo leftovers:** a reset keeps promises logged during a rehearsal (Umbrella Inc, Globex webhooks); mark those as kept or filter them out.
4. **Rovo chat:** start a *new chat* with the PromiseLine agent so old messages aren't visible.
5. **MCP (scene 6):** already set up on one-atlas-zgpl (Enable tools is on, tested 18 Dec). Your MCP client must be
   signed in: in Claude Code `/mcp` shows **promise-keeper** as connected; for Claude desktop, add the custom
   connector `https://mcp.atlassian.com/forge/92a1f1fb-2441-4146-9c46-698fd29ecdc3` and sign in. Ask a test
   question once before recording.
6. **Screen:** 1920×1080, browser zoom 100 %, light mode (do one dark-mode shot in scene 3 if time allows), hide
   bookmarks bar, close other tabs, Do Not Disturb on.

---

## 1 · Problem (0:00–0:35)

**Show:** title card *PromiseLine: connect what you promised a customer to the Jira work that delivers it* →
the Jira board for **Shop Web** → a close-up of SHOP-4 in **SHOP Sprint 3**.

🎙 "On a sales call, Acme Corp says they'll sign if we support Okta login. Our account manager says: *'We'll have SSO
by 17 January.'* That's a promise to a customer, and it lives in a call or a CRM note.

The work to deliver it lives here, in Jira. A week later, engineering moves part of it to a sprint that ends on the
25th. Good engineering call, but Jira doesn't know a customer was told the 17th. Nobody tells the account manager,
and Acme finds out first.

PromiseLine connects the two. It's for the people who talk to customers: sales, account managers, customer
success. It never contacts customers itself. It warns *your* team, early, while there's still time to fix the plan
or reset expectations."

> Why this wording: an early reviewer asked "who are you keeping promises to, and isn't Jira just for tracking work?"
> This scene answers both in the first 35 seconds. If you need time back, take it from the cut list, not from here.

## 2 · Log promises from notes (0:35–1:15)

**Do:** open **Rovo chat** → switch agent to **PromiseLine** → paste the notes from
[`agent-prompt.md`](agent-prompt.md#tested-inputs-use-these-in-the-demo) → the agent lists 2 promises → type
**"Yes, log both."** → Rovo's **Please review** card → **Confirm selected**.

🎙 "After a customer call I just paste my notes. The Rovo agent finds the commitments, turns 'end of February' into a
real date, and links the Jira work. Nothing is saved until I confirm, and Rovo shows me exactly what will be logged."

## 3 · Dashboard and issue panel (1:15–1:45)

**Do:** Apps → **Promises**. Point at the summary line ("2 of 8 promises need attention"), the **customer cards**
(orange border = something's wrong), click **Acme Corp** to filter, clear it. Then open **SHOP-4** → issue view →
**Customer promises** panel.

🎙 "Every promise, grouped by customer, with live status. And on the Jira issue itself, engineers see which customer
promise depends on it, so moving it isn't a silent decision anymore."

## 4 · The slip (1:45–2:45): the money shot

**Do:**
1. Open **SHOP-1** (CSV export for the orders report) → **Sprint** field → **SHOP Sprint 3**.
2. Back to **Promises** → **Scan now** → success message "1 changed status"; Acme's card turns **2 at risk**.
3. Reload → yellow banner **"1 promise slipped since you last looked"** → click it → detail view: at-risk banner with
   the reason, SHOP-1's sprint end highlighted in orange, history timeline (On track → At risk, by Risk scan).
4. Open **SHOP-1** → **Comments**: PromiseLine's comment **@mentioning the owner** with the reason.

🎙 "Now engineering moves SHOP-1 to a later sprint, a normal Tuesday. PromiseLine checks every hour, or on demand.
The CSV export we promised Acme is now *at risk*, and it tells me exactly why: the sprint ends three weeks after the
date we promised. The owner gets an @mention on the issue, so the people who moved the work and the person who made
the promise are talking before the customer notices."

## 5 · Act: draft the update (2:45–3:30)

**Do:** Rovo chat → **"Draft an update for Acme Corp"** → scroll the draft slowly.

🎙 "The hardest part is telling the customer. The agent drafts an honest update from the real data: what moved, a
realistic new date from the sprint plan, no Jira jargon. I review it and send it myself; the AI never sends on its
own."

## 6 · Bonus: Teamwork Graph and MCP (3:30–4:15)

**Do:**
1. Dashboard → open **SSO with Okta** → scroll to **Related context**: *SHOP-4 · Admin screen to configure SSO*,
   with its blocking relation to SHOP-3, "found through Atlassian's Teamwork Graph".
2. Switch to **Claude desktop** (or any MCP client) → ask **"What did we promise Acme Corp?"** → it calls
   PromiseLine's `find-promises` tool and answers with live status.

🎙 "PromiseLine uses Atlassian's Teamwork Graph to surface what can hold a promise up, like a blocker on the work.
And because it ships an MCP server, any AI assistant, here Claude, can ask what we promised a customer, with the same
permissions as the person asking."

**Fallback if the client misbehaves on the day:** show the same question in Rovo chat and say "the same tools are
exposed over MCP".

## 7 · Close (4:15–4:30)

**Show:** dashboard with everything visible → end card: logo, *Built on Forge · Rovo · Teamwork Graph · MCP*, team
names, repo URL.

🎙 "PromiseLine: for sales, customer success and support teams who'd rather tell the customer first. Built on
Forge, with Rovo, Teamwork Graph and MCP."

---

## Cut list if you're over time

1. Scene 3: skip the issue panel (keep the dashboard).
2. Scene 6: keep MCP, drop Teamwork Graph (or the reverse if MCP isn't enabled).
3. Scene 4: skip the reload/banner and go straight from Scan now to the detail view.

Never cut: scene 2 (log), scene 4 (slip + comment), scene 5 (draft).
