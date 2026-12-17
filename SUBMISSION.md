# Devpost submission draft — Context Triage

**Category:** Apps for Software Teams
**Bonus prizes:** none claimed (no Rovo agent, MCP, Teamwork Graph, or
Marketplace listing in this submission).

## Inspiration

Jira issues rarely fail because nobody wrote code. They stall because
context is missing: nobody owns the issue, the description never says what
"done" means, a blocker sits open in a linked issue, or the last comment
asked a question nobody answered. That context already exists in Jira —
it is just scattered across fields, links, and comments where nobody
re-reads it before standup.

## What it does

Context Triage is a Forge issue panel that turns that scattered context
into a readiness score (0–100), a plain-language verdict (Ready to ship /
Needs attention / At risk), the specific context gaps behind the score,
action items extracted from comments, and one clear next best action.

Signals include: unassigned owner (weighted by priority), thin or missing
description, missing acceptance criteria, open "is blocked by" links,
staleness, overdue/due-soon dates, subtasks none of which has completed on
a stale issue, and unanswered questions in the latest comment. Each gap
shows its point deduction, and a coverage checklist shows which context
is present, not only what is missing.

## How we built it

- Atlassian Forge with a `jira:issuePanel` UI Kit module and a hosted
  resolver function.
- The resolver reads the issue and its comments through the Jira REST API
  as the viewing user, requesting only the `read:jira-work` scope.
- Scoring and action-item extraction are deterministic, explainable rules
  in a pure module covered by unit tests — every point deducted names the
  exact gap, so teams can fix the context instead of arguing with a score.
- No LLM and no external service is called; issue data never leaves
  Atlassian, and the app cannot incur Forge LLM charges.

## Challenges

Making the score trustworthy: a black-box number would be ignored, so
each signal had to be visible, weighted by impact, and phrased as the
action that removes it. Parsing real comment text (ADF) for action items
without false positives took several iterations.

## What's next

Project-level rollup page ranking the riskiest issues in a sprint,
configurable signal weights per project, and Confluence decision-log
linking so "why" context sits next to "what" context.

## Built with

Atlassian Forge, UI Kit (`@forge/react`), `@forge/api`, `@forge/resolver`,
Jira REST API, JavaScript, Node.js 24.

## Testing instructions

Install from the installation link on a Jira Cloud site, open any issue,
and click **Context Triage**. Compare a detailed, assigned issue with
acceptance criteria (high score) against an unassigned issue blocked by an
open linked issue ("At risk", blocker named). Add a comment containing
`TODO: …` and reopen the panel to see it extracted as an action item.

## AI-use disclosure

AI assistance was used to draft code and documentation during the
hackathon; the entrant reviewed and tested the result. The submitted app
itself calls no AI/LLM service at runtime.

## Tagline

Know whether an issue is actually ready to move — readiness score,
context gaps, and one next best action, right inside Jira.

## How the project meets the main technology requirement

Context Triage is built entirely on Atlassian Forge: a `jira:issuePanel`
UI Kit module (`@forge/react`) with a hosted resolver function
(`@forge/resolver`) that reads the issue, linked issues, subtasks, and
comments via the Jira REST API (`@forge/api`, as the viewing user,
`read:jira-work` scope only). It integrates with Jira, in the Apps for
Software Teams category. No external service or LLM is called at runtime.

## Judging-criteria notes (internal, do not paste verbatim)

- Technological implementation: real Forge panel + resolver over live
  issue/link/subtask/comment data; deterministic scoring module with
  11 unit tests; comment pagination keeps the latest 50 comments.
- Design: score + verdict lozenge, next-best-action first, gaps with
  point deductions, coverage checklist (present vs missing context).
- Potential impact: standup/planning triage — every team has stale,
  unassigned, blocked issues whose context nobody re-reads.
- Innovation: explainable readiness scoring from existing context,
  deliberately no LLM — trustworthy because every deduction is named.
- Presentation: <5 min public video, at-risk vs ready contrast, live
  comment edit proving it reacts to real context.
