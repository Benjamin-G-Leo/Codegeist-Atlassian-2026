# Promise Keeper: Privacy policy

_Last updated: 15 December 2026_

Promise Keeper is a Forge app for Jira built for Atlassian Codegeist 2026. This page explains what it stores and why.

## What the app stores

For each customer promise you or the Rovo agent log, the app stores, inside Atlassian's Forge storage for your site:

- the promise: title, notes, customer name, due date, source (manual, Rovo agent, …) and its status history;
- the keys of the Jira issues it is linked to (for example `SHOP-12`);
- the **Atlassian account ID and display name of the promise owner**. This is personal data, used only to show
  who owns a promise and to @mention them on Jira issues when the promise is at risk.

## What the app reads but does not store

Linked issue details (status, sprint, assignee, fix version) and related work from Atlassian's Teamwork Graph are
read live when you open a promise and are not saved. Teamwork Graph and screen requests run with **your**
permissions, so you only see what you can already see in Jira.

## Where data goes

Nowhere outside Atlassian. Promise Keeper runs entirely on Atlassian's Forge platform (eligible for
_Runs on Atlassian_) and makes no calls to external services. When you use its MCP tools from an AI assistant
(for example Claude), that assistant receives the answers you ask for, under your own permissions.

## What the app writes to Jira

When the hourly risk scan finds a promise has become at risk or broken, it posts one comment on the Jira issue
causing the risk, mentioning the promise owner.

## Retention and deletion

Deleting a promise deletes it immediately. Uninstalling the app removes all of its stored data from your site
according to Atlassian's Forge data deletion rules. Personal data of Atlassian accounts that are closed is handled
through Atlassian's personal data reporting for Forge apps.

## Contact

Questions or requests: open an issue at
<https://github.com/Benjamin-G-Leo/Codegeist-Atlassian-2026/issues>.
