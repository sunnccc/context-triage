# Context Triage for Jira

A Forge app for **Atlassian Codegeist 2026** (category: **Apps for Software Teams**).

Context Triage adds a panel to every Jira issue that answers one question:
**is this issue actually ready to move, and what is the next best action?**

It reads the issue, its linked issues, and its comments through the Jira REST
API (as the viewing user, `read:jira-work` scope only) and computes a
deterministic readiness score from context gaps:

- no assignee (worse when priority is High/Highest)
- missing or thin description
- no acceptance criteria in the description
- open "is blocked by" linked issues
- stale (no update in 7+ days while not done)
- overdue or due within 2 days
- latest comment is an unanswered question

It also extracts action items mentioned in comments (`TODO:`, `please …`,
`@name …`) and surfaces the single next best action.

**No LLM is called. No external service is contacted. No data leaves
Atlassian.** In particular it does not use Forge LLMs, so it cannot incur
Forge LLM charges.

## Layout

- `manifest.yml` — Forge manifest: `jira:issuePanel` module + resolver function
- `src/custom/index.js` — Custom UI panel (bundled to `static/build/` by esbuild)
- `src/resolvers/index.js` — backend resolver; fetches issue + comments via `@forge/api`
- `src/lib/triage.js` — pure scoring/extraction logic (no Forge imports)
- `tests/triage.test.js` — unit tests for the pure logic

## Local verification (no Atlassian account needed)

Requires Node.js 22.23.4+ or 24.22.1+ (Forge CLI requirement).

```bash
npm install
npm run check   # syntax-check backend files + run unit tests (11 tests)
npm run demo    # quantified demo of the exact scoring logic the panel runs
```

Measured demo output (`npm run demo`, fixed clock):

| Scenario | Score | Verdict | Coverage |
| --- | --- | --- | --- |
| Unassigned, blocked, overdue, thin description, open question | 0/100 | At risk | 1/7 |
| Owner + detailed description + acceptance criteria | 100/100 | Ready to ship | 7/7 |
| Same ready issue + TODO comment + open question | 90/100 | Ready to ship | 6/7 |

The TODO comment is extracted as an action item with its author, and the
open question costs exactly 10 points. Scoring 1,000 issues takes about
20 ms locally — deterministic, synchronous, no external calls.

## Deploying (requires the entrant's Atlassian account)

These steps need an Atlassian account and API token owned by the entrant;
they cannot be done anonymously:

1. Create/sign in to a free Atlassian account and sign up for the free
   Atlassian Cloud Developer License / developer site
   (https://developer.atlassian.com/cloud/), or use a Forge demo site.
2. Create an Atlassian API scoped token
   (https://id.atlassian.com/manage-profile/security/api-tokens).
3. Install the Forge CLI and log in:

   ```bash
   npm install -g @forge/cli
   forge login
   ```

4. Register this app under that account (writes the real `app.id` into
   `manifest.yml`, replacing the placeholder):

   ```bash
   forge register "Context Triage"
   ```

5. Deploy and install to a Jira site (demo site or developer site):

   ```bash
   forge deploy
   forge install --demo-site   # or: forge install
   ```

6. For judging: deploy to production, enable sharing in the developer
   console (Distribution → Sharing), and copy the installation link into
   the Devpost submission with testing instructions.

## Testing instructions for judges

1. Install Context Triage from the installation link on a Jira Cloud site.
2. Open any issue and click **Context Triage** in the issue view.
3. Try three issues: (a) assigned, detailed, with acceptance criteria —
   expect a high score; (b) unassigned and blocked by an open issue —
   expect "At risk" with the blocker named; (c) an issue whose latest
   comment asks a question — expect the open-question signal.
4. Add a comment like `TODO: add export tests` and reopen the panel —
   the action item appears under "Action items found in comments".
