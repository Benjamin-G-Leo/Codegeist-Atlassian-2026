# Production release runbook

Ben runs every `-e production` command himself (see `AGENTS.md`). Claude prepares, checks and verifies.
Run commands from the repo root with Node 24 (`nvm use 24`).

**Plan:** keep the **development** install on `one-atlas-zgpl.atlassian.net` for building, and put **production** on a
**fresh demo site**. Judges install production from the sharing link; we record the video on the production site.

## 0. Before you start

- [ ] `main` is up to date and the release PR is merged: `git switch main && git pull`
- [ ] Both UI builds exist: `(cd static/dashboard && npm ci && npm run build) && (cd static/issue-panel && npm ci && npm run build)`
- [ ] `forge lint` shows no errors (the `app.rovo` warning is expected until 5 Jan 2027)

## 1. Create the production demo site (once)

```bash
forge site provision
```
Note the new site URL (`<prod-site>.atlassian.net`). On that site, create a **Scrum** space named **Shop Web** with key
**SHOP** (Projects → Create → Scrum → Show more → Key: SHOP). The demo data needs it.

## 2. Turn on demo data for production (temporarily)

```bash
forge variables set SEED_ENABLED true -e production
```
Variables only apply to new deployments, so do this **before** the deploy in step 3.

## 3. Deploy and install production

```bash
forge deploy -e production
```
```bash
forge install -e production --site <prod-site>.atlassian.net --product jira
```
Approve the scopes when asked (you're the org admin, which Teamwork Graph needs).

## 4. Load demo data

On the production site: Apps → **Promises** → purple **Demo mode** bar → **Reset demo data**.
Expected: "Demo data reset: 6 promises for Acme Corp, Globex and Initech."

## 5. Turn on sharing (distribution)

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

## 6. MCP check

In the terminal: `claude` → `/mcp` → **promise-keeper** → Authenticate → choose **`<prod-site>`** → Accept.
Then ask Claude: "What did we promise Acme Corp?"

## 7. After recording, before submitting

```bash
forge variables unset SEED_ENABLED -e production
```
```bash
forge deploy -e production
```
This hides the demo-data bar for judges. (Re-run step 2 + deploy if you need to reset the demo again.)

## Rollback

Fix forward: merge the fix to `main`, then `forge deploy -e production`. To stop a bad version quickly, uninstall
from the demo site (`forge uninstall -e production`) and reinstall after the fix.

## Notes

- `forge eligibility -e production` should say **eligible for Runs on Atlassian** (there is no web trigger any more).
- The development install keeps `SEED_ENABLED=true`; its demo bar is expected.
