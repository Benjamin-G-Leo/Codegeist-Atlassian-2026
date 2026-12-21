# Production release runbook

Ben runs every `-e production` command himself (see `AGENTS.md`). Claude prepares, checks and verifies.
Run commands from the repo root with Node 24 (`nvm use 24`).

**Current setup (since 16 Dec 2026):** production is installed on **`one-atlas-zgpl.atlassian.net`**, the same site we
built on. The development install was removed from it. Judges install production from the sharing link; we record
the video on this site.

**Why not a fresh site?** An Atlassian account can hold only **one** developer demo site (`forge site provision`
fails while another is active), so production went onto the existing site instead.

**What this means for day-to-day work:** code changes reach Jira only through a production deploy (§3). Test with
mocks first (`VITE_USE_MOCKS=true npm run dev` in each `static/` app), then deploy production once per batch of
changes.

## 0. Before you start

- [ ] `main` is up to date and the release PR is merged: `git switch main && git pull`
- [ ] Both UI builds exist: `(cd static/dashboard && npm ci && npm run build) && (cd static/issue-panel && npm ci && npm run build)`
- [ ] `forge lint` shows no errors (the `app.rovo` warning is expected until 5 Jan 2027)

## 1. The site (done)

`one-atlas-zgpl.atlassian.net` already has the **Shop Web** Scrum space with key **SHOP**, which the demo data needs.
On a different site, create it first (Projects → Create → Scrum → Show more → Key: SHOP).

## 2. Turn on demo data for production (done; currently on)

```bash
forge variables set SEED_ENABLED true -e production
```
Variables only apply to new deployments, so do this **before** the deploy in step 3.

## 3. Deploy and install production

```bash
forge deploy -e production
```
The production install already exists, so a deploy updates it. Only if the deploy says the scopes changed:
```bash
forge install -e production --site one-atlas-zgpl.atlassian.net --product jira --upgrade
```
Approve the scopes when asked (you're the org admin, which Teamwork Graph needs).

## 4. Load demo data

On the production site: Apps → **Promises** → purple **Demo mode** bar → **Reset demo data**.
Expected: "Demo data ready: 6 sample promises for Acme Corp, Globex and Initech."

## 5. Turn on sharing (done: Sharing with anyone)

developer.atlassian.com → My apps → **promise-keeper** → **Distribution** → **Edit** →

| Field | Value |
|---|---|
| Distribution status | **Sharing** |
| Install this app onto | **Jira** |
| Company / department | Promise Keeper (Codegeist 2026 team) |
| Customer support contact | https://github.com/Benjamin-G-Leo/Codegeist-Atlassian-2026/issues |
| Privacy policy | https://github.com/Benjamin-G-Leo/Codegeist-Atlassian-2026/blob/main/docs/legal/privacy.md |
| Terms of service | https://github.com/Benjamin-G-Leo/Codegeist-Atlassian-2026/blob/main/docs/legal/terms.md |
| Stores personal data? | **Yes** (owner account ID + display name; see the privacy policy) |

Save, then copy the **installation link**: it goes on Devpost and in the README.

## 6. MCP (done, 18 Dec 2026)

1. **Turn on the tools for the site (once per installation; off by default).** admin.atlassian.com → the site's
   **Site settings** → **Connected apps** → **promise-keeper** → **Details** tab → scroll to the bottom →
   **Tools** → "Expose tools to MCP-compatible apps" → **Enable tools** → **Enable**. No redeploy needed.
2. **Connect a client.** In the terminal: `claude` → `/mcp` → **promise-keeper** → Authenticate → the **Site**
   dropdown now shows **`one-atlas-zgpl`** → Accept.
3. **Test.** Ask "What did we promise Acme Corp?" → the `find-promises` tool returns the 2 Acme promises with live
   Jira status. "Which promises are at risk?" → `risk-report` returns the Initech (broken) and Acme SSO (at risk)
   promises.

**If the Site dropdown on the consent page is empty,** step 1 hasn't been done for that site. That was our blocker
from 15 to 18 Dec; the setting is on the app's **Details** tab, not under *AI and Rovo*.

## 7. Demo mode stays on for judging

`SEED_ENABLED` stays **on** in production so judges can click **Load demo data** on their own site. Reset replaces
only the six `demo-…` promises and never touches promises people logged themselves.

After judging ends (3 Feb 2027), turn it off:

```bash
forge variables unset SEED_ENABLED -e production
```
```bash
forge deploy -e production
```

## Rollback

Fix forward: merge the fix to `main`, then `forge deploy -e production`. To stop a bad version quickly, uninstall
from the site (`forge uninstall -e production`) and reinstall after the fix.

## Notes

- `forge eligibility -e production` should say **eligible for Runs on Atlassian** (there is no web trigger any more).
- There is no development install on any site right now. A site holds one environment of an app at a time, so a
  development install on `one-atlas-zgpl` would mean uninstalling production first. Don't do that before submitting.
